/* Part 5 · Using it — dashboards, queries, slo, alerts, mystery */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, seq, dodont, tabs, stepper, lab, trace, checklist, deeper } = OB;

  OB.add({
    id: "dashboards", part: "use", level: 1, minutes: 8,
    title: "Dashboards people really look at",
    tag: "Four numbers beat forty charts. RED, USE and the golden signals.",
    html: () => `
    <div class="split">
      <div>
        <p>Every company has that one dashboard with <b>60 charts</b>. It was made by somebody who left two years ago. Nobody understands it, and nobody dares to delete it.</p>
        <p>A good dashboard answers <b>one question</b>, in five seconds, at three in the morning: <span class="hl">“Are our customers OK?”</span></p>
        <p>For a service that takes just three lines: how many requests, how many fail, how long do they take. This recipe has a name: <b>RED</b>.</p>
      </div>
      ${stage("dashboards", "The control room", "press a button")}
    </div>
    ${eli5(`<p>When you're ill, the doctor doesn't look at 400 values. First: <b>temperature, pulse, blood pressure</b>. Only if something's off, the doctor digs deeper. 🌡️</p><p>RED is the thermometer for services.</p>`, "🩺")}
    <div class="block"><h3 class="block-title">🧾 Three recipes</h3>
      ${tabs([
        { label: "🔴 RED, for services", html: term([["Rate", "How many requests per second?", "var(--n-blue)"], ["Errors", "What share of them fails?", "var(--n-red)"], ["Duration", "How long do they take? p50 and p95.", "var(--n-yellow)"]]) + "<p>For everything that <b>answers</b>. The same three charts for every service, always in the same place.</p>" },
        { label: "🔧 USE, for machines", html: term([["Utilisation", "How busy is it? (CPU 70 %)", "var(--n-blue)"], ["Saturation", "How much is <b>waiting</b>? (queue, run queue)", "var(--n-orange)"], ["Errors", "Does it make mistakes? (disk errors, lost packets)", "var(--n-red)"]]) + "<p>For everything that can be <b>full</b>: CPU, memory, disk, connection pools. Saturation is the early warning.</p>" },
        { label: "🥇 Golden signals", html: term([["Latency", "How long?", "var(--n-yellow)"], ["Traffic", "How much?", "var(--n-blue)"], ["Errors", "How many broken?", "var(--n-red)"], ["Saturation", "How full?", "var(--n-orange)"]]) + "<p>From Google's SRE book. Basically RED plus “how full?”.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪜 Built like a map: zoom in</h3>
      ${flow([{ e: "🌍", t: "Overview", s: "orders per minute, SLOs", c: "var(--n-green)" }, { e: "🏠", t: "One service", s: "RED + its neighbours", c: "var(--n-blue)", a: "click" }, { e: "🔬", t: "One pod, one route", s: "USE, runtime", c: "var(--n-yellow)", a: "click" }, { e: "🧵", t: "One trace", s: "the actual story", c: "var(--n-pink)", a: "click" }], "Each level links to the next. The dashboard is the beginning of the search, not the end.")}
      <p>At the very top belongs a <b>business number</b>: pizzas sold per minute. If that's normal, everybody can breathe. If it falls while all the servers are “green”, then your servers are wrong.</p>
    </div>
    <div class="block"><h3 class="block-title">🎨 Small things, big effect</h3>
      ${dodont(["a title that's a <b>question</b>: “How many orders fail?”", "units on every axis", "show deployments as vertical lines. The most common cause is <b>us</b>", "the same colour for the same thing everywhere, red only for bad", "last week as a thin grey line behind it", "dashboards as files in Git"], ["averages of durations ({{ch:percentiles}})", "pie charts over time", "axes that don't start at 0 and turn a ripple into a tsunami", "20 lines in one chart", "a wall of green lights nobody reads"])}
    </div>
    ${quiz([
      { q: "A new service, and you have five minutes. Which charts?", opts: ["CPU, memory, disk, network, fan speed", "Rate, errors, duration", "Number of lines of code"], ok: 1, why: "RED: what the customers notice. The machine comes second." },
      { q: "CPU is at 95 %. Is that bad?", opts: ["Always", "Only if something has to wait or gets slow", "Never"], ok: 1, why: "A fully used machine can be well-used money. Look at saturation and at what customers notice." },
    ])}
    ${recap(["<b>RED</b> for services, <b>USE</b> for machines.", "Business number at the top, then zoom in: service → pod → trace.", "Fewer charts, clear questions, deployments marked."])}`,
  });

  OB.add({
    id: "queries", part: "use", level: 2, minutes: 9,
    title: "Asking good questions",
    tag: "PromQL, LogQL and TraceQL: three small languages, one way of thinking.",
    html: () => `
    <div class="split">
      <div>
        <p>All query languages work the same way. You say three things:</p>
        <ol><li><b>Which?</b> Filter: only <code>orders</code>, only errors.</li><li><b>What do I do with it?</b> Count, rate, percentile.</li><li><b>Grouped by what?</b> Per route, per version, per shop.</li></ol>
        <p>The third is where the gold is. <span class="hl">“Grouped by what?” is how you find out who's different.</span></p>
      </div>
      ${stage("queries", "Sort the crowd", "press a button")}
    </div>
    ${eli5(`<p>The teacher asks: “Why are so many children late?” Nobody knows.</p><p>So sort them: by class? All the same. By age? All the same. <b>By bus line?</b> Aha! Everybody who's late takes the number 7. 🚌</p><p>You didn't know the answer. You just kept sorting differently until it jumped out.</p>`, "🚌")}
    <div class="block"><h3 class="block-title">🗣️ The same question, three times</h3>
      ${tabs([
        { label: "📈 PromQL (metrics)", html: code({ lang: "promql" })`
          # requests per second, per route
          sum by (http_route) (rate(http_server_request_duration_seconds_count{service_name="orders"}[5m]))

          # share of failures
          sum(rate(http_server_request_duration_seconds_count{service_name="orders", http_response_status_code=~"5.."}[5m]))
            /
          sum(rate(http_server_request_duration_seconds_count{service_name="orders"}[5m]))

          # p95 in seconds, per version: is the new one slower?
          histogram_quantile(0.95,
            sum by (le, service_version) (rate(http_server_request_duration_seconds_bucket[5m])))
        ` + "<p class='muted'>Are <code>service_name</code> and <code>service_version</code> missing? They're resource attributes. Let Prometheus promote them ({{ch:backends}}).</p>" },
        { label: "📜 LogQL (logs, Loki)", html: code({ lang: "ql" })`
          # all errors from payments that mention a timeout
          {service_name="payments"} |= "timeout" | severity_text="ERROR"

          # errors per minute, per kind
          sum by (error_type) (
            count_over_time({service_name="payments"} | severity_text="ERROR" [1m]))

          # everything about one order
          {service_name=~".+"} | trace_id="4bf92f3577b34da6a3ce929d0e0e4736"
        ` },
        { label: "🧵 TraceQL (traces, Tempo)", html: code({ lang: "ql" })`
          # slow orders from gold customers
          { resource.service.name = "orders" && span.customer.plan = "gold" && duration > 2s }

          # traces in which the gateway calls a payments span that failed
          { resource.service.name = "gateway" } >> { resource.service.name = "payments" && status = error }

          # turned into a chart: p95 per shop
          { resource.service.name = "orders" } | quantile_over_time(duration, .95) by (span.shop)
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔍 The trick of the pros: what's different?</h3>
      <p>Take two heaps: the <b>slow</b> requests and the <b>normal</b> ones. Now compare every attribute. What's common in the first and rare in the second?</p>
      ${OB.bars([
        { label: "region = north", v: 34, text: "slow 34 % · normal 33 %", c: "var(--teal)" }, { label: "version = 2.4.0", v: 51, text: "slow 51 % · normal 50 %", c: "var(--teal)" }, { label: "plan = gold", v: 12, text: "slow 12 % · normal 11 %", c: "var(--teal)" }, { label: "coupon = HAPPY", v: 97, text: "slow 97 % · normal 4 %", c: "var(--red)" },
      ], "Got it! It's the coupon. Nobody would have thought of that.")}
      <p>Some tools do this at the push of a button (Honeycomb calls it <i>BubbleUp</i>, Grafana has <i>Traces Drilldown</i>). By hand it works too: <code>by (…)</code>, and change the dots until one line stands out. This only works if you collected <b>many attributes</b> ({{ch:attributes}}).</p>
    </div>
    ${dodont(["always start with the metric: since <b>when</b>, and how bad?", "group before you filter", "compare with yesterday or last week at the same time", "save good questions in the team's notebook"], ["search the logs for “error” and read from the top", "<code>rate()</code> over a window shorter than about four scrape intervals: gaps!", "<code>rate(sum(…))</code>: first rate, then sum, otherwise restarts look like spikes"])}
    ${quiz([
      { q: "What's the right way round?", opts: ["sum(rate(x[5m]))", "rate(sum(x)[5m])"], ok: 0, why: "Every counter restarts on its own. <code>rate</code> has to see each one separately to notice." },
      { q: "p95 rises from 0.3 to 4 s. Your next question?", opts: ["Who wrote this?", "Which route, version or shop is it? (group by)", "How do I restart everything?"], ok: 1, why: "Cut it up until one slice looks different from the rest." },
    ])}
    ${recap(["Which? → what do I calculate? → grouped by what?", "First the metric (when, how bad), then traces (where), then logs (why).", "Compare the bad heap with the good heap. The attribute that stands out is your lead."])}`,
  });

  OB.add({
    id: "slo", part: "use", level: 2, minutes: 10,
    title: "SLOs: how good is good enough?",
    tag: "A promise, a budget for mistakes, and the end of many arguments.",
    html: () => `
    <div class="split">
      <div>
        <p>“Our shop must <b>always</b> work!” Sounds good. It's impossible, and the last 0.01 % costs more than everything before.</p>
        <p>So we decide <b>how good is good enough</b>: “Of 1,000 orders, 999 work and take less than a second.” That's an <b>SLO</b>, a service level objective.</p>
        <p>And now comes the clever part: 1 of 1,000 <b>may</b> go wrong. That's your <span class="hl">error budget</span>. You can spend it: on new features, on experiments, on bad luck.</p>
      </div>
      ${stage("slo", "The jar of mistakes", "press a button")}
    </div>
    ${eli5(`<p>You get 10 coins of pocket money per month. You may buy whatever you want. But if 9 are gone on the third day, you'd better be <b>careful</b> until the end of the month. 🪙</p><p>An error budget is pocket money for mistakes. Plenty left? Be brave! Nearly empty? Repair first.</p>`, "🪙")}
    <div class="block"><h3 class="block-title">🔤 Three letters, three times</h3>
      ${table(["", "Is", "Example"], [
        ["<b>SLI</b> · indicator", "what I <b>measure</b>: good ÷ all", "“99.95 % of orders were fine in the last 30 days”"],
        ["<b>SLO</b> · objective", "what I <b>aim for</b>", "“99.9 %”"],
        ["<b>SLA</b> · agreement", "what I <b>promise in the contract</b>, with a penalty", "“99.5 %, otherwise you get money back”"],
      ])}
      <p>The SLA should be <b>weaker</b> than the SLO, so that your own alarm rings before the lawyer does.</p>
      ${table(["SLO", "Budget in 30 days", "Feels like"], [
        ["99 %", "<b>7 h 12 min</b>", "a hobby project"],
        ["99.9 %", "<b>43 min</b>", "a good web shop"],
        ["99.95 %", "<b>21 min 36 s</b>", "serious"],
        ["99.99 %", "<b>4 min 19 s</b>", "no human gets up that fast: everything has to repair itself"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔥 How fast does it burn?</h3>
      <p>The <b>burn rate</b> says how fast you're spending. <b>1</b> = the budget lasts exactly to the end of the month. <b>14.4</b> = everything gone after two days. Play with it:</p>
      ${lab("slo", "The error budget machine", "Choose a goal, then let things go wrong")}
    </div>
    <div class="block"><h3 class="block-title">✍️ Writing your first SLO</h3>
      ${steps([
        ["Think of a customer, not of a server", "“A cat can order a pizza” instead of “CPU under 80 %”."],
        ["What's a good event?", "Answer without a 5xx <b>and</b> faster than 1 s."],
        ["Look at what you have today", "Last month it was 99.93 %? Then start with 99.9 %, not with 99.99 %."],
        ["Agree on what happens when the budget is empty", "Together with the product people, <b>before</b> it happens: e.g. “no new features, only repairs, until we're positive again”."],
        ["Look at it once a quarter", "Nobody complains and the budget's always full? Then you may be more daring."],
      ])}
      ${code({ lang: "promql", title: "the SLI as a formula" })`
        # good = no 5xx and faster than 1 s (there has to be a bucket border at 1)
        sum(rate(http_server_request_duration_seconds_bucket{
              http_route="/orders", http_response_status_code!~"5..", le="1.0"}[30d]))
          /
        sum(rate(http_server_request_duration_seconds_count{http_route="/orders"}[30d]))
      `}
    </div>
    ${quiz([
      { q: "Product wants a risky feature, you have 80 % of the budget left on day 28. What do you say?", opts: ["Never!", "Go for it: that's what the budget is for", "Only with a new SLA"], ok: 1, why: "An unused budget means you could have moved faster." },
      { q: "Burn rate 2 means:", opts: ["Two errors", "The budget is empty after half of the month", "Twice as good"], ok: 1, why: "Twice as fast as planned: 30 days' worth lasts only 15." },
      { q: "Why not simply 100 %?", opts: ["It's too easy", "Then nobody may ever change anything, and the customer's Wi-Fi fails more often anyway", "It isn't allowed"], ok: 1, why: "Every change is a risk. At 100 % there's no room for change." },
    ])}
    ${recap(["SLI = measured, SLO = aimed for, SLA = promised in the contract.", "100 % minus SLO = <b>error budget</b>. It's there to be used.", "Burn rate 1 = just right. 14.4 = gone in two days.", "Measure what customers notice."])}`,
  });

  OB.add({
    id: "alerts", part: "use", level: 2, minutes: 8,
    title: "Alerts that let you sleep",
    tag: "Wake people up only if it matters, it's urgent and they can do something about it.",
    html: () => `
    <div class="split">
      <div>
        <p>3:07. Beep! “CPU at 81 %.” You check. Everything's fine. Back to bed. 3:52. Beep!</p>
        <p>After two weeks you don't hear the beep any more. And <b>then</b> comes the real fire. This is called <b>alert fatigue</b>, and it's dangerous: the one real alarm drowns among a hundred wrong ones.</p>
        <p>The rule: <span class="hl">alert on pain, not on causes.</span> “Customers can't order” is pain. “CPU is high” is, at most, a hint.</p>
      </div>
      ${stage("alerts", "Three in the morning", "press a button")}
    </div>
    ${eli5(`<p>You know the story of the boy who always cried “<b>Wolf!</b>” for fun? When the wolf really came, nobody came running. 🐺</p><p>An alert that cries wolf isn't harmless. It ruins all the others.</p>`, "🐺")}
    <div class="block"><h3 class="block-title">🚦 Who gets woken?</h3>
      ${table(["", "📟 Page", "🎫 Ticket", "📊 Dashboard only"], [
        ["When", "customers are suffering <b>now</b>", "they'll suffer in a few days", "good to know"],
        ["Example", "14 % of orders fail", "disk full in 4 days", "CPU at 81 %"],
        ["Reaction", "at once, any time of day", "this week, in daylight", "when somebody's looking"],
      ])}
      <p>The test for every alert: <b>Is it urgent? Is it about customers? Can I do something?</b> Three times yes, then it may ring. Otherwise: ticket or delete.</p>
    </div>
    <div class="block"><h3 class="block-title">🔥 The modern recipe: alert on burn rate</h3>
      <p>Instead of “more than 1 % errors” you ask: “are we burning our budget too fast?” ({{ch:slo}}). With <b>two windows</b>: a long one, so it's not just a hiccup, and a short one, so it stops as soon as it's fixed.</p>
      ${table(["Burn rate", "Long window", "Short window", "Budget used", "Then"], [
        ["<b>14.4</b>", "1 hour", "5 minutes", "2 %", "📟 page"],
        ["<b>6</b>", "6 hours", "30 minutes", "5 %", "📟 page"],
        ["<b>1</b>", "3 days", "6 hours", "10 %", "🎫 ticket"],
      ], "From Google's SRE workbook, for a 30-day SLO. A good starting point.")}
      ${code({ lang: "yaml", title: "Prometheus rule for a 99.9 % SLO" })`
        groups:
          - name: orders-slo
            rules:
              - alert: OrdersBurningBudgetFast
                expr: |
                  orders:error_ratio:rate1h > (14.4 * 0.001)
                  and
                  orders:error_ratio:rate5m > (14.4 * 0.001)
                labels: { severity: page }
                annotations:
                  summary: "Customers can't order: {{ $value | humanizePercentage }} fail"
                  runbook_url: https://wiki.example/runbooks/orders
      `}
    </div>
    <div class="block"><h3 class="block-title">📕 Every alert has a little book</h3>
      <p>At 3 a.m. nobody's clever. So every alert links to a <b>runbook</b>, half a page:</p>
      ${checklist("runbook", ["What does this alert mean, in one sentence?", "What are customers noticing right now?", "Link to the dashboard and a ready-made trace search", "The three most common causes and how to recognise them", "How do I stop the bleeding? (roll back, feature off, more replicas)", "Who do I wake up if I get stuck?"])}
      ${flips([
        { e: "🩹", t: "First stop the bleeding", c: "var(--n-red)", back: "<p>Roll back first, understand later. The telemetry stays, you can look at it calmly tomorrow.</p>" },
        { e: "🗣️", t: "Talk", c: "var(--n-yellow)", back: "<p>One person repairs, one person writes to customers and bosses. Otherwise the fixer answers messages all the time.</p>" },
        { e: "📝", t: "Afterwards: no blame", c: "var(--n-green)", back: "<p>“How could that happen?” instead of “who did it?”. If people are afraid, they hide things. The result: 2 or 3 improvements with a name and a date.</p>" },
        { e: "🗑️", t: "Clean up", c: "var(--n-blue)", back: "<p>Once a month: which alerts rang, and nobody had to do anything? Change or delete them.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "“Memory on server 7 at 85 %.” What is this?", opts: ["A page", "A chart on a dashboard, at most a ticket", "A disaster"], ok: 1, why: "No customer notices. Would you have to get up? No." },
      { q: "Why two windows?", opts: ["Two eyes see more", "The long one ignores hiccups, the short one makes the alert stop quickly once it's fixed", "Because of time zones"], ok: 1, why: "Otherwise the alert would keep ringing for an hour after the repair." },
    ])}
    ${recap(["Page only if it's urgent, hurts customers, and can be fixed by you.", "Alert on the <b>burn rate</b> with two windows.", "Every alert has a runbook. Delete alerts nobody acts on.", "First stop the bleeding, then look for the cause."])}`,
  });

  OB.add({
    id: "mystery", part: "use", level: 2, minutes: 12,
    title: "Detective game: the cold pizza",
    tag: "Friday evening, the phone rings. Find out what happened with everything you've learned.",
    html: () => `
    <div class="split">
      <div>
        <p>It's Friday, 19:40. Full house at <b>Paws &amp; Pizza</b>. Then the first message: “Where's my pizza???”</p>
        <p>You're on duty. In front of you: metrics, traces, logs and a list of changes. Somewhere in there is the answer.</p>
        <p>Every look costs <b>minutes</b>, and every minute costs pizzas. <span class="hl">Good detectives don't look at everything. They look at the right thing next.</span></p>
      </div>
      ${stage("mystery", "The scene of the crime", "look around")}
    </div>
    <div class="block"><h3 class="block-title">🕵️ Three cases</h3>
      ${lab("mystery", "Detective Otter", "Collect clues, then accuse somebody. Wrong accusations cost time!")}
    </div>
    <div class="block"><h3 class="block-title">🧠 The way good detectives work</h3>
      ${steps([
        ["How bad is it, and since when?", "Look at the metric. The <b>exact time</b> is the most important clue of all."],
        ["What changed at that time?", "A deployment, a feature flag, a config, a campaign. Very often that's it already."],
        ["Who's affected, and who isn't?", "Group by version, region, route, customer. The difference is the lead."],
        ["Follow one victim", "Open a trace of an affected request. Where's the long bar?"],
        ["Read the logs of <b>that</b> span", "Not all of them: those with this trace_id."],
        ["Stop the bleeding, then check", "Roll back. Does the curve go down? Only then you were right."],
      ])}
      ${flips([
        { e: "🎯", t: "Tunnel vision", c: "var(--n-red)", back: "<p>“It's the database, it's always the database!” Look for what could prove you <b>wrong</b>.</p>" },
        { e: "⏱️", t: "Same time ≠ cause", c: "var(--n-orange)", back: "<p>Ice cream sales and sunburn rise together. The ice cream is innocent.</p>" },
        { e: "🤡", t: "The loudest one", c: "var(--n-yellow)", back: "<p>The service with most errors is often the <b>victim</b>: it screams because somebody behind it doesn't answer.</p>" },
        { e: "🧂", t: "Too many changes at once", c: "var(--n-blue)", back: "<p>Restarted, scaled up and rolled back, all in one minute? Now it works and nobody knows why.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "What do you look at first in an incident?", opts: ["All logs", "How bad, since when (the metric)", "Who was the last to commit"], ok: 1, why: "The time is the key for all further questions." },
      { q: "<code>gateway</code> reports thousands of errors, all “timeout calling orders”. Who's the prime suspect?", opts: ["gateway", "orders, or somebody behind it", "The customers"], ok: 1, why: "The gateway only screams loudest. Follow the thread down." },
    ])}
    ${recap(["Since when → what changed → who's affected → one trace → its logs.", "The loudest is often the victim.", "Roll back first, then check whether the curve really comes down."])}`,
  });
})();
