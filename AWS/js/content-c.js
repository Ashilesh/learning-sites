/* Chapter content 13–17 + home page data */
(function () {
  const CH = window.CHAPTERS;

  CH.push({
    id: 'data', num: 13, short: 'Data', title: 'Data & Analytics', emoji: '📊', c: 'blue', lvl: 'adv', mins: 12,
    tagline: 'Turn piles of data into answers and smart apps',
    learn: ['Data lakes and warehouses', 'Streaming data with Kinesis', 'SQL on S3 with Athena', 'Batch vs streaming, and who may see what'],
    eli5: {
      p: ['Imagine every rain drop is a little piece of data: a click, a sale, a temperature reading. 🌧️',
        'Little streams carry the drops (<b>Kinesis</b>) into a huge lake (<b>S3 data lake</b>). A cleaning plant (<b>Glue</b>) makes the water clean and labels it.',
        'Then you can go fishing for answers with a fishing rod (<b>Athena</b>), look at pretty charts (<b>QuickSight</b>), or teach a robot to predict tomorrow\'s weather (<b>SageMaker</b>). 🎣🤖',
        'A lifeguard (<b>Lake Formation</b>) decides who may swim where. And the clean lake water feeds the AI robots of the next chapter. ✨'],
      k: 'Streams ➜ lake ➜ clean ➜ ask questions ➜ teach robots',
      sketch: 'lake', cap: 'All the rivers flow into the lake'
    },
    lab: 'Stream events into a lake, clean and catalog them, ask SQL questions and feed the clean data to a machine-learning model.',
    svcs: [
      { n: 'Kinesis', f: 'Amazon Kinesis Data Streams', e: '〰️', cat: 'Analytics', kid: 'A conveyor belt for live data.', pro: 'Real-time streaming with shards (or on-demand mode); many consumers read the same ordered stream; replay up to the retention window.', use: ['Clickstreams', 'IoT telemetry', 'Real-time dashboards'], talks: ['Firehose', 'Lambda', 'S3', 'DynamoDB'], ex: 'A ride-hailing app streams driver locations every second.' },
      { n: 'Firehose', f: 'Amazon Data Firehose', e: '🚒', cat: 'Analytics', kid: 'A hose that pours streaming data into storage for you.', pro: 'Zero-admin delivery of streams to S3, Redshift, OpenSearch, Splunk and more, with batching, compression, format conversion (Parquet) and Lambda transforms.', use: ['Load logs into S3', 'Feed a data lake'], talks: ['Kinesis', 'S3', 'Redshift', 'OpenSearch'], ex: 'App events land in S3 as Parquet files every 5 minutes.' },
      { n: 'Glue', f: 'AWS Glue', e: '🧽', cat: 'Analytics', kid: 'The cleaning crew that tidies up messy data.', pro: 'Serverless data integration: crawlers fill the Data Catalog, Spark/Python ETL jobs transform data, data quality rules, visual job editor.', use: ['ETL pipelines', 'Data catalog', 'Data quality checks'], talks: ['S3', 'Athena', 'Redshift', 'Lake Formation'], ex: 'A nightly Glue job cleans raw sales CSVs into curated Parquet tables.' },
      { n: 'Athena', f: 'Amazon Athena', e: '🔎', cat: 'Analytics', kid: 'Ask questions to files in S3 using SQL, no database needed.', pro: 'Serverless interactive SQL (Trino) over data in S3 using the Glue catalog; pay per data scanned, so partition and use columnar formats.', use: ['Ad-hoc analysis', 'Query logs', 'Data lake exploration'], talks: ['S3', 'Glue', 'QuickSight'], ex: 'SELECT country, sum(total) FROM sales WHERE day = \'2026-11-27\' GROUP BY 1' },
      { n: 'Redshift', f: 'Amazon Redshift', e: '🏭', cat: 'Analytics', kid: 'A giant, super-fast room for adding up billions of numbers.', pro: 'Columnar cloud data warehouse (provisioned or Serverless) for BI and reporting; queries S3 too (Spectrum); zero-ETL integrations from Aurora and DynamoDB.', use: ['Company-wide BI', 'Heavy dashboards', 'Historical analysis'], talks: ['S3', 'Glue', 'QuickSight', 'Aurora'], ex: '300 analysts run reports on 5 years of sales data.' },
      { n: 'EMR', f: 'Amazon EMR', e: '🐘', cat: 'Analytics', kid: 'An army of computers that crunch huge data together.', pro: 'Managed Spark, Hive, Presto, Flink and Hadoop on EC2, EKS or Serverless, for big data processing and ML prep.', use: ['Petabyte-scale processing', 'Existing Spark jobs'], talks: ['S3', 'Glue', 'EC2'], ex: 'A telecom processes 2 PB of call records with Spark on EMR.' },
      { n: 'QuickSight', f: 'Amazon QuickSight', e: '📊', cat: 'Analytics', kid: 'Turns numbers into pretty charts anyone can read.', pro: 'Serverless BI dashboards with natural-language questions and embedding into apps; pay per user/session.', use: ['Business dashboards', 'Embedded analytics'], talks: ['Athena', 'Redshift', 'RDS', 'S3'], ex: 'The CEO\'s daily sales dashboard refreshes every morning.' },
      { n: 'OpenSearch', f: 'Amazon OpenSearch Service', e: '🔦', cat: 'Analytics', kid: 'Finds any word in mountains of text, super fast.', pro: 'Managed OpenSearch (search, log analytics, vector search) with dashboards; serverless option available.', use: ['Site search', 'Log analytics', 'Vector search for AI'], talks: ['Firehose', 'Lambda', 'Bedrock'], ex: 'An online store\'s search box finds "red running shoes size 42".' },
      { n: 'Lake Formation', f: 'AWS Lake Formation', e: '🛟', cat: 'Analytics', kid: 'The lifeguard who decides who may swim in which part of the lake.', pro: 'Central permissions for the data lake: grant access per database, table, column or row (plus tag-based access) across Athena, Redshift, EMR and Glue.', use: ['Data lake security', 'Share data across accounts', 'Hide sensitive columns'], talks: ['Glue', 'Athena', 'S3', 'Redshift'], ex: 'Marketing sees sales by country, but the customer email column is hidden from them.' },
      { n: 'MSK', f: 'Amazon Managed Streaming for Apache Kafka', e: '🐙', cat: 'Analytics', kid: 'A giant message highway for apps that already speak Kafka.', pro: 'Managed Apache Kafka clusters (provisioned or serverless) for high-throughput event streaming with the open-source Kafka APIs, tools and connectors.', use: ['Kafka-based apps', 'Event streaming backbone', 'Database change streams'], talks: ['Lambda', 'Glue', 'S3', 'Kinesis'], ex: 'A bank streams every card swipe through Kafka topics to its fraud and rewards systems.' },
      { n: 'MWAA', f: 'Amazon Managed Workflows for Apache Airflow', e: '🎼', cat: 'Analytics', kid: 'A conductor that starts each data job in the right order.', pro: 'Managed Apache Airflow: write pipelines (DAGs) in Python that schedule and chain Glue, EMR, Redshift, SageMaker and other jobs, with retries and monitoring.', use: ['Nightly data pipelines', 'Complex job dependencies'], talks: ['Glue', 'EMR', 'Redshift', 'S3'], ex: 'Every night: load sales ➜ clean ➜ build tables ➜ refresh dashboards, always in that order.' }
    ],
    blocks: [
      {
        t: 'flow', title: 'A modern data pipeline', items: [
          { e: '📥', h: 'Ingest', p: 'Kinesis, Firehose, DMS, app uploads.', c: 'teal' },
          { e: '🌊', h: 'Store', p: 'S3 data lake: raw ➜ clean ➜ curated zones.', c: 'blue' },
          { e: '🧽', h: 'Process', p: 'Glue or EMR jobs clean and join data.', c: 'green' },
          { e: '🔎', h: 'Analyze', p: 'Athena for ad-hoc, Redshift for heavy BI.', c: 'purple' },
          { e: '📊', h: 'Visualize', p: 'QuickSight dashboards.', c: 'yellow' },
          { e: '🤖', h: 'Predict', p: 'Feed AI: SageMaker models, Bedrock (chapter 14).', c: 'pink' }
        ]
      },
      {
        t: 'table', title: 'Data lake vs data warehouse', c: 'blue', head: ['', '🌊 Lake (S3 + Athena)', '🏭 Warehouse (Redshift)'], rows: [
          ['Stores', 'Everything, raw and processed, any format', 'Cleaned, structured tables'],
          ['Cost', 'Very cheap storage, pay per query', 'Pay for compute capacity'],
          ['Speed', 'Good for ad-hoc questions', 'Fastest for repeated, heavy BI'],
          ['Best for', 'Exploration, ML, archives', 'Dashboards for many users'],
          ['Together', 'Lakehouse: Redshift and Athena can both query the same S3 data', '']
        ]
      },
      {
        t: 'table', title: 'Batch or streaming?', c: 'teal', cap: 'Most companies use both: streaming for the urgent few things, batch for everything else.', head: ['', '🧺 Batch', '🌊 Streaming'], rows: [
          ['How', 'Collect data, then process it every hour or night', 'Process each event within seconds'],
          ['Tools', 'Glue, EMR, Redshift, MWAA', 'Kinesis, MSK, Managed Service for Apache Flink, Lambda'],
          ['Cost & effort', 'Lower and simpler', 'Higher, more moving parts'],
          ['Great for', 'Reports, billing, ML training', 'Fraud alerts, live tracking, live dashboards']
        ]
      }
    ],
    best: ['Store lake data in <b>Parquet</b> and <b>partition</b> by date: Athena scans (and bills) far less.', 'Keep <b>raw, clean and curated</b> zones; never edit raw data.', 'Register everything in the <b>Glue Data Catalog</b>; govern with Lake Formation.', 'Set <b>Athena workgroup limits</b> so one bad query can\'t scan the world.', 'Add <b>data quality checks</b> to pipelines.', 'Use <b>Lake Formation</b> to hide sensitive columns instead of copying data.', 'Pick <b>streaming</b> only where seconds matter; batch is simpler and cheaper.', 'Orchestrate pipelines (Step Functions or <b>MWAA</b>) with retries and alerts.'],
    dec: [
      { q: 'Ask questions about data in S3?', s: 'Athena: serverless SQL, pay per query.', c: 'Redshift: many users, heavy dashboards, strict performance needs.' },
      { q: 'Run many data jobs in order?', s: 'Glue workflows or Step Functions for a handful of jobs.', c: 'MWAA (managed Airflow) when you have hundreds of dependent pipelines and an Airflow team.' },
      { q: 'Real-time or batch?', s: 'Batch every hour or night with Glue: simpler and cheaper.', c: 'Streaming with Kinesis + Flink when seconds matter (fraud, live tracking).' }
    ],
    quiz: [
      { q: 'Which runs SQL directly on files in S3 without servers?', o: ['Redshift provisioned', 'Athena', 'EBS', 'Cognito'], a: 1, why: 'Athena queries S3 using the Glue Data Catalog and bills per data scanned.' },
      { q: 'Your Athena bill is high. Best first fix?', o: ['Store data as Parquet and partition it by date', 'Add more Lambda functions', 'Turn on MFA', 'Move results to Glacier'], a: 0, why: 'Athena bills per data scanned. Columnar, partitioned files mean far less data is read.' },
      { q: 'Which service streams live click data?', o: ['Kinesis Data Streams', 'S3 Glacier', 'Route 53', 'CloudFormation'], a: 0, why: 'Kinesis Data Streams carries ordered, real-time event streams.' }
    ]
  });

  CH.push({
    id: 'cost', num: 16, short: 'Cost', title: 'Pricing & Cost Optimization', emoji: '💰', c: 'yellow', lvl: 'int', mins: 9,
    tagline: 'Pay less for the same cloud',
    learn: ['On-Demand, Savings Plans, Reserved and Spot', 'The hidden costs people forget', 'Budgets, tags and alerts', 'A cost-saving checklist'],
    eli5: {
      p: ['Getting around town can cost very different amounts. 🚕 A <b>taxi</b> (On-Demand) comes whenever you want but costs the most.',
        'A <b>monthly bus pass</b> (Savings Plan) is much cheaper, as long as you promise to ride a lot. 🎫',
        'A <b>standby ticket</b> (Spot) is super cheap, but you might be asked to get off and wait for the next bus. 🎟️',
        'And the cheapest ride of all? Walking when you don\'t need a car: <b>turn things off</b> when nobody uses them! 🌙'],
      k: 'Taxi = On-Demand · bus pass = Savings Plan · standby ticket = Spot',
      sketch: 'taxi', cap: 'Same trip, very different prices'
    },
    lab: 'Watch one year of coins stack up four ways, get bumped off a Spot instance, follow data transfer costs and fill a budget jar.',
    svcs: [
      { n: 'Cost Explorer', f: 'AWS Cost Explorer', e: '🔍', cat: 'Cost', kid: 'Shows where your money went, with charts.', pro: 'Visualize and filter spend by service, account, Region and tag; forecasts; rightsizing and Savings Plans recommendations.', use: ['Monthly reviews', 'Find top spenders'], talks: ['Budgets', 'Savings Plans', 'Organizations'], ex: '"Why did NAT gateway costs double?" Filter, find the culprit.' },
      { n: 'Budgets', f: 'AWS Budgets', e: '🫙', cat: 'Cost', kid: 'A money jar that warns you before it overflows.', pro: 'Cost, usage and coverage budgets with alerts by email/SNS/chat at thresholds (actual or forecasted); can trigger actions like applying a restrictive policy.', use: ['Alert at 80% of budget', 'Per-team budgets'], talks: ['SNS', 'Cost Explorer', 'IAM'], ex: 'A student gets an email when the month\'s forecast passes $10.' },
      { n: 'Pricing Calculator', f: 'AWS Pricing Calculator', e: '🧮', cat: 'Cost', kid: 'Guess the bill before you build.', pro: 'Free web tool to estimate monthly cost of an architecture and share the estimate.', use: ['Plan budgets', 'Compare designs'], talks: ['Cost Explorer'], ex: 'Estimate: 3 web servers + Aurora + 1 TB S3 ≈ $X per month.' },
      { n: 'Compute Optimizer', f: 'AWS Compute Optimizer', e: '📐', cat: 'Cost', kid: 'Tells you if your computer is too big or too small.', pro: 'ML-based right-sizing recommendations for EC2, Auto Scaling groups, EBS, Lambda, ECS on Fargate and RDS using actual utilization.', use: ['Right-sizing', 'Graviton migration ideas'], talks: ['EC2', 'Lambda', 'EBS', 'Cost Explorer'], ex: '"This m5.4xlarge averages 6% CPU: an m7g.xlarge would do."' },
      { n: 'Savings Plans', f: 'Savings Plans & Reserved Instances', e: '🎫', cat: 'Cost', kid: 'Promise to use a lot and get a big discount.', pro: 'Commit to $/hour of usage for 1 or 3 years. Compute Savings Plans apply across EC2, Fargate and Lambda; EC2 Instance Savings Plans and Reserved Instances give bigger discounts with less flexibility.', use: ['Steady baseline workloads'], talks: ['EC2', 'Fargate', 'Lambda', 'Cost Explorer'], ex: 'Cover the always-on 60% of compute with a Savings Plan, the rest stays On-Demand/Spot.' },
      { n: 'Cost Anomaly Detection', f: 'AWS Cost Anomaly Detection', e: '🚨', cat: 'Cost', kid: 'Spots weird jumps in spending and tells you fast.', pro: 'ML monitors spend patterns per service/account/tag and alerts with root-cause hints.', use: ['Catch runaway resources', 'Detect leaked keys being abused'], talks: ['SNS', 'Cost Explorer'], ex: 'Alert: GPU spend up 900% since yesterday in the dev account.' },
      { n: 'EC2 Spot', f: 'Amazon EC2 Spot Instances', e: '🎟️', cat: 'Cost', kid: 'Leftover seats at a huge discount, but you may have to give them back.', pro: 'Spare EC2 capacity at up to 90% off On-Demand prices; AWS can reclaim it with a 2-minute warning. Great for flexible, fault-tolerant work.', use: ['Batch jobs', 'CI builds', 'Stateless web tiers in Auto Scaling'], talks: ['EC2', 'EC2 Auto Scaling', 'Batch', 'EKS'], ex: 'A render farm runs on Spot and simply retries the few frames that get interrupted.' },
      { n: 'Reserved Instances', f: 'Reserved Instances', e: '📅', cat: 'Cost', kid: 'Promise to rent for a long time, pay much less.', pro: 'A 1- or 3-year commitment for a specific instance type and Region, up to about 72% off. For EC2, Savings Plans are usually more flexible; reservations still matter for RDS, ElastiCache, Redshift and OpenSearch.', use: ['Always-on databases', 'Steady workloads'], talks: ['Savings Plans', 'RDS', 'Cost Explorer'], ex: 'A production Aurora cluster runs 24/7, so a 1-year reservation cuts its cost a lot.' },
      { n: 'Free Tier', f: 'AWS Free Tier', e: '🎁', cat: 'Cost', kid: 'Free samples so you can try AWS without paying.', pro: 'New accounts get free credits to experiment, and many services have always-free monthly allowances (e.g. 1 million Lambda requests, 25 GB of DynamoDB storage). Go past the limits and you pay, so set a Budget anyway.', use: ['Learning', 'Prototypes', 'Hobby projects'], talks: ['Budgets', 'Lambda', 'DynamoDB'], ex: 'A student builds a serverless to-do app that costs $0 a month.' },
      { n: 'Data Exports', f: 'AWS Data Exports (Cost and Usage Report)', e: '🧮', cat: 'Cost', kid: 'Every single line of your bill, in one giant spreadsheet.', pro: 'Exports detailed billing data (CUR 2.0 or the FOCUS format) to S3 on a schedule, to analyze with Athena or QuickSight and split costs by tags.', use: ['Cost per team (chargeback)', 'Deep cost analysis'], talks: ['S3', 'Athena', 'QuickSight', 'Cost Explorer'], ex: 'Finance builds a dashboard of cost per product team from tagged billing data.' }
    ],
    blocks: [
      {
        t: 'table', title: 'Ways to pay for compute', c: 'yellow', head: ['Model', 'Commitment', 'Max discount*', 'Best for'], rows: [
          ['🚕 On-Demand', 'None', '0%', 'Spiky, short-term, unknown workloads'],
          ['🎫 Compute Savings Plans', '1 or 3 years of $/hour', 'up to ~66%', 'Steady usage, any instance family or Region, Fargate, Lambda'],
          ['🔒 EC2 Instance SP / Reserved', '1 or 3 years, one family & Region', 'up to ~72%', 'Very predictable fleets'],
          ['🎟️ Spot', 'None, can be interrupted (2-min notice)', 'up to ~90%', 'Batch, CI, stateless & fault-tolerant work'],
          ['🏠 Dedicated Hosts', 'Optional', 'Varies', 'Licensing or compliance needs']
        ]
      },
      {
        t: 'cards', title: 'Hidden costs that surprise people', cap: 'The "where did that bill come from?" list.', items: [
          { e: '📮', h: 'NAT gateway data', p: 'Charged per GB processed. Use VPC endpoints for S3/DynamoDB.', c: 'orange' },
          { e: '🌍', h: 'Data transfer out', p: 'Internet egress and cross-Region traffic cost per GB.', c: 'red' },
          { e: '💽', h: 'Forgotten disks', p: 'Unattached EBS volumes and ancient snapshots.', c: 'purple' },
          { e: '📜', h: 'Logs kept forever', p: 'CloudWatch Logs with no retention policy.', c: 'teal' },
          { e: '😴', h: 'Idle resources', p: 'Load balancers, dev databases and GPUs nobody uses.', c: 'blue' },
          { e: '🐘', h: 'Oversized servers', p: 'Running at 5% CPU on a giant instance.', c: 'pink' }
        ]
      },
      {
        t: 'comic', title: 'Real story: the forgotten GPU 😱', panels: [
          { e: '🧑‍🔬🎮', p: 'A developer starts a big GPU instance to test an AI model on Friday.', s: 'EC2 P/G family' },
          { e: '🏖️🍹', p: 'They go on holiday for two weeks. The GPU keeps running…', s: '' },
          { e: '📧🚨', p: 'Cost Anomaly Detection emails the team on day 2: "GPU spend spike!"', s: 'Cost Anomaly Detection' },
          { e: '🛑💰', p: 'A teammate stops it. Lesson: budgets + alerts + auto-stop schedules for dev.', s: 'Budgets · Instance Scheduler' }
        ]
      }
    ],
    best: ['Create <b>budgets with alerts</b> for every account on day one.', '<b>Tag</b> resources (team, env, project) and activate cost allocation tags.', 'Cover steady usage with <b>Savings Plans</b>; keep the rest flexible.', 'Use <b>Spot</b> for batch, CI and stateless workers.', '<b>Right-size</b> monthly with Compute Optimizer; try Graviton.', '<b>Stop dev/test</b> resources at night and on weekends.', 'Add <b>S3 lifecycle rules</b> and CloudWatch Logs retention.', 'Use <b>VPC endpoints</b> and CloudFront to cut data transfer.', 'Delete <b>unused</b> volumes, snapshots, IPs, load balancers.', 'Make cost a <b>team habit</b> (FinOps): review spend every week.'],
    dec: [
      { q: 'Commit to Savings Plans now?', s: 'Wait a month or two to learn your steady baseline, then commit to ~that amount.', c: 'Layer 1-year and 3-year plans as usage grows, managed by a FinOps team.' },
      { q: 'Cheapest way to run a small website?', s: 'S3 + CloudFront static site, or Lightsail: a few dollars a month.', c: 'Serverless backend (API Gateway + Lambda + DynamoDB) that scales to zero when idle.' }
    ],
    quiz: [
      { q: 'Which pricing gives the biggest discount but can be interrupted?', o: ['On-Demand', 'Spot', 'Dedicated Hosts', 'Savings Plans'], a: 1, why: 'Spot uses spare capacity at up to ~90% off, with a 2-minute interruption notice.' },
      { q: 'Data transfer INTO AWS from the internet usually costs…', o: ['A lot', 'Nothing', 'Double', 'Only on weekends'], a: 1, why: 'Inbound data transfer is generally free; outbound to the internet is charged.' },
      { q: 'Best first step to avoid a surprise bill?', o: ['Delete IAM', 'Create a budget with alerts', 'Buy more servers', 'Turn off MFA'], a: 1, why: 'Budgets warn you before the month ends.' }
    ]
  });

  CH.push({
    id: 'wellarch', num: 18, short: 'Well-Architected', title: 'Well-Architected & Best Practices', emoji: '🏛️', c: 'green', lvl: 'adv', mins: 12,
    tagline: 'Six pillars that hold up every great system',
    learn: ['The 6 pillars of the Well-Architected Framework', 'RTO and RPO in plain words', 'Disaster recovery strategies', 'Making trade-offs on purpose'],
    eli5: {
      p: ['A temple stands on pillars. 🏛️ If one pillar is missing, the roof wobbles, even if the other five are perfect.',
        'AWS says great systems stand on six pillars: <b>running smoothly, staying safe, not falling over, being fast, not wasting money, and not wasting the planet\'s energy</b>.',
        'Architects check all six before building, and again every time they change something.'],
      k: 'Six pillars: Ops · Security · Reliability · Performance · Cost · Sustainability',
      sketch: 'temple', cap: 'Skip a pillar and the roof wobbles'
    },
    lab: 'Tour the six pillars (tap any of them), remove one to see the roof wobble, and explore trade-offs between pillars.',
    svcs: [
      { n: 'Well-Architected Tool', f: 'AWS Well-Architected Tool', e: '📋', cat: 'Management', kid: 'A free checklist that grades your system.', pro: 'Answer pillar questions for each workload, get high/medium risk findings and an improvement plan; lenses for serverless, SaaS, GenAI and more.', use: ['Architecture reviews', 'Track improvements'], talks: ['Trusted Advisor', 'Resilience Hub'], ex: 'Before launch, a team reviews its workload and fixes 6 high risks.' },
      { n: 'Resilience Hub', f: 'AWS Resilience Hub', e: '🧱', cat: 'Management', kid: 'Checks if your app can bounce back from trouble.', pro: 'Define RTO/RPO targets per app, assess the architecture against them, and get recommendations, alarms and tests.', use: ['Validate DR targets', 'Find single points of failure'], talks: ['Fault Injection Service', 'CloudFormation', 'AWS Backup'], ex: 'Hub warns: "Your cache has no replica: RTO target not met."' },
      { n: 'Fault Injection Service', f: 'AWS Fault Injection Service', e: '🧨', cat: 'Management', kid: 'Breaks things on purpose (safely) to see if your app survives.', pro: 'Managed chaos engineering experiments: stop instances, inject latency, throttle APIs, simulate AZ power interruptions, with stop conditions tied to alarms.', use: ['Game days', 'Prove resilience before customers do'], talks: ['EC2', 'ECS', 'EKS', 'CloudWatch'], ex: 'Every quarter the team simulates losing an AZ during business hours.' }
    ],
    blocks: [
      {
        t: 'cards', title: 'The six pillars, with one question each', items: [
          { e: '⚙️', h: 'Operational Excellence', p: 'Can we deploy, monitor and fix things quickly and safely?', c: 'teal' },
          { e: '🔐', h: 'Security', p: 'Who can access what, and would we notice an attack?', c: 'red' },
          { e: '🛟', h: 'Reliability', p: 'What happens when a server, an AZ or a Region fails?', c: 'blue' },
          { e: '🚀', h: 'Performance Efficiency', p: 'Are we using the right resource types and sizes?', c: 'orange' },
          { e: '💰', h: 'Cost Optimization', p: 'Are we paying only for what delivers value?', c: 'yellow' },
          { e: '🌱', h: 'Sustainability', p: 'Can we do the same work with less energy and hardware?', c: 'green' }
        ]
      },
      { t: 'callout', e: '⏱️', c: 'blue', h: 'RTO and RPO in plain words', p: '<b>RTO</b> (Recovery Time Objective): how long can we be down? "Back within 15 minutes." <b>RPO</b> (Recovery Point Objective): how much recent data can we lose? "At most the last 1 minute." Smaller numbers = safer but more expensive.' },
      {
        t: 'table', title: 'Disaster recovery strategies', c: 'green', head: ['Strategy', 'What runs in the backup Region', 'RTO / RPO', 'Cost'], rows: [
          ['🗃️ Backup & restore', 'Only backups', 'Hours / hours', '$'],
          ['🔥 Pilot light', 'Data replicated, core services off or tiny', '10s of minutes / minutes', '$$'],
          ['🌡️ Warm standby', 'A small but working copy, scaled up on failover', 'Minutes / seconds', '$$$'],
          ['🌍 Multi-site active/active', 'Full copies serving traffic in 2+ Regions', 'Near zero / near zero', '$$$$']
        ]
      },
      {
        t: 'cards', title: 'Design principles architects repeat', items: [
          { e: '🎯', h: 'Stop guessing capacity', p: 'Measure and auto-scale instead of buying for the worst day.', c: 'blue' },
          { e: '💥', h: 'Design for failure', p: 'Everything fails eventually. Plan for it.', c: 'red' },
          { e: '🔗', h: 'Loose coupling', p: 'Queues and events so one slow part doesn\'t stall the rest.', c: 'pink' },
          { e: '🤖', h: 'Automate everything', p: 'Humans make typos at 3 a.m.; scripts don\'t.', c: 'teal' },
          { e: '🎮', h: 'Game days', p: 'Practise failures on purpose and learn from them.', c: 'purple' },
          { e: '📏', h: 'Data-driven decisions', p: 'Use metrics, not hunches, to change architecture.', c: 'yellow' }
        ]
      }
    ],
    best: ['Run a <b>Well-Architected review</b> before launch and after big changes.', 'Write down <b>RTO and RPO</b> for every workload with the business.', 'Choose a <b>DR strategy</b> that matches those targets, not the fanciest one.', '<b>Test restores and failovers</b> regularly (game days).', 'Remove <b>single points of failure</b>: one server, one AZ, one person who knows how.', 'Keep <b>architecture decision records</b> (ADRs) explaining trade-offs.', 'Use <b>managed services</b> to reduce undifferentiated heavy lifting.', 'Revisit designs as <b>new services and prices</b> appear.'],
    dec: [
      { q: 'Which DR strategy?', s: 'Backup & restore to another Region: cheap, fine for internal tools.', c: 'Warm standby or active/active for revenue-critical systems with tight RTO/RPO.' },
      { q: 'Reliability vs cost?', s: 'Multi-AZ in one Region covers most real-world failures.', c: 'Multi-Region only when the business case (downtime cost) pays for it.' }
    ],
    quiz: [
      { q: 'How many pillars does the Well-Architected Framework have?', o: ['4', '5', '6', '10'], a: 2, why: 'Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability.' },
      { q: '"We can lose at most 5 minutes of data." That is the…', o: ['RTO', 'RPO', 'SLA', 'CIDR'], a: 1, why: 'RPO = how much data you can afford to lose.' },
      { q: 'Which DR strategy is cheapest but slowest to recover?', o: ['Active/active', 'Warm standby', 'Backup & restore', 'Pilot light'], a: 2, why: 'You rebuild from backups, which can take hours.' }
    ]
  });

  CH.push({
    id: 'production', num: 19, short: 'Production', title: 'AWS in Production: A Real Architecture', emoji: '🏭', c: 'orange', lvl: 'adv', mins: 16,
    tagline: 'How a real company runs a shop on AWS',
    learn: ['A full request, edge to database', 'Surviving traffic spikes and AZ failures', 'Multi-account landing zones', 'Incident response like a pro'],
    eli5: {
      p: ['A big shop needs more than a cash register. 🏬 It has front doors, security guards, many cashiers, a warehouse, a mail room and a manager watching cameras.',
        'In AWS: <b>CloudFront</b> is the front door, <b>WAF</b> the guard, <b>containers</b> the cashiers, <b>Aurora</b> the warehouse ledger, <b>SQS</b> the mail room, and <b>CloudWatch</b> the manager\'s screens.',
        'Everything is doubled or tripled, so if one cashier, or even a whole building, is closed, the shop stays open. 💪'],
      k: 'Every job has a service, and every service has a backup',
      sketch: 'shop', cap: 'A shop that never closes'
    },
    lab: 'Follow a purchase end to end, survive Black Friday, lose an AZ, lose a whole Region and roll out a new version safely.',
    svcs: [
      { n: 'Control Tower', f: 'AWS Control Tower', e: '🗼', cat: 'Management', kid: 'Sets up many AWS accounts with safe house rules, automatically.', pro: 'Creates and governs a multi-account landing zone on Organizations: log archive & audit accounts, guardrails (preventive SCPs and detective Config rules), Account Factory for new accounts.', use: ['Multi-account foundation', 'Governance at scale'], talks: ['Organizations', 'IAM Identity Center', 'Config', 'CloudTrail'], ex: 'A new team gets a compliant account in minutes from Account Factory.' },
      { n: 'SES', f: 'Amazon Simple Email Service', e: '✉️', cat: 'Integration', kid: 'Sends lots of emails, like order confirmations.', pro: 'Scalable transactional and marketing email (and inbound processing) with DKIM/SPF, dedicated IPs, reputation dashboards.', use: ['Order confirmations', 'Password resets', 'Newsletters'], talks: ['Lambda', 'SNS', 'SQS'], ex: 'A Lambda worker sends "Your order is confirmed" through SES.' },
      { n: 'Elastic Disaster Recovery', f: 'AWS Elastic Disaster Recovery', e: '🚑', cat: 'Management', kid: 'Keeps a sleeping copy of your servers ready in another place.', pro: 'Continuous block-level replication of servers into a low-cost staging area in AWS; launch recovery instances in minutes and fail back later.', use: ['DR for on-prem or EC2 servers', 'Ransomware recovery'], talks: ['EC2', 'EBS'], ex: 'A factory\'s ERP servers can be running in AWS 15 minutes after a fire.' },
      { n: 'Route 53 ARC', f: 'Amazon Route 53 Application Recovery Controller', e: '🎚️', cat: 'Networking', kid: 'Big, safe switches to move users to the backup site.', pro: 'Readiness checks and highly reliable routing controls for failing over between AZs or Regions, plus zonal shift to move traffic away from an impaired AZ.', use: ['Controlled Region failover', 'Zonal shift'], talks: ['Route 53', 'ALB', 'EC2 Auto Scaling'], ex: 'During an AZ issue, on-call triggers a zonal shift with one command.' },
      { n: 'AWS Support', f: 'AWS Support plans', e: '🛟', cat: 'Management', kid: 'A helpline to AWS experts when something breaks.', pro: 'Free basic support for everyone, plus paid plans with faster response times, 24/7 access to engineers, architecture guidance and, on top tiers, a dedicated technical account manager.', use: ['Production incidents', 'Architecture reviews', 'Quota and billing help'], talks: ['Trusted Advisor', 'Health Dashboard'], ex: 'During a launch-day outage, a paid support plan gets an AWS engineer on the case within an hour.' },
      { n: 'Service Quotas', f: 'Service Quotas', e: '🚦', cat: 'Management', kid: 'Speed limits on how much of each thing you can create.', pro: 'View and request increases for limits (e.g. vCPUs for On-Demand instances, Lambda concurrency) per account and Region, and alarm before you hit them.', use: ['Plan for big launches', 'Avoid surprise "limit exceeded" errors'], talks: ['CloudWatch', 'EC2', 'Lambda', 'Organizations'], ex: 'Two weeks before Black Friday, the team raises its vCPU quota so Auto Scaling can grow.' },
      { n: 'RAM', f: 'AWS Resource Access Manager', e: '🔗', cat: 'Management', kid: 'Lets one account lend its things to other accounts.', pro: 'Share resources like subnets, Transit Gateways and Route 53 Resolver rules across accounts in your organization instead of copying them.', use: ['Shared VPC subnets', 'A central network team'], talks: ['Organizations', 'VPC', 'Transit Gateway'], ex: 'The network account shares subnets so app teams launch into one well-run VPC.' }
    ],
    blocks: [
      {
        t: 'flow', title: 'One purchase, end to end', items: [
          { e: '📒', h: 'Route 53', p: 'Finds the address; health checks pick a healthy Region.', c: 'pink' },
          { e: '🛰️', h: 'CloudFront + WAF', p: 'Edge cache for static files; filters attacks.', c: 'teal' },
          { e: '⚖️', h: 'ALB', p: 'Spreads requests over healthy containers in 3 AZs.', c: 'orange' },
          { e: '🐳', h: 'ECS on Fargate', p: 'Runs the shop code; scales on demand.', c: 'blue' },
          { e: '⚡', h: 'ElastiCache', p: 'Prices, sessions and hot data in memory.', c: 'red' },
          { e: '🌌', h: 'Aurora', p: 'Orders saved; 6 copies across 3 AZs.', c: 'purple' },
          { e: '📬', h: 'SQS ➜ Lambda', p: 'Emails, invoices and analytics happen later.', c: 'yellow' },
          { e: '📊', h: 'CloudWatch', p: 'Metrics, logs, traces and alarms watch it all.', c: 'green' }
        ]
      },
      {
        t: 'cards', title: 'A multi-account landing zone', cap: 'Big companies give each environment and team its own AWS account. Accounts are the strongest walls in AWS.', items: [
          { e: '👑', h: 'Management', p: 'Organizations, billing, Control Tower. Almost nobody logs in.', c: 'yellow' },
          { e: '🛡️', h: 'Security / audit', p: 'GuardDuty & Security Hub admin, security tools.', c: 'red' },
          { e: '🗄️', h: 'Log archive', p: 'All CloudTrail and Config logs, locked down.', c: 'purple' },
          { e: '🚉', h: 'Shared network', p: 'Transit Gateway, DNS, egress.', c: 'green' },
          { e: '🧪', h: 'Dev & staging', p: 'Per workload: freedom to experiment.', c: 'teal' },
          { e: '🏭', h: 'Production', p: 'Per workload: strict access, change via pipelines only.', c: 'orange' }
        ]
      },
      {
        t: 'comic', title: 'Incident day: how pro teams handle an outage 🚨', panels: [
          { e: '📈🚨📱', p: '14:02 Error-rate alarm fires. The on-call engineer is paged.', s: 'CloudWatch · SNS' },
          { e: '📖🔍', p: '14:05 They open the runbook and the dashboard: errors started right after a deploy.', s: 'Dashboards · X-Ray' },
          { e: '⏪✅', p: '14:08 Roll back to the previous version. Errors drop to zero.', s: 'CodeDeploy' },
          { e: '📝🤝', p: 'Next day: a blameless post-mortem. Add a test and a canary alarm so it can\'t happen again.', s: 'Learning culture' }
        ]
      },
      {
        t: 'ladder', title: 'Production readiness levels', items: [
          { h: 'Runs', p: 'Deployed with IaC, in 2+ AZs, behind a load balancer, with backups.', w: 'Minimum for real users', c: 'green' },
          { h: 'Observed', p: 'Dashboards, golden-signal alarms, central logs, tracing, on-call rota.', w: 'You notice before customers do', c: 'yellow' },
          { h: 'Self-healing', p: 'Auto Scaling, health checks, automated rollbacks, queue buffers.', w: 'Fixes itself at 3 a.m.', c: 'orange' },
          { h: 'Proven', p: 'Load tests, game days, DR drills, security reviews, cost reviews.', w: 'You KNOW it works', c: 'pink' }
        ]
      }
    ],
    best: ['Everything in <b>3 AZs</b> behind load balancers with health checks.', '<b>No single points of failure</b> (one NAT, one instance, one person).', 'All changes through <b>pipelines with rollback</b>; no manual prod changes.', '<b>Dashboards and alarms</b> on golden signals with runbooks.', '<b>Backups tested</b> and a <b>DR plan practised</b> at least twice a year.', '<b>Separate accounts</b> per environment with SCP guardrails.', '<b>Least privilege</b> everywhere; secrets in Secrets Manager.', 'Edge protection: <b>CloudFront + WAF + Shield</b>.', '<b>Load test</b> before big events; pre-scale for known peaks.', '<b>Budgets and cost reviews</b> as part of operations.', 'Blameless <b>post-mortems</b> after every incident.'],
    dec: [
      { q: 'Containers or serverless for the core shop?', s: 'ECS Fargate for the main app, Lambda for event-driven side jobs.', c: 'EKS platform shared by many teams, with service mesh and custom tooling.' },
      { q: 'How global?', s: 'One Region, 3 AZs, warm standby in a second Region.', c: 'Active/active in several Regions with DynamoDB global tables or Aurora Global Database.' },
      { q: 'How many accounts?', s: 'Prod and non-prod accounts, plus a log account.', c: 'Control Tower landing zone with an account per workload and stage.' }
    ],
    quiz: [
      { q: 'Why does the shop put emails on an SQS queue instead of sending them during checkout?', o: ['Emails are illegal', 'So checkout answers fast and email spikes don\'t slow it down', 'To save storage', 'SQS sends emails itself'], a: 1, why: 'Decoupling keeps the user-facing path fast and resilient.' },
      { q: 'AZ A fails. What keeps the shop open?', o: ['Nothing', 'Load balancer + containers and Aurora copies in other AZs', 'A bigger instance in AZ A', 'Glacier'], a: 1, why: 'Multi-AZ everything: traffic shifts, Aurora fails over.' },
      { q: 'What is a blameless post-mortem?', o: ['Firing someone', 'Learning from an incident to improve the system, not punishing people', 'A backup type', 'A Lambda error'], a: 1, why: 'Focus on fixing systems and processes, so people report problems openly.' }
    ]
  });

  CH.push({
    id: 'evolution', num: 20, short: 'Decisions', title: 'Design Decisions: Simple to Complex', emoji: '🧭', c: 'purple', lvl: 'adv', mins: 12,
    tagline: 'Start simple, grow on purpose',
    learn: ['How architectures grow, stage by stage', 'Decision trees for compute, storage and messaging', 'Common anti-patterns and fixes', 'When NOT to add complexity'],
    eli5: {
      p: ['You don\'t build a skyscraper to sleep one night in the woods. ⛺ A tent is perfect!',
        'When your family grows you build a house 🏠, then an apartment block 🏢, and only a giant city needs a skyscraper 🏙️.',
        'Cloud apps grow the same way. The best architects pick the <b>simplest thing that safely works today</b>, and know what they\'ll add tomorrow.'],
      k: 'Tent ➜ house ➜ apartment ➜ skyscraper: build for today, plan for tomorrow',
      sketch: 'stairs', cap: 'Grow one step at a time'
    },
    lab: 'Slide through six stages from one server to multi-Region, then see what over- and under-engineering look like.',
    svcs: [],
    blocks: [
      {
        t: 'ladder', title: 'Six stages of growing up', items: [
          { h: 'One server', p: 'Website + database on one EC2 or Lightsail. Back it up!', w: 'Prototype, hobby, < 100 users', c: 'green' },
          { h: 'Split the database', p: 'Move data to RDS. Servers become replaceable.', w: 'First real users', c: 'teal' },
          { h: 'Two AZs + load balancer', p: 'ALB, 2+ servers, RDS Multi-AZ. Survives failures.', w: 'Any business-critical app', c: 'blue' },
          { h: 'Speed it up', p: 'CloudFront + S3 for static files, ElastiCache for hot reads.', w: 'Growing traffic, global users', c: 'purple' },
          { h: 'Scale & decouple', p: 'Auto Scaling, SQS, Lambda workers, maybe microservices.', w: 'Spiky load, many teams', c: 'pink' },
          { h: 'Go global', p: 'Multiple Regions, global databases, Route 53 routing.', w: 'Worldwide users, strict uptime', c: 'orange' }
        ]
      },
      {
        t: 'tree', title: 'Which compute should I use?', root: {
          q: 'Is your work triggered by events and finished in under 15 minutes?', o: [
            ['Yes', 'Lambda. No servers, pay per use. Add Step Functions for multi-step flows. λ'],
            ['No', {
              q: 'Is the app packaged (or packageable) as a container?', o: [
                ['Yes', { q: 'Do you need Kubernetes specifically?', o: [['Yes', 'EKS (with Fargate or managed node groups). ☸️'], ['No', 'ECS on Fargate: the simplest way to run containers. 🐳']] }],
                ['No', { q: 'Is it a simple website or blog?', o: [['Yes', 'Lightsail or an S3 static site + CloudFront. 💡'], ['No', 'EC2 in an Auto Scaling group (or Elastic Beanstalk to manage it for you). 🖥️']] }]
              ]
            }]
          ]
        }
      },
      {
        t: 'tree', title: 'Where should this data live?', root: {
          q: 'What are you storing?', o: [
            ['Files, images, videos, backups', 'S3 (with lifecycle rules to Glacier for old stuff). 🪣'],
            ['A disk for one server', 'EBS (gp3). 💽'],
            ['A folder shared by many servers', 'EFS (Linux) or FSx (Windows/high performance). 📁'],
            ['Records my app queries', { q: 'Need SQL joins and transactions?', o: [['Yes', 'Aurora or RDS. 🧾'], ['No, key lookups at scale', 'DynamoDB. 🔑']] }],
            ['Data for analytics', 'S3 data lake + Athena; Redshift for heavy BI. 🌊']
          ]
        }
      },
      {
        t: 'tree', title: 'How should services talk?', root: {
          q: 'Does the caller need the answer right now?', o: [
            ['Yes', 'Synchronous API call (API Gateway / ALB). Add timeouts and retries.'],
            ['No', {
              q: 'How many receivers?', o: [
                ['One worker group', 'SQS queue (FIFO if order matters). 🎫'],
                ['Many, all get every message', 'SNS topic fanning out to SQS queues. 📣'],
                ['Many, depending on content', 'EventBridge rules. 🔀'],
                ['Several steps in order', 'Step Functions workflow. 🧩']
              ]
            }]
          ]
        }
      },
      {
        t: 'table', title: 'Anti-patterns and better ideas', c: 'purple', head: ['😬 Anti-pattern', '😀 Better'], rows: [
          ['One giant server for everything', 'Separate tiers, Multi-AZ, Auto Scaling'],
          ['Access keys pasted in code', 'IAM roles + Secrets Manager'],
          ['Clicking around in the prod console', 'Infrastructure as Code + pipelines'],
          ['Database open to the internet', 'Private subnets, security group from the app only'],
          ['Lambda calling Lambda calling Lambda', 'Step Functions or events'],
          ['Microservices for a 2-person startup', 'A well-structured monolith first'],
          ['Backups never tested', 'Scheduled restore drills'],
          ['Scaling on CPU for a queue worker', 'Scale on queue depth']
        ]
      },
      {
        t: 'split', title: 'Monolith or microservices?', a: { h: 'Monolith (one app)', e: '🧱', c: 'green', items: ['One codebase, one deploy', 'Easy to build and debug', 'Perfect for small teams and new products', 'Can still scale out behind a load balancer', 'Gets hard when many teams edit it'] },
        b: { h: 'Microservices (many small apps)', e: '🧩', c: 'purple', items: ['Each team owns and deploys its own service', 'Scale and choose tech per service', 'Failures can be isolated', 'Needs strong DevOps, tracing and contracts', 'Network calls add latency and complexity'] },
        cap: 'Many successful companies start with a modular monolith and split out services only where they hurt.'
      },
      {
        t: 'ladder', title: 'Where to go next: AWS certifications', cap: 'Certifications are optional, but they make a great study plan. Exams change over time, so check the AWS Certification site for the current list.', items: [
          { h: 'Foundational: Cloud Practitioner, AI Practitioner', p: 'The big picture: what AWS is, core services, pricing and security basics.', w: 'Anyone: students, managers, beginners', c: 'green' },
          { h: 'Associate: Solutions Architect, Developer, CloudOps (SysOps), Data Engineer, ML Engineer', p: 'Hands-on design and building for one role.', w: 'Builders with some practice', c: 'yellow' },
          { h: 'Professional: Solutions Architect, DevOps Engineer', p: 'Large, multi-account, highly available systems and automation.', w: 'Experienced engineers', c: 'orange' },
          { h: 'Specialty: Security, Advanced Networking', p: 'Deep expertise in one area.', w: 'Specialists', c: 'pink' }
        ]
      }
    ],
    best: ['Start with the <b>simplest architecture</b> that meets today\'s needs safely.', 'Prefer <b>managed and serverless</b> services: less to operate.', 'Design for <b>failure</b>: assume any component can die.', 'Keep components <b>loosely coupled</b> with queues and events.', 'Make servers <b>stateless</b> and disposable.', 'Automate with <b>IaC and CI/CD</b> from day one.', 'Build <b>security in</b>, not bolted on.', 'Measure before optimizing: let <b>metrics</b> drive changes.', 'Record decisions in <b>ADRs</b>, including what you chose NOT to do.', 'Revisit the design when <b>scale, team size or requirements</b> change.'],
    dec: [
      { q: 'Monolith or microservices?', s: 'Modular monolith on ECS or Beanstalk: fast to build, easy to debug.', c: 'Microservices when several teams need to deploy independently.' },
      { q: 'Build or buy?', s: 'Use a managed AWS service (Cognito, SES, OpenSearch) for anything that isn\'t your core business.', c: 'Build your own only when it\'s your competitive advantage.' },
      { q: 'SQL or NoSQL?', s: 'Relational by default; it handles most apps well.', c: 'DynamoDB when you have known access patterns at very high scale.' },
      { q: 'One Region or many?', s: 'One Region, Multi-AZ, backups elsewhere.', c: 'Multi-Region when downtime cost or global latency justify it.' }
    ],
    quiz: [
      { q: 'A personal blog with 20 visitors a day. Best architecture?', o: ['Multi-Region EKS', 'S3 static site + CloudFront (or Lightsail)', 'Ten EC2 instances', 'Redshift'], a: 1, why: 'Simple, cheap, reliable. Complexity without need is waste.' },
      { q: 'What is the classic "production minimum" for a business web app?', o: ['One EC2 in one AZ', 'ALB + servers in 2+ AZs + Multi-AZ database', 'A laptop', 'Only S3 Glacier'], a: 1, why: 'Survives a server or AZ failure without downtime.' },
      { q: 'Work must happen in 4 ordered steps with retries. Best tool?', o: ['SNS', 'Step Functions', 'Route 53', 'EBS'], a: 1, why: 'Step Functions orchestrates ordered steps with retries and error handling.' }
    ]
  });

  /* ---------- home page extras ---------- */
  window.HOME = {
    ideas: [
      { e: '🏠➜☁️', h: 'Rent, don\'t buy', p: 'AWS owns huge data centers full of computers. You rent exactly what you need, by the second, over the internet.', c: 'blue' },
      { e: '🧱', h: 'LEGO for builders', p: 'Each service is a brick: computers, storage, databases, AI. Snap them together to build anything.', c: 'orange' },
      { e: '🌍⚡', h: 'Everywhere, instantly', p: 'Run your app on any continent in minutes, keep it alive when things break, and grow from 1 to 1 million users.', c: 'green' }
    ],
    gallery: [
      { e: '🎬', h: 'Video streaming', p: 'Store movies in S3, stream them fast worldwide with CloudFront, recommend shows with machine learning.', s: ['S3', 'CloudFront', 'MediaConvert', 'SageMaker AI'], c: 'red' },
      { e: '🛒', h: 'Online shop', p: 'Product pages, carts, payments and order emails that survive Black Friday.', s: ['ECS', 'Aurora', 'ElastiCache', 'SQS', 'SES'], c: 'orange' },
      { e: '🎮', h: 'Multiplayer game', p: 'Game servers near players, leaderboards that update instantly, millions of player profiles.', s: ['EC2', 'GameLift', 'DynamoDB', 'ElastiCache'], c: 'purple' },
      { e: '🤖', h: 'AI assistant', p: 'A chatbot that answers questions about your own documents, safely.', s: ['Bedrock', 'Lambda', 'OpenSearch', 'S3'], c: 'pink' },
      { e: '📱', h: 'Mobile app backend', p: 'Sign-in, photo uploads, push notifications and APIs with zero servers.', s: ['Cognito', 'API Gateway', 'Lambda', 'DynamoDB'], c: 'blue' },
      { e: '🌡️', h: 'Smart home & IoT', p: 'Millions of sensors sending readings, alerts when something is off.', s: ['IoT Core', 'Kinesis', 'Lambda', 'Timestream'], c: 'teal' },
      { e: '📊', h: 'Data & dashboards', p: 'Collect every click and sale, ask questions with SQL, share charts with the boss.', s: ['Kinesis', 'S3', 'Athena', 'QuickSight'], c: 'yellow' },
      { e: '🧬', h: 'Science at scale', p: 'Thousands of computers crunching genomes, climate models or space images overnight.', s: ['Batch', 'EC2 Spot', 'FSx', 'S3'], c: 'green' }
    ],
    levels: [['beg', '🌱 Beginner', 'Start here: what the cloud is and its basic building blocks.'], ['int', '🌿 Intermediate', 'How services connect, scale, stay secure and talk to each other.'], ['adv', '🌳 Advanced', 'Real production architectures, best practices and design decisions.']]
  };
})();
