/* Chapter content 1–6. Field guide:
   svcs: n short name, f full name, e emoji, cat, kid (5-year-old line), pro (grown-up line), use[], talks[] (other card names), ex (real example)
   blocks: typed visual blocks rendered by app.js · best: checklist · dec: simple vs complex · quiz */
window.CHAPTERS = [];
(function () {
  const CH = window.CHAPTERS;

  CH.push({
    id: 'cloud', num: 1, short: 'Cloud basics', title: 'What is the Cloud & AWS?', emoji: '☁️', c: 'blue', lvl: 'beg', mins: 8,
    tagline: 'Renting super-computers over the internet',
    learn: ['What "the cloud" really is', 'Why companies rent instead of buy', 'What you can build with AWS', 'IaaS vs PaaS vs SaaS'],
    eli5: {
      p: ['Imagine you want to throw the biggest birthday party ever. You could BUY 500 chairs… and then keep them in your bedroom forever. 🪑🪑🪑',
        'Or you could RENT the chairs for one afternoon, give them back, and pay only for that afternoon. That\'s the cloud!',
        'AWS (Amazon Web Services) rents out computers, storage, databases and 200+ other building blocks over the internet.'],
      k: 'The cloud = someone else\'s computers that you rent over the internet, only while you need them.',
      sketch: 'rent', cap: 'Buy and babysit… or rent and relax?'
    },
    lab: 'Visit a website, then compare the old "own servers" way with the cloud way when a crowd shows up.',
    svcs: [
      { n: 'Console', f: 'AWS Management Console', e: '🖱️', cat: 'Tools', kid: 'A website with buttons to control everything in AWS.', pro: 'The web UI for every service. Great for learning and exploring; for real projects prefer code (IaC) so changes are repeatable.', use: ['Explore services', 'Look at dashboards & bills', 'Quick one-off fixes'], talks: ['IAM', 'CloudFormation', 'Cost Explorer'], ex: 'You click "Launch instance" and get a server in about a minute.' },
      { n: 'CLI', f: 'AWS Command Line Interface', e: '⌨️', cat: 'Tools', kid: 'Talk to AWS by typing commands instead of clicking.', pro: 'One tool to call any AWS API from a terminal or script, e.g. aws s3 cp photo.jpg s3://my-bucket/. Scriptable and automatable.', use: ['Automate chores', 'Copy files to S3', 'Scripts in CI/CD'], talks: ['S3', 'EC2', 'IAM'], ex: 'aws s3 ls lists your buckets in one line.' },
      { n: 'SDKs', f: 'AWS Software Development Kits', e: '🧑‍💻', cat: 'Tools', kid: 'Lets your own app talk to AWS in its own language.', pro: 'Libraries for Python (boto3), JavaScript, Java, Go, .NET and more. They sign requests, retry failures and handle pagination.', use: ['Upload files from an app', 'Read from DynamoDB', 'Send messages to SQS'], talks: ['Lambda', 'DynamoDB', 'S3', 'SQS'], ex: 'A Python app calls s3.put_object() to save a user\'s avatar.' },
      { n: 'CloudShell', f: 'AWS CloudShell', e: '🐚', cat: 'Tools', kid: 'A ready-made terminal inside your browser.', pro: 'Browser-based shell, pre-authenticated with your console identity and pre-loaded with the AWS CLI. No setup on your laptop.', use: ['Run CLI commands quickly', 'Learn without installing tools'], talks: ['CLI', 'Console'], ex: 'Open CloudShell from the console toolbar and type aws sts get-caller-identity.' },
      { n: 'Marketplace', f: 'AWS Marketplace', e: '🛍️', cat: 'Tools', kid: 'An app store for software that runs on AWS.', pro: 'A catalog of thousands of third-party software products, data sets and services (security tools, databases, SaaS) you can subscribe to, billed on your AWS bill.', use: ['Buy security or monitoring tools', 'Launch pre-configured software', 'One bill for many vendors'], talks: ['EC2', 'Organizations'], ex: 'A team subscribes to a monitoring tool and pays for it through its normal AWS bill.' },
      { n: 'GameLift', f: 'Amazon GameLift Servers', e: '🎮', cat: 'Specialty', kid: 'Runs the servers for online multiplayer games.', pro: 'Managed hosting for dedicated game servers: matchmaking, fleets in many Regions, scaling with player numbers and Spot capacity to save money.', use: ['Multiplayer matches', 'Matchmaking'], talks: ['EC2', 'DynamoDB', 'Cognito'], ex: 'A battle game starts match servers close to players in Tokyo and Frankfurt.' },
      { n: 'MediaConvert', f: 'AWS Elemental MediaConvert', e: '🎞️', cat: 'Specialty', kid: 'Turns one video into versions for every screen.', pro: 'File-based video transcoding into formats and bitrates for phones, TVs and browsers (HLS, DASH), with captions and DRM packaging.', use: ['Video-on-demand libraries', 'User-uploaded videos'], talks: ['S3', 'CloudFront', 'Lambda'], ex: 'A course platform turns each uploaded lecture into 5 quality levels for smooth streaming.' },
      { n: 'Connect', f: 'Amazon Connect', e: '☎️', cat: 'Specialty', kid: 'A whole call center in the cloud.', pro: 'Cloud contact center: phone, chat and tasks, self-service flows, an agent desktop, recordings and AI-powered analytics, paid per use.', use: ['Customer support lines', 'Bot first, human second'], talks: ['Lex', 'Lambda', 'Transcribe'], ex: 'An airline handles rebooking calls with a bot first, then hands off to a human agent.' },
      { n: 'WorkSpaces', f: 'Amazon WorkSpaces', e: '💼', cat: 'Specialty', kid: 'A work computer that lives in the cloud.', pro: 'Managed virtual desktops (Windows or Linux) streamed to any device, centrally patched and secured.', use: ['Remote staff', 'Contractors', 'Secure desktops'], talks: ['Directory Service', 'VPC'], ex: 'New contractors get a ready desktop in minutes, with no laptop to ship.' },
      { n: 'Location Service', f: 'Amazon Location Service', e: '🗺️', cat: 'Specialty', kid: 'Maps, directions and "where is it?" for your app.', pro: 'Maps, place search, routing, geofencing and device tracking APIs with privacy controls.', use: ['Delivery tracking', 'Store finder', 'Geofence alerts'], talks: ['IoT Core', 'Lambda', 'EventBridge'], ex: 'A delivery app alerts customers when the driver turns into their street.' },
      { n: 'Ground Station', f: 'AWS Ground Station', e: '🛰️', cat: 'Specialty', kid: 'Rent giant antennas to talk to satellites.', pro: 'Satellite ground stations as a service: schedule contacts, downlink data straight into your VPC and process it on AWS.', use: ['Earth observation', 'Weather data'], talks: ['S3', 'EC2'], ex: 'A startup downloads farm photos from its satellite and checks crop health the same hour.' },
      { n: 'Braket', f: 'Amazon Braket', e: '⚛️', cat: 'Specialty', kid: 'Try quantum computers, the strange computers of the future.', pro: 'Managed access to quantum computers from several hardware makers, plus simulators, for research and experiments.', use: ['Quantum research', 'Learning quantum algorithms'], talks: ['S3', 'SageMaker AI'], ex: 'University students run their first quantum circuits on real hardware.' }
    ],
    blocks: [
      {
        t: 'cards', title: 'Cloud superpowers', cap: 'Why almost every new app starts in the cloud.', items: [
          { e: '🎈', h: 'Elastic', p: 'Grow or shrink in minutes. 1 server today, 1,000 tomorrow, 1 again next week.', c: 'pink' },
          { e: '🪙', h: 'Pay as you go', p: 'Pay per second, per request or per GB. No giant bill up front.', c: 'yellow' },
          { e: '🌍', h: 'Global in minutes', p: 'Launch your app on another continent with a few clicks.', c: 'teal' },
          { e: '🧹', h: 'Managed for you', p: 'AWS replaces broken disks, patches databases and runs the buildings.', c: 'green' },
          { e: '🧪', h: 'Cheap to experiment', p: 'Try an idea for a few dollars, throw it away if it fails.', c: 'purple' },
          { e: '🔐', h: 'Secure foundation', p: 'Guards, cameras, encryption and certifications you couldn\'t afford alone.', c: 'blue' }
        ]
      },
      {
        t: 'stack', title: 'Who manages what? 🍕', cap: 'The more managed the service, the less you have to babysit. Pink = you, blue = the cloud provider.',
        cols: ['Your own data center', 'IaaS (EC2)', 'PaaS (Elastic Beanstalk)', 'SaaS (e.g. web email)'],
        rows: ['Your app', 'Your data', 'Runtime (Java, Python…)', 'Operating system', 'Virtual machines', 'Physical servers', 'Storage & network', 'Building, power, cooling'],
        you: [8, 4, 2, 0], note: ['Pizza made at home', 'Take-and-bake pizza', 'Pizza delivered', 'Dining out']
      },
      {
        t: 'table', title: 'Own data center vs AWS', c: 'blue', head: ['', '🏠 Own data center', '☁️ AWS'], rows: [
          ['Upfront cost', 'Buy servers, racks, cooling: $$$$', '$0, pay as you go'],
          ['Get a new server', 'Weeks (order, ship, install)', 'About a minute'],
          ['Sudden traffic spike', 'Crash, or buy more and wait', 'Auto Scaling adds capacity'],
          ['Broken hardware', 'You drive in and fix it', 'AWS replaces it'],
          ['Go to another country', 'Build or rent a new site', 'Pick another Region'],
          ['Quiet nights', 'Servers idle, still paid for', 'Scale down, pay less']
        ]
      },
      {
        t: 'comic', title: 'Real story: the lemonade stand that went viral 🍋', panels: [
          { e: '👧🍋💻', p: 'Mia sells lemonade online. Her small site runs on one tiny cloud server for a few dollars a month.', s: 'EC2 · S3' },
          { e: '📱🔥😱', p: 'A famous creator shares her link. 100,000 visitors arrive in one hour!', s: 'CloudFront' },
          { e: '🖥️🖥️🖥️🖥️', p: 'Auto Scaling adds servers automatically. The site stays fast, orders keep coming.', s: 'Auto Scaling · ALB' },
          { e: '🌙💰🎉', p: 'The next day the rush is over. Extra servers disappear and the bill stays small.', s: 'pay-as-you-go' }
        ]
      },
      {
        t: 'cards', title: 'The AWS toolbox: 200+ services in families', cap: 'You don\'t need them all. Most apps use 5 to 15. The number shows the chapter that explains each family.', items: [
          { e: '🖥️', h: 'Compute (3)', p: 'Servers, containers and functions: EC2, ECS, EKS, Lambda.', c: 'orange' },
          { e: '🪣', h: 'Storage (4)', p: 'Files, disks and archives: S3, EBS, EFS, Glacier.', c: 'red' },
          { e: '🗄️', h: 'Databases (5)', p: 'SQL, NoSQL, caches: RDS, Aurora, DynamoDB.', c: 'purple' },
          { e: '🛣️', h: 'Networking (6)', p: 'Private networks, DNS, CDN: VPC, Route 53, CloudFront.', c: 'green' },
          { e: '🏰', h: 'Security (8)', p: 'Identity, keys, firewalls: IAM, KMS, WAF, GuardDuty.', c: 'blue' },
          { e: '📬', h: 'Integration (9)', p: 'Queues, events, workflows: SQS, SNS, EventBridge.', c: 'pink' },
          { e: '📊', h: 'Analytics (13)', p: 'Lakes, streams, SQL, dashboards: Athena, Kinesis, Redshift.', c: 'teal' },
          { e: '🤖', h: 'AI (14)', p: 'GenAI and ML: Bedrock, SageMaker AI, Rekognition.', c: 'pink' },
          { e: '📡', h: 'IoT (15)', p: 'Connected devices: IoT Core, Greengrass.', c: 'teal' },
          { e: '🚀', h: 'DevOps & management (11, 12)', p: 'Deploy and watch: CloudFormation, CodePipeline, CloudWatch.', c: 'yellow' },
          { e: '🚚', h: 'Migration (17)', p: 'Move in: MGN, DMS, Snowball.', c: 'orange' },
          { e: '🎮', h: 'Specialty', p: 'Games, video, call centers, maps, satellites, even quantum computers (see the stickers above).', c: 'purple' }
        ]
      }
    ],
    best: ['Turn on <b>MFA</b> for the root user on day one, then stop using root for daily work.', 'Create an <b>AWS Budget</b> alert before you experiment.', 'Pick <b>one Region</b> near you while learning, so you can always find your stuff.', 'Use free credits / Free Tier and <b>delete resources</b> when a tutorial ends.', '<b>Tag</b> everything you create (project, owner, environment).', 'Learn the <b>CLI</b> early: anything you click can be scripted.', 'Prefer <b>managed services</b> (S3, RDS, Lambda) over running everything yourself.'],
    dec: [
      { q: 'Should my project move to the cloud?', s: 'Small app, few users: an S3 static site or Lightsail. Cheapest and simplest.', c: 'Large company: plan a migration (rehost, replatform, refactor…) and move in waves.' },
      { q: 'IaaS, PaaS or SaaS?', s: 'Want less work: PaaS/serverless (Elastic Beanstalk, Lambda) or ready-made SaaS.', c: 'Need full control of OS and software: IaaS (EC2), but you patch and run it.' }
    ],
    quiz: [
      { q: 'What does "pay-as-you-go" mean?', o: ['A big payment up front', 'You pay only for what you use', 'Everything is free forever', 'You pay per employee'], a: 1, why: 'Like a water bill: use more, pay more. Turn it off, stop paying.' },
      { q: 'A site gets 100× more visitors for ONE day. What does the cloud let you do?', o: ['Buy 100 servers and keep them', 'Add capacity in minutes, remove it after', 'Ask visitors to come back later', 'Nothing'], a: 1, why: 'That\'s elasticity: scale out for the rush, scale in after.' },
      { q: 'Which of these is SaaS?', o: ['EC2', 'A web email service', 'A rented rack', 'A VPC'], a: 1, why: 'With SaaS you just use finished software. EC2 is IaaS: you manage the OS.' }
    ]
  });

  CH.push({
    id: 'global', num: 2, short: 'Global map', title: 'Global Infrastructure', emoji: '🌍', c: 'teal', lvl: 'beg', mins: 7,
    tagline: 'Regions, Availability Zones and edge locations',
    learn: ['What a Region and an AZ are', 'Why Multi-AZ keeps apps alive', 'How edge locations make things fast', 'How to choose a Region'],
    eli5: {
      p: ['Think of AWS like a chain of giant toy libraries spread around the world. 📚',
        'A <b>Region</b> is a city that has libraries, like "Ireland" or "Tokyo". Each city has several library buildings far enough apart that if one floods, the others stay dry. Those buildings are <b>Availability Zones</b>.',
        'All over the world there are also tiny kiosks (<b>edge locations</b>) that keep copies of the most popular toys close to you.'],
      k: 'Region = a city · AZ = a separate building · Edge = a little kiosk near you',
      sketch: 'regions', cap: 'Cities, buildings and kiosks'
    },
    lab: 'Spin the planet, peek inside a Region, break an AZ on purpose and race a far Region against a nearby edge location.',
    svcs: [
      { n: 'Region', f: 'AWS Region', e: '🗺️', cat: 'Infrastructure', kid: 'A city-sized group of AWS data centers.', pro: 'A geographic area with 3 or more isolated AZs. Regions are independent: your data stays in the Region you choose unless you copy it. Names look like us-east-1 or eu-west-1.', use: ['Put apps near users', 'Follow data-residency laws', 'A second Region for disaster recovery'], talks: ['Availability Zone', 'Route 53', 'S3'], ex: 'A German bank keeps customer data in eu-central-1 (Frankfurt).' },
      { n: 'Availability Zone', f: 'Availability Zone (AZ)', e: '🏢', cat: 'Infrastructure', kid: 'One or more data center buildings with their own power and internet.', pro: 'Isolated failure domains inside a Region, kilometres apart, joined by fast private fiber. Spreading across AZs is the main way to stay highly available.', use: ['Survive a data center outage', 'Multi-AZ databases', 'Load balancing across AZs'], talks: ['EC2', 'RDS', 'ALB', 'Region'], ex: 'An online shop runs servers in us-east-1a, 1b and 1c.' },
      { n: 'Edge locations', f: 'Edge locations (Points of Presence)', e: '🍦', cat: 'Infrastructure', kid: 'Little outposts near people that keep copies of popular stuff.', pro: '600+ sites worldwide used by CloudFront, Route 53, Global Accelerator, Shield and WAF to serve and protect traffic close to users.', use: ['Cache images & videos', 'Fast DNS answers', 'Stop attacks at the edge'], talks: ['CloudFront', 'Route 53', 'Shield', 'Global Accelerator'], ex: 'A video in Virginia is cached at an edge in Sydney for Australian viewers.' },
      { n: 'Local Zones', f: 'AWS Local Zones', e: '🏙️', cat: 'Infrastructure', kid: 'A mini piece of a Region placed inside a big city.', pro: 'Extends a Region into metro areas for single-digit millisecond latency to local users: game servers, live video, media rendering.', use: ['Real-time gaming', 'Live video production', 'Latency-sensitive apps'], talks: ['EC2', 'EBS', 'VPC'], ex: 'A game studio runs match servers in the Los Angeles Local Zone.' },
      { n: 'Outposts', f: 'AWS Outposts', e: '📦', cat: 'Infrastructure', kid: 'AWS ships a rack of its computers into YOUR building.', pro: 'AWS-managed racks/servers installed on-premises that run AWS services with the same APIs. For data that must stay on site or ultra-low latency to factory machines.', use: ['Factories & hospitals', 'Data that can\'t leave the building', 'Hybrid cloud'], talks: ['EC2', 'EBS', 'RDS', 'Region'], ex: 'A car factory runs quality-check software on an Outpost next to the assembly line.' }
    ],
    blocks: [
      {
        t: 'meters', title: 'How far is far? Typical round-trip times', cap: 'Rough ballpark numbers. Light is fast, but the planet is big!', items: [
          { l: 'Inside one AZ', s: 'same building', v: 3, txt: '< 1 ms', c: 'green' },
          { l: 'Between AZs in a Region', s: 'kilometres apart', v: 6, txt: '~1–2 ms', c: 'green' },
          { l: 'You ➜ nearby edge location', s: 'same city', v: 12, txt: '~5–20 ms', c: 'teal' },
          { l: 'Virginia ➜ Ireland', s: 'across the Atlantic', v: 45, txt: '~70–80 ms', c: 'yellow' },
          { l: 'Virginia ➜ Sydney', s: 'other side of the planet', v: 100, txt: '~200 ms', c: 'red' }
        ]
      },
      {
        t: 'tree', title: 'Which Region should I pick?', root: {
          q: 'Does a law or contract say the data must stay in a certain country?', o: [
            ['Yes', 'Pick a Region inside that country or area (for example eu-central-1 for Germany). Laws win over everything else. ⚖️'],
            ['No', {
              q: 'Where are most of your users?', o: [
                ['Mostly one area', 'Pick the Region closest to them: lowest latency = happiest users. Then check the services you need exist there and compare prices.'],
                ['All over the world', 'Pick one main Region near your biggest group, and put CloudFront (edge caching) in front. Go multi-Region later only if needed. 🌍'],
                ['Just me, learning', 'Pick the Region nearest to you and stay there so you can always find your resources. us-east-1 usually gets new features first.']
              ]
            }]
          ]
        }
      },
      { t: 'callout', e: '🧭', c: 'yellow', h: 'Global, regional or zonal?', p: 'A few services are <b>global</b> (IAM, Route 53, CloudFront). Most are <b>regional</b> (S3 buckets, DynamoDB, Lambda). Some live in <b>one AZ</b> (an EC2 instance, an EBS volume, a subnet). Knowing which is which tells you what breaks when an AZ has a bad day.' }
    ],
    best: ['Run anything important in at least <b>2 AZs</b> (3 is better).', 'Choose a Region by <b>latency, laws, services and price</b>.', 'Remember <b>EBS volumes and subnets live in ONE AZ</b>.', 'Use <b>CloudFront</b> to bring content close to far-away users.', 'Copy backups to a <b>second Region</b> for real disasters.', 'Watch <b>cross-AZ and cross-Region</b> data transfer costs.', 'Prices differ between Regions, so <b>compare</b> before choosing.'],
    dec: [
      { q: 'One AZ or several?', s: 'Dev/test or a hobby app: one AZ is fine and cheaper.', c: 'Anything customers depend on: 2–3 AZs behind a load balancer.' },
      { q: 'One Region or several?', s: 'Most apps: one Region, Multi-AZ, backups copied to another Region.', c: 'Global audience or extreme uptime goals: active-active multi-Region (data sync, routing and cost get much harder).' }
    ],
    quiz: [
      { q: 'What is an Availability Zone?', o: ['A country', 'One or more isolated data centers inside a Region', 'A type of database', 'A user group'], a: 1, why: 'AZs are separate buildings with their own power and network, inside one Region.' },
      { q: 'Why spread an app across several AZs?', o: ['The law requires it', 'To keep running if one data center fails', 'To make it slower', 'To get free storage'], a: 1, why: 'If one AZ goes dark, the others keep serving users.' },
      { q: 'Users in Sydney load images slowly from a US-only app. Best quick fix?', o: ['A bigger EC2 instance', 'CloudFront edge caching', 'More IAM users', 'More AZs in Virginia'], a: 1, why: 'CloudFront keeps copies at an edge location near them, so the trip is short.' }
    ]
  });

  CH.push({
    id: 'compute', num: 3, short: 'Compute', title: 'Compute: EC2, Containers & Lambda', emoji: '🖥️', c: 'orange', lvl: 'beg', mins: 12,
    tagline: 'The brains that run your code',
    learn: ['EC2 instances and their families', 'Containers with ECS, EKS and Fargate', 'Serverless functions with Lambda', 'How to choose between them'],
    eli5: {
      p: ['Your code is a recipe. Compute is the kitchen that cooks it. 🍳',
        '<b>EC2</b> is renting a whole kitchen: stove, fridge, everything. You can cook anything, but you clean it too.',
        '<b>Containers</b> are lunchboxes 🍱: your meal is packed with everything it needs, so it tastes the same in any kitchen.',
        '<b>Lambda</b> is a magic chef who appears only when an order arrives, cooks it, and vanishes. No order, no chef, no cost. ✨'],
      k: 'EC2 = whole kitchen · Containers = lunchboxes · Lambda = magic chef on demand',
      sketch: 'kitchen', cap: 'Three ways to cook your code'
    },
    lab: 'Watch EC2 serve visitors, containers ship from a registry, Lambdas pop up per event, and what each costs at 3 a.m.',
    svcs: [
      { n: 'EC2', f: 'Amazon Elastic Compute Cloud', e: '🖥️', cat: 'Compute', kid: 'Rent a computer in the cloud, any size you like.', pro: 'Virtual servers ("instances") with hundreds of types: CPU, memory, GPU, storage optimized. You choose the OS (from an AMI), network, disks; you manage patches and software.', use: ['Web and app servers', 'Legacy or Windows apps', 'GPU workloads, HPC'], talks: ['EBS', 'VPC', 'ALB', 'EC2 Auto Scaling', 'IAM', 'Systems Manager'], ex: 'A company lifts its old Java app from its data center onto EC2 without code changes.' },
      { n: 'Lambda', f: 'AWS Lambda', e: 'λ', cat: 'Serverless', kid: 'Code that wakes up when something happens, then goes back to sleep.', pro: 'Run functions in response to events (API calls, S3 uploads, queue messages, schedules). Scales automatically, billed per request and per millisecond. Up to 15 minutes per run, up to 10 GB memory.', use: ['APIs and webhooks', 'File processing', 'Glue between services', 'Scheduled jobs'], talks: ['API Gateway', 'S3', 'DynamoDB', 'SQS', 'EventBridge', 'Step Functions'], ex: 'When a photo lands in S3, a Lambda makes a thumbnail in 300 ms.' },
      { n: 'ECS', f: 'Amazon Elastic Container Service', e: '🐳', cat: 'Containers', kid: 'A manager that runs lots of lunchbox apps for you.', pro: 'AWS-native container orchestrator. Define tasks and services; ECS places containers, replaces failed ones, rolls out new versions and integrates with ALB and IAM.', use: ['Microservices', 'Web APIs', 'Background workers'], talks: ['Fargate', 'ECR', 'ALB', 'CloudWatch', 'IAM'], ex: 'A food app runs 40 microservices as ECS services on Fargate.' },
      { n: 'EKS', f: 'Amazon Elastic Kubernetes Service', e: '☸️', cat: 'Containers', kid: 'The same lunchbox manager that many companies use everywhere, run by AWS.', pro: 'Managed Kubernetes control plane. Best when you need the Kubernetes ecosystem (Helm, operators) or portability across clouds and on-prem.', use: ['Kubernetes-based platforms', 'Hybrid / multi-cloud', 'Large platform teams'], talks: ['EC2', 'Fargate', 'ECR', 'IAM', 'VPC'], ex: 'A bank\'s platform team offers EKS clusters to 200 developer teams.' },
      { n: 'Fargate', f: 'AWS Fargate', e: '🚀', cat: 'Containers', kid: 'Run your lunchboxes without owning any kitchen at all.', pro: 'Serverless compute engine for ECS and EKS: you specify CPU and memory per task, AWS runs it. No servers to patch or scale.', use: ['Containers without server ops', 'Spiky container workloads', 'Small teams'], talks: ['ECS', 'EKS', 'ECR'], ex: 'A startup runs its API on ECS Fargate with zero EC2 instances to manage.' },
      { n: 'ECR', f: 'Amazon Elastic Container Registry', e: '📦', cat: 'Containers', kid: 'A safe shelf where your lunchbox recipes (images) are kept.', pro: 'Private container image registry with vulnerability scanning, lifecycle rules and cross-Region replication.', use: ['Store Docker images', 'Scan images for CVEs'], talks: ['ECS', 'EKS', 'CodeBuild', 'Lambda'], ex: 'CodeBuild pushes app:v42 to ECR; ECS pulls it to deploy.' },
      { n: 'Elastic Beanstalk', f: 'AWS Elastic Beanstalk', e: '🌱', cat: 'Compute', kid: 'Hand over your code, get a running website.', pro: 'PaaS that creates EC2, load balancer, Auto Scaling and monitoring from your code bundle. You keep access to the underlying resources.', use: ['Classic web apps', 'Teams new to AWS'], talks: ['EC2', 'ALB', 'EC2 Auto Scaling', 'RDS'], ex: 'A university uploads a Python Django app and gets a load-balanced site.' },
      { n: 'Lightsail', f: 'Amazon Lightsail', e: '💡', cat: 'Compute', kid: 'A simple, fixed-price little server for websites.', pro: 'Bundled virtual servers, databases and load balancers with predictable monthly pricing. Perfect for blogs, small sites and learning.', use: ['WordPress blogs', 'Small business sites', 'Dev sandboxes'], talks: ['EC2', 'Route 53', 'S3'], ex: 'A bakery runs its WordPress site on a small Lightsail plan.' },
      { n: 'Batch', f: 'AWS Batch', e: '🧺', cat: 'Compute', kid: 'Give it a big pile of jobs and it works through all of them.', pro: 'Managed job queues and schedulers for batch computing on EC2, Spot or Fargate. Scales compute to the size of the queue.', use: ['Video rendering', 'Scientific simulations', 'Nightly reports'], talks: ['EC2', 'Fargate', 'S3', 'ECR'], ex: 'A genomics lab runs 10,000 analysis jobs overnight on Spot.' },
      { n: 'Graviton', f: 'AWS Graviton processors', e: '🧩', cat: 'Compute', kid: 'AWS\'s own computer chips: fast and thrifty.', pro: 'Arm-based CPUs designed by AWS, available in EC2 (instance types with a "g", like m7g), Lambda, Fargate, RDS and more. Often better price-performance and lower energy use; most Linux software runs unchanged.', use: ['Web servers', 'Containers', 'Databases'], talks: ['EC2', 'Lambda', 'RDS'], ex: 'A team moves its Java service to Graviton instances and its compute bill drops noticeably.' }
    ],
    blocks: [
      {
        t: 'table', title: 'Pick your kitchen', c: 'orange', head: ['', '🖥️ EC2', '🐳 Containers (ECS/EKS + Fargate)', 'λ Lambda'], rows: [
          ['You manage', 'OS, patches, software, scaling', 'Images & scaling (no servers with Fargate)', 'Just your code'],
          ['Starts in', 'Minutes', 'Seconds', 'Milliseconds'],
          ['Max run time', 'Forever', 'Forever', '15 minutes per call'],
          ['You pay', 'Per second while running', 'Per second of vCPU + memory', 'Per request + per ms'],
          ['Best for', 'Legacy apps, full control, steady load', 'Microservices, portable apps', 'Events, spiky traffic, glue code']
        ]
      },
      {
        t: 'cards', title: 'EC2 instance families: the letter means something', cap: 'Read m7g.large as: family m · generation 7 · g = Graviton (AWS\'s own ARM chip) · size large.', items: [
          { e: '🐣', h: 'T: burstable', p: 'Cheap, saves up CPU credits for bursts. Small sites, dev boxes.', c: 'green' },
          { e: '⚖️', h: 'M: general', p: 'Balanced CPU and memory. The safe default.', c: 'blue' },
          { e: '🏎️', h: 'C: compute', p: 'Lots of CPU. Video encoding, game servers, batch.', c: 'orange' },
          { e: '🧠', h: 'R / X: memory', p: 'Huge RAM. Databases, in-memory caches.', c: 'purple' },
          { e: '🎮', h: 'G / P: GPU', p: 'Graphics cards for AI training, rendering, inference.', c: 'pink' },
          { e: '💾', h: 'I / D: storage', p: 'Super-fast local disks for big data and databases.', c: 'teal' }
        ]
      },
      {
        t: 'comic', title: 'Real world: one pizza company, four kinds of compute 🍕', panels: [
          { e: '📱🍕🐳', p: 'The ordering website and API run as containers on ECS Fargate.', s: 'ECS · Fargate' },
          { e: '🛎️📲λ', p: 'Order placed? A Lambda sends the "your pizza is in the oven" text message.', s: 'Lambda · SNS' },
          { e: '🌙📊🧺', p: 'Every night, sales reports crunch on AWS Batch using cheap Spot instances.', s: 'Batch · Spot' },
          { e: '🧓🖥️🪟', p: 'The old Windows accounting app still runs on one EC2 instance. That\'s fine!', s: 'EC2' }
        ]
      },
      {
        t: 'flow', title: 'Launching an EC2 instance, step by step', items: [
          { e: '💿', h: 'Pick an AMI', p: 'The starting image: Amazon Linux, Ubuntu, Windows…', c: 'blue' },
          { e: '📏', h: 'Pick a size', p: 'Instance type, e.g. t3.micro (tiny) or m7g.large.', c: 'orange' },
          { e: '🛣️', h: 'Pick a network', p: 'VPC + subnet (public or private).', c: 'green' },
          { e: '🛡️', h: 'Security group', p: 'Which ports are open, and to whom.', c: 'red' },
          { e: '💽', h: 'Storage', p: 'EBS volume size and type; encrypted.', c: 'purple' },
          { e: '🔑', h: 'Access', p: 'An IAM role for permissions; Session Manager instead of open SSH.', c: 'yellow' },
          { e: '📜', h: 'User data', p: 'A startup script that installs your app on first boot.', c: 'teal' }
        ]
      }
    ],
    best: ['<b>Right-size</b>: start small, measure, then adjust (Compute Optimizer helps).', 'Never run one lonely server for production: use an <b>Auto Scaling group</b> across AZs.', 'Give servers an <b>IAM role</b>, never paste access keys onto them.', 'Use <b>Session Manager</b> instead of opening SSH port 22 to the world.', 'Patch automatically with <b>Systems Manager</b> Patch Manager.', 'Try <b>Graviton</b> (the "g" types) for better price-performance.', 'Keep servers <b>stateless</b>: sessions in a cache, files in S3.', 'Use <b>Spot</b> for fault-tolerant work like batch and CI.', 'For Lambda: small packages, timeouts set, <b>idempotent</b> handlers.'],
    dec: [
      { q: 'Which compute should I start with?', s: 'Lambda or Fargate: no servers to patch, scaling built in.', c: 'EC2 with custom images, or EKS: maximum control, but much more to operate.' },
      { q: 'ECS or EKS?', s: 'ECS: AWS-native and simpler. A great default.', c: 'EKS: when you need Kubernetes tooling, portability or already have K8s skills.' },
      { q: 'Lightsail or EC2?', s: 'Lightsail: fixed monthly price for a blog or small site.', c: 'EC2: every instance type, full VPC networking, Auto Scaling.' }
    ],
    quiz: [
      { q: 'Which service runs code only when an event happens and bills per millisecond?', o: ['EC2', 'Lambda', 'EBS', 'Lightsail'], a: 1, why: 'Lambda wakes up per event; no events means no cost.' },
      { q: 'A job needs 3 hours of nonstop processing. Which is NOT a good fit?', o: ['EC2', 'Fargate', 'Lambda', 'AWS Batch'], a: 2, why: 'A single Lambda invocation can run at most 15 minutes.' },
      { q: 'What is Fargate?', o: ['A database', 'A way to run containers without managing servers', 'A GPU type', 'A firewall'], a: 1, why: 'Fargate runs ECS/EKS containers; you never see or patch the servers.' }
    ]
  });

  CH.push({
    id: 'storage', num: 4, short: 'Storage', title: 'Storage: S3, EBS, EFS & Glacier', emoji: '🪣', c: 'red', lvl: 'beg', mins: 10,
    tagline: 'Where every file, photo and backup lives',
    learn: ['Object vs block vs file storage', 'S3 buckets, keys and storage classes', 'Lifecycle rules that save money', 'Backups that really work'],
    eli5: {
      p: ['<b>S3</b> is a magic backpack that never gets full. You put labeled boxes in it and can grab any box from anywhere. 🎒',
        '<b>EBS</b> is a USB drive plugged into ONE computer. Fast, but only that computer uses it. 💽',
        '<b>EFS</b> is the classroom cupboard: everyone in class can open it at the same time. 🗄️',
        '<b>Glacier</b> is the deep freezer in the basement: super cheap to keep things, but it takes a while to thaw them out. 🧊'],
      k: 'Backpack (S3) · USB drive (EBS) · shared cupboard (EFS) · freezer (Glacier)',
      sketch: 'storage', cap: 'Four places to keep your stuff'
    },
    lab: 'Upload to S3, let old files slide into the freezer, snapshot a disk, share a folder, and host a whole website from a bucket.',
    svcs: [
      { n: 'S3', f: 'Amazon Simple Storage Service', e: '🪣', cat: 'Storage', kid: 'An endless online backpack for any kind of file.', pro: 'Object storage: buckets hold objects addressed by keys. 11 nines of durability, versioning, lifecycle rules, encryption by default, event notifications and static website hosting.', use: ['Images, videos, backups', 'Data lakes', 'Static websites', 'Log archives'], talks: ['CloudFront', 'Lambda', 'Athena', 'IAM', 'KMS', 'S3 Glacier'], ex: 'A photo app stores 2 billion user pictures in S3.' },
      { n: 'S3 Glacier', f: 'Amazon S3 Glacier storage classes', e: '🧊', cat: 'Storage', kid: 'The deep freezer: tiny cost, slow to get things back.', pro: 'Archive classes: Instant Retrieval (ms), Flexible Retrieval (minutes–hours) and Deep Archive (hours) at a fraction of S3 Standard price. Retrieval fees and minimum storage durations apply.', use: ['Long-term archives', 'Compliance records', 'Old media'], talks: ['S3', 'AWS Backup'], ex: 'A hospital keeps 10 years of scans in Glacier Deep Archive.' },
      { n: 'EBS', f: 'Amazon Elastic Block Store', e: '💽', cat: 'Storage', kid: 'A hard drive you plug into one cloud computer.', pro: 'Network block volumes for EC2 in one AZ. Types: gp3 (general SSD), io2 (high IOPS), st1/sc1 (HDD). Snapshots are incremental and can be copied across Regions.', use: ['Boot disks', 'Databases on EC2', 'Apps needing low-latency disk'], talks: ['EC2', 'AWS Backup', 'KMS'], ex: 'A self-managed database runs on an io2 volume with daily snapshots.' },
      { n: 'EFS', f: 'Amazon Elastic File System', e: '📁', cat: 'Storage', kid: 'A shared folder many computers can use at once.', pro: 'Managed NFS file system that grows and shrinks automatically, accessible from many EC2, ECS and Lambda across AZs.', use: ['Shared web content', 'Home directories', 'Container persistent storage'], talks: ['EC2', 'ECS', 'Lambda', 'AWS Backup'], ex: 'Ten WordPress servers share one EFS for uploaded media.' },
      { n: 'FSx', f: 'Amazon FSx', e: '🗂️', cat: 'Storage', kid: 'Shared folders that speak the language of special software.', pro: 'Fully managed file systems: FSx for Windows File Server, Lustre (HPC), NetApp ONTAP and OpenZFS.', use: ['Windows file shares', 'High-performance computing', 'Lift-and-shift NAS'], talks: ['EC2', 'S3', 'Directory Service'], ex: 'An animation studio renders frames from FSx for Lustre.' },
      { n: 'AWS Backup', f: 'AWS Backup', e: '🛟', cat: 'Storage', kid: 'A robot that makes copies of your important stuff on a schedule.', pro: 'Central, policy-based backups for EBS, RDS, DynamoDB, EFS, S3 and more, with cross-account/cross-Region copies and immutable vaults (Vault Lock).', use: ['Daily backups', 'Compliance retention', 'Ransomware protection'], talks: ['EBS', 'RDS', 'DynamoDB', 'EFS', 'S3', 'Organizations'], ex: 'One backup plan protects every resource tagged backup=daily in 40 accounts.' },
      { n: 'DataSync', f: 'AWS DataSync', e: '🚚', cat: 'Storage', kid: 'A moving truck for files, from your office to AWS.', pro: 'Online data transfer service that copies and syncs data between on-premises storage, other clouds and AWS storage services, with encryption and verification.', use: ['Migrations', 'Recurring syncs', 'Archive to S3'], talks: ['S3', 'EFS', 'FSx'], ex: 'A media company moves 500 TB of footage from its NAS to S3.' },
      { n: 'Storage Gateway', f: 'AWS Storage Gateway', e: '🌉', cat: 'Storage', kid: 'A bridge that makes cloud storage look like an office drive.', pro: 'Hybrid storage appliance (VM or hardware) presenting file, volume or tape interfaces on-premises, backed by S3 and Glacier.', use: ['Office file shares backed by S3', 'Replace tape backups'], talks: ['S3', 'S3 Glacier', 'AWS Backup'], ex: 'A law firm replaces tape robots with a Tape Gateway to Glacier.' }
    ],
    blocks: [
      {
        t: 'table', title: 'Block vs file vs object', c: 'red', head: ['', '💽 Block (EBS)', '📁 File (EFS / FSx)', '🪣 Object (S3)'], rows: [
          ['Feels like', 'A hard drive', 'A shared network folder', 'An online backpack of boxes'],
          ['Used by', 'One EC2 instance (same AZ)', 'Many servers across AZs', 'Anything, over HTTPS'],
          ['Size', 'A size you pick (can grow)', 'Grows automatically', 'Unlimited'],
          ['Great for', 'Boot disks, databases', 'Shared files, CMS uploads', 'Media, backups, data lakes, websites']
        ]
      },
      {
        t: 'meters', title: 'S3 storage classes: price to store 1 GB per month', cap: 'Approximate list prices in us-east-1, shown relative to S3 Standard (= 100). Colder classes charge more to read data back.', items: [
          { l: 'S3 Standard', s: 'hot, used often', v: 100, txt: '100', c: 'red' },
          { l: 'Standard-IA', s: 'used monthly', v: 54, txt: '~54', c: 'orange' },
          { l: 'One Zone-IA', s: 'one AZ only', v: 43, txt: '~43', c: 'yellow' },
          { l: 'Glacier Instant', s: 'quarterly, ms access', v: 17, txt: '~17', c: 'teal' },
          { l: 'Glacier Flexible', s: 'minutes–hours', v: 16, txt: '~16', c: 'blue' },
          { l: 'Glacier Deep Archive', s: '12+ hours', v: 4.3, txt: '~4', c: 'purple' }
        ]
      },
      {
        t: 'flow', title: 'Life of a photo with a lifecycle rule', items: [
          { e: '📸', h: 'Day 0', p: 'Uploaded to S3 Standard. Everyone is looking at it!', c: 'red' },
          { e: '📉', h: 'Day 30', p: 'Moves to Standard-IA. Fewer views, cheaper storage.', c: 'orange' },
          { e: '🧊', h: 'Day 90', p: 'Moves to Glacier Flexible Retrieval.', c: 'blue' },
          { e: '🥶', h: 'Day 365', p: 'Moves to Deep Archive. Pennies per month.', c: 'purple' },
          { e: '🗑️', h: 'Year 7', p: 'Expires and is deleted automatically.', c: 'grey' }
        ]
      },
      { t: 'callout', e: '🔐', c: 'green', h: 'Keep buckets private', p: 'New buckets block public access by default and encrypt new objects automatically. Keep it that way. Need a public website? Put CloudFront in front with Origin Access Control instead of opening the bucket.' },
      {
        t: 'cards', title: 'S3 superpowers', cap: 'Switches on every bucket that pros use all the time.', items: [
          { e: '⏪', h: 'Versioning', p: 'Keeps every old version. Deleted or overwritten by mistake? Bring it back.', c: 'blue' },
          { e: '🌍', h: 'Replication', p: 'Copies new objects to another bucket or Region automatically.', c: 'green' },
          { e: '🎟️', h: 'Presigned URLs', p: 'A link that lets someone upload or download one file for a short time.', c: 'yellow' },
          { e: '🔒', h: 'Object Lock', p: 'Write once, read many: nobody can delete it until a date. Great for backups.', c: 'red' },
          { e: '🔔', h: 'Event notifications', p: 'A new upload can trigger Lambda, SQS or EventBridge.', c: 'pink' },
          { e: '🌐', h: 'Static websites', p: 'Host HTML, CSS and JS, ideally behind CloudFront.', c: 'teal' },
          { e: '🔐', h: 'Encryption', p: 'New objects are encrypted by default; use KMS keys for extra control.', c: 'purple' },
          { e: '🚫', h: 'Block Public Access', p: 'On by default for new buckets. Keep it on unless you truly need public files.', c: 'orange' }
        ]
      }
    ],
    best: ['Keep <b>Block Public Access</b> on for every bucket and account.', 'Turn on <b>versioning</b> for important buckets; add Object Lock for records that must never change.', 'Add <b>lifecycle rules</b> so old data gets cheaper automatically.', 'Use <b>gp3</b> volumes instead of gp2: cheaper, tunable speed.', 'Automate backups with <b>AWS Backup</b>, copy to another account and Region.', 'Delete <b>unattached EBS volumes</b> and old snapshots.', 'Let apps upload with <b>pre-signed URLs</b> straight to S3.', 'Actually <b>test a restore</b>: a backup you never restored is a guess.'],
    dec: [
      { q: 'Where should user uploads go?', s: 'S3 with pre-signed URLs: infinite, cheap, durable.', c: 'EFS only if legacy software truly needs a shared file system.' },
      { q: 'How do we back up?', s: 'An AWS Backup plan: daily copies, keep 35 days.', c: 'Cross-account + cross-Region copies in a locked vault (ransomware-proof).' }
    ],
    quiz: [
      { q: 'S3 is what kind of storage?', o: ['Block', 'Object', 'Tape', 'RAM'], a: 1, why: 'S3 stores objects (data + metadata) addressed by keys inside buckets.' },
      { q: 'An EBS volume can normally attach to…', o: ['Any server in the world', 'One EC2 instance in the same AZ', 'Only Lambda', 'Only S3'], a: 1, why: 'EBS lives in one AZ and attaches to an instance there (except special Multi-Attach cases).' },
      { q: 'Cheapest place for files you must keep 10 years but almost never read?', o: ['S3 Standard', 'EBS io2', 'Glacier Deep Archive', 'ElastiCache'], a: 2, why: 'Deep Archive is the lowest-cost class, with hours-long retrieval.' }
    ]
  });

  CH.push({
    id: 'database', num: 5, short: 'Databases', title: 'Databases: RDS, Aurora, DynamoDB & more', emoji: '🗄️', c: 'purple', lvl: 'int', mins: 12,
    tagline: 'Remembering everything, fast and safely',
    learn: ['SQL vs NoSQL in plain words', 'Multi-AZ, read replicas and failover', 'Caching for speed', 'Choosing a purpose-built database'],
    eli5: {
      p: ['A database is your app\'s memory. 🧠',
        'A <b>SQL database</b> (RDS, Aurora) is a super-organized library: every book has a shelf, a number and a card in the catalog. Great for questions like "all orders from Mia last month".',
        '<b>DynamoDB</b> is a giant wall of numbered lockers: give it the locker number (the key) and you get your stuff instantly, even with millions of kids grabbing at once. 🔑',
        'A <b>cache</b> (ElastiCache) is a sticky note on your desk with the answer you need most often. ⚡'],
      k: 'Library (SQL) · lockers (key-value) · sticky notes (cache)',
      sketch: 'db', cap: 'Three ways to remember things'
    },
    lab: 'Write an order with a synchronous standby copy, speed up reads with a cache, crash the primary and watch automatic failover.',
    svcs: [
      { n: 'RDS', f: 'Amazon Relational Database Service', e: '🧾', cat: 'Database', kid: 'A classic, tidy database that AWS takes care of.', pro: 'Managed MySQL, PostgreSQL, MariaDB, Oracle, SQL Server and Db2. Automated backups, patching, Multi-AZ failover, read replicas, encryption.', use: ['Orders, users, inventory', 'Apps needing SQL & transactions'], talks: ['EC2', 'Lambda', 'Secrets Manager', 'KMS', 'CloudWatch', 'VPC'], ex: 'An online shop stores orders in RDS for PostgreSQL with Multi-AZ.' },
      { n: 'Aurora', f: 'Amazon Aurora', e: '🌌', cat: 'Database', kid: 'A turbo-charged SQL database built by AWS.', pro: 'MySQL- and PostgreSQL-compatible engine with storage spread as 6 copies across 3 AZs, up to 15 low-lag readers, fast failover, Global Database and Serverless v2 auto-scaling.', use: ['Busy production SQL apps', 'Global apps (Aurora Global Database)', 'Variable load (Serverless v2)'], talks: ['RDS', 'Lambda', 'ECS', 'Secrets Manager', 'ElastiCache'], ex: 'A ticketing site serves a concert-sale rush with 10 Aurora readers.' },
      { n: 'DynamoDB', f: 'Amazon DynamoDB', e: '🔑', cat: 'Database', kid: 'A huge wall of lockers that answers in a blink.', pro: 'Serverless NoSQL key-value & document database. Single-digit ms at any scale, on-demand or provisioned capacity, streams, TTL, global tables, point-in-time recovery.', use: ['Shopping carts, sessions', 'Gaming leaderboards', 'IoT and high-scale apps'], talks: ['Lambda', 'API Gateway', 'AppSync', 'Kinesis', 'IAM'], ex: 'A game stores 50 million player profiles keyed by playerId.' },
      { n: 'ElastiCache', f: 'Amazon ElastiCache (Valkey, Redis OSS, Memcached)', e: '⚡', cat: 'Database', kid: 'Sticky notes with answers you need again and again.', pro: 'Managed in-memory cache with microsecond reads. Cache query results, sessions, leaderboards, rate limits. Serverless option available.', use: ['Cache DB results', 'Session store', 'Real-time leaderboards'], talks: ['RDS', 'Aurora', 'EC2', 'ECS', 'Lambda'], ex: 'A news site caches the front page for 30 seconds and cuts DB load by 90%.' },
      { n: 'DocumentDB', f: 'Amazon DocumentDB (with MongoDB compatibility)', e: '📄', cat: 'Database', kid: 'Stores whole "documents" like filled-in forms.', pro: 'Managed JSON document database compatible with MongoDB APIs, with Aurora-like storage durability.', use: ['Product catalogs', 'Content management', 'User profiles with varied fields'], talks: ['Lambda', 'ECS', 'VPC'], ex: 'A marketplace keeps each product as a flexible JSON document.' },
      { n: 'Neptune', f: 'Amazon Neptune', e: '🕸️', cat: 'Database', kid: 'Remembers who is connected to whom, like a friendship map.', pro: 'Managed graph database (Gremlin, openCypher, SPARQL) for highly connected data and graph analytics.', use: ['Social networks', 'Fraud rings', 'Knowledge graphs, recommendations'], talks: ['Lambda', 'SageMaker AI', 'Bedrock'], ex: 'A bank finds fraud rings by walking money-transfer connections.' },
      { n: 'MemoryDB', f: 'Amazon MemoryDB', e: '⚡', cat: 'Database', kid: 'A super-fast memory database that never forgets.', pro: 'Valkey- and Redis OSS-compatible in-memory database with a durable Multi-AZ transaction log, so it can be a primary database, not just a cache.', use: ['Leaderboards', 'Session stores', 'Ultra-fast primary DB'], talks: ['ElastiCache', 'EC2', 'Lambda'], ex: 'A game keeps live player state in MemoryDB with microsecond reads.' },
      { n: 'Keyspaces', f: 'Amazon Keyspaces (for Apache Cassandra)', e: '🗝️', cat: 'Database', kid: 'A giant address book that never runs out of pages.', pro: 'Serverless, Cassandra-compatible wide-column database: keep your CQL code and drivers without running clusters.', use: ['Move Cassandra apps', 'Huge time-ordered data'], talks: ['Lambda', 'EC2'], ex: 'A messaging app moves its Cassandra cluster to Keyspaces and stops patching nodes.' },
      { n: 'Timestream', f: 'Amazon Timestream', e: '⏱️', cat: 'Database', kid: 'A diary database for things that happen over time.', pro: 'Purpose-built time-series databases for metrics and sensor readings, today mainly offered as Timestream for InfluxDB (managed open-source InfluxDB), with time functions and fast queries on recent data.', use: ['IoT sensor data', 'App metrics', 'Industrial telemetry'], talks: ['IoT Core', 'Managed Grafana', 'Kinesis'], ex: 'A wind farm stores one reading per turbine per second and charts the last 24 hours.' },
      { n: 'RDS Proxy', f: 'Amazon RDS Proxy', e: '🚪', cat: 'Database', kid: 'A doorman who lets many visitors share a few seats.', pro: 'Managed connection pooler for RDS and Aurora: thousands of short-lived clients (like Lambda) share a small pool of database connections, with faster failovers and IAM authentication.', use: ['Lambda + SQL databases', 'Smoother failovers'], talks: ['RDS', 'Aurora', 'Lambda', 'Secrets Manager'], ex: '10,000 Lambda calls share 100 database connections instead of overwhelming the database.' }
    ],
    blocks: [
      {
        t: 'table', title: 'SQL vs NoSQL', c: 'purple', head: ['', '🧾 SQL (RDS, Aurora)', '🔑 NoSQL (DynamoDB)'], rows: [
          ['Shape', 'Tables with fixed columns and relationships', 'Items with flexible attributes'],
          ['Questions', 'Anything: joins, filters, reports', 'Fast lookups by key (plan them up front)'],
          ['Scaling', 'Bigger box + read replicas', 'Spreads across partitions, practically unlimited'],
          ['Great for', 'Orders, banking, inventory, reporting', 'Carts, sessions, games, IoT, huge scale'],
          ['Watch out', 'Connection limits, write scaling', 'Hot keys, rigid access patterns']
        ]
      },
      {
        t: 'cards', title: 'Purpose-built: one job, one database', cap: 'AWS offers many specialised databases. Use the one that matches the shape of your data.', items: [
          { e: '🧾', h: 'Relational', p: 'Aurora, RDS: orders, accounts, ERP.', c: 'purple' },
          { e: '🔑', h: 'Key-value', p: 'DynamoDB: carts, sessions, huge scale.', c: 'blue' },
          { e: '⚡', h: 'In-memory', p: 'ElastiCache, MemoryDB: caches, leaderboards.', c: 'red' },
          { e: '📄', h: 'Document', p: 'DocumentDB: catalogs, profiles.', c: 'green' },
          { e: '🕸️', h: 'Graph', p: 'Neptune: social, fraud, recommendations.', c: 'pink' },
          { e: '🔎', h: 'Search', p: 'OpenSearch: full-text search, logs.', c: 'teal' },
          { e: '⏱️', h: 'Time series', p: 'Timestream for InfluxDB: sensor readings.', c: 'yellow' },
          { e: '🏭', h: 'Warehouse', p: 'Redshift: analytics over billions of rows.', c: 'orange' }
        ]
      },
      {
        t: 'tree', title: 'Which database should I use?', root: {
          q: 'Do you need joins, complex queries and multi-table transactions?', o: [
            ['Yes', { q: 'Is it business-critical with lots of reads or spiky load?', o: [['Yes', 'Aurora (PostgreSQL or MySQL compatible), Multi-AZ with readers, maybe Serverless v2. 🌌'], ['Not really', 'RDS for PostgreSQL or MySQL, Multi-AZ for production. Simple and proven. 🧾']] }],
            ['No', {
              q: 'What does your data look like?', o: [
                ['Simple items fetched by a key, at big scale', 'DynamoDB. Design around your access patterns. 🔑'],
                ['Flexible JSON documents', 'DocumentDB (or DynamoDB if access is key-based). 📄'],
                ['Lots of relationships', 'Neptune graph database. 🕸️'],
                ['The same answers read again and again', 'Add ElastiCache in front of your main database. ⚡']
              ]
            }]
          ]
        }
      },
      {
        t: 'table', title: 'Multi-AZ vs read replicas', c: 'purple', cap: 'People mix these up all the time. One is for surviving failures, the other for handling more reads.', head: ['', '🛟 Multi-AZ', '📖 Read replica'], rows: [
          ['Main job', 'Survive a failure', 'Serve more reads'],
          ['How it copies', 'Synchronous standby in another AZ', 'Asynchronous copy (can lag a little)'],
          ['Can apps read from it?', 'Classic standby: no. Multi-AZ DB cluster: yes', 'Yes, that is the point'],
          ['If the main DB dies', 'Automatic failover, usually 1–2 minutes', 'Promote it manually (Aurora replicas fail over automatically)'],
          ['Other Region?', 'No, same Region', 'Yes, cross-Region replicas are possible']
        ]
      }
    ],
    best: ['Production databases are always <b>Multi-AZ</b>.', 'Keep databases in <b>private subnets</b>, never publicly accessible.', 'Turn on <b>automated backups</b> + point-in-time recovery and practise restores.', 'Encrypt <b>at rest (KMS) and in transit (TLS)</b>.', 'Store passwords in <b>Secrets Manager</b> with rotation.', 'Use <b>read replicas or a cache</b> before buying a bigger primary.', 'Many Lambdas hitting SQL? Put <b>RDS Proxy</b> in between.', 'DynamoDB: pick <b>high-cardinality keys</b>, start with on-demand, use TTL to auto-expire data.', 'Watch slow queries with <b>CloudWatch Database Insights</b>.'],
    dec: [
      { q: 'Run my own DB on EC2 or use RDS?', s: 'RDS/Aurora: backups, patching and failover done for you.', c: 'EC2 only for an engine, version or OS access RDS doesn\'t offer.' },
      { q: 'Relational or DynamoDB?', s: 'Unsure? Start relational: flexible questions while you learn your app.', c: 'DynamoDB single-table design: blazing fast at huge scale, but plan access patterns first.' },
      { q: 'Provisioned or serverless capacity?', s: 'Aurora Serverless v2 / DynamoDB on-demand: capacity follows load.', c: 'Provisioned + reserved capacity: cheaper for steady, predictable traffic.' }
    ],
    quiz: [
      { q: 'What is the RDS Multi-AZ standby mainly for?', o: ['Serving extra reads', 'Taking over if the primary fails', 'Storing logs', 'Saving money'], a: 1, why: 'The standby is a synchronous copy that gets promoted on failure. Use read replicas for reads.' },
      { q: 'Your DB answers the same "top 10 products" query 5,000 times a minute. Best fix?', o: ['Bigger EBS disk', 'A cache like ElastiCache', 'More IAM roles', 'Glacier'], a: 1, why: 'Cache the result in memory and the database barely notices the traffic.' },
      { q: 'DynamoDB is…', o: ['A relational SQL database', 'A serverless NoSQL key-value database', 'A file system', 'A data warehouse'], a: 1, why: 'Lookups by key, any scale, no servers to manage.' }
    ]
  });

  CH.push({
    id: 'network', num: 6, short: 'Networking', title: 'Networking: VPC, DNS & Delivery', emoji: '🛣️', c: 'green', lvl: 'int', mins: 14,
    tagline: 'Roads, gates and guards for your data',
    learn: ['VPCs, subnets and route tables', 'Internet & NAT gateways', 'Security groups vs NACLs', 'Route 53, CloudFront and private connections'],
    eli5: {
      p: ['A <b>VPC</b> is your own gated neighbourhood inside the giant AWS city. Nobody gets in unless you build a gate. 🏘️',
        '<b>Subnets</b> are streets. Public streets face the main road; private streets are hidden in the back.',
        'The <b>Internet Gateway</b> is the front gate. A <b>NAT gateway</b> is a one-way mail slot: houses in back streets can send letters out and get replies, but strangers can\'t walk in.',
        '<b>Security groups</b> are bouncers at each house door. <b>Route 53</b> is the phone book that turns names into addresses. 📒'],
      k: 'VPC = gated neighbourhood · subnets = streets · gateway = gate · security group = bouncer',
      sketch: 'vpc', cap: 'Your private neighbourhood in the cloud'
    },
    lab: 'Follow a visitor from DNS to database, let a private server fetch updates through NAT, block an attacker and take a private road to S3.',
    svcs: [
      { n: 'VPC', f: 'Amazon Virtual Private Cloud', e: '🏘️', cat: 'Networking', kid: 'Your own private, fenced network inside AWS.', pro: 'Logically isolated network with your IP range (CIDR), subnets per AZ, route tables, internet/NAT gateways, endpoints, flow logs. Every EC2, RDS, ECS task lives in a VPC.', use: ['Isolate apps', 'Public vs private tiers', 'Connect to offices'], talks: ['EC2', 'RDS', 'ALB', 'NAT Gateway', 'Security Groups & NACLs', 'Transit Gateway'], ex: 'A shop uses 10.0.0.0/16 with public, app and data subnets in 3 AZs.' },
      { n: 'Security Groups & NACLs', f: 'Security groups and network ACLs', e: '🛡️', cat: 'Networking', kid: 'Bouncers that decide which traffic may enter.', pro: 'Security groups: stateful allow-rules on each network interface, can reference other groups. NACLs: stateless allow/deny rules on subnet boundaries, evaluated in order.', use: ['Allow only needed ports', 'Tier-to-tier rules', 'Block bad IP ranges'], talks: ['VPC', 'EC2', 'RDS', 'ALB'], ex: 'DB group allows port 5432 only from the app servers\' security group.' },
      { n: 'NAT Gateway', f: 'NAT gateway', e: '📮', cat: 'Networking', kid: 'A one-way mail slot for private servers to reach the internet.', pro: 'Managed network address translation in a public subnet so private resources can make outbound connections. Billed per hour and per GB processed: put one per AZ and use VPC endpoints to cut costs.', use: ['Patch downloads', 'Calling external APIs from private subnets'], talks: ['VPC', 'EC2', 'Lambda'], ex: 'Private ECS tasks call a payment provider through a NAT gateway.' },
      { n: 'Route 53', f: 'Amazon Route 53', e: '📒', cat: 'Networking', kid: 'The internet\'s phone book: turns names into addresses.', pro: 'Highly available DNS + domain registration + health checks. Routing policies: simple, weighted, latency, failover, geolocation, geoproximity, multivalue, IP-based.', use: ['Domains for your apps', 'Failover between Regions', 'Blue/green with weighted records'], talks: ['CloudFront', 'ALB', 'S3', 'Route 53 ARC'], ex: 'shop.example.com uses latency routing to send users to the nearest Region.' },
      { n: 'CloudFront', f: 'Amazon CloudFront', e: '🛰️', cat: 'Networking', kid: 'Keeps copies of your website near everyone on Earth.', pro: 'Global CDN with 600+ edge locations. Caches static and dynamic content, terminates TLS, integrates WAF and Shield, runs edge functions. Origins: S3, ALB, any HTTP server.', use: ['Fast global websites', 'Video streaming', 'Protecting origins'], talks: ['S3', 'ALB', 'WAF', 'Shield', 'Route 53', 'ACM'], ex: 'A streaming service serves video segments from the nearest edge.' },
      { n: 'PrivateLink', f: 'AWS PrivateLink & VPC endpoints', e: '🔌', cat: 'Networking', kid: 'A secret tunnel to a service, no internet needed.', pro: 'Interface endpoints give private IPs for AWS services or partner services in your VPC; gateway endpoints (S3, DynamoDB) add free routes. Traffic stays on the AWS network.', use: ['Private access to S3, DynamoDB, KMS…', 'Expose your SaaS privately to customers'], talks: ['VPC', 'S3', 'DynamoDB', 'Secrets Manager'], ex: 'Private Lambdas read secrets through an interface endpoint, with no NAT.' },
      { n: 'Transit Gateway', f: 'AWS Transit Gateway', e: '🚉', cat: 'Networking', kid: 'A central train station connecting many neighbourhoods.', pro: 'Regional hub that connects thousands of VPCs and on-prem networks with route tables, instead of a messy mesh of peerings.', use: ['Multi-account networks', 'Shared services', 'Central egress/inspection'], talks: ['VPC', 'Direct Connect', 'Site-to-Site VPN'], ex: 'A company with 300 VPCs connects them all through one Transit Gateway.' },
      { n: 'Direct Connect', f: 'AWS Direct Connect', e: '🧵', cat: 'Networking', kid: 'A private cable from your office straight into AWS.', pro: 'Dedicated network connection from your data center to AWS (1–100 Gbps): consistent latency, lower transfer cost, no public internet.', use: ['Hybrid cloud', 'Big data transfers', 'Consistent latency'], talks: ['Transit Gateway', 'VPC', 'Site-to-Site VPN'], ex: 'A stock exchange links its data center to AWS with redundant 10 Gbps lines.' },
      { n: 'Site-to-Site VPN', f: 'AWS Site-to-Site VPN', e: '🔒', cat: 'Networking', kid: 'A secret encrypted tunnel through the public internet.', pro: 'IPsec tunnels between your network and a VPC or Transit Gateway. Quick to set up; often a backup for Direct Connect.', use: ['Connect an office quickly', 'Backup link'], talks: ['VPC', 'Transit Gateway', 'Direct Connect'], ex: 'A retail store\'s router connects to AWS over two VPN tunnels.' },
      { n: 'Global Accelerator', f: 'AWS Global Accelerator', e: '🏎️', cat: 'Networking', kid: 'An express lane across AWS\'s private highway.', pro: 'Two static anycast IPs that route users onto the AWS global network at the nearest edge, then to healthy endpoints in one or more Regions. Fast failover, great for TCP/UDP.', use: ['Gaming, VoIP', 'Multi-Region failover', 'Static IP needs'], talks: ['NLB', 'ALB', 'EC2', 'Edge locations'], ex: 'A multiplayer game gives players two fixed IPs that always reach the closest healthy Region.' },
      { n: 'VPC Peering', f: 'VPC peering connection', e: '🤝', cat: 'Networking', kid: 'A private bridge between two neighbourhoods.', pro: 'Private one-to-one link between two VPCs (same or different accounts and Regions). Not transitive, and the IP ranges must not overlap.', use: ['Connect a few VPCs', 'Reach shared tools'], talks: ['VPC', 'Transit Gateway'], ex: 'The app VPC peers with a shared-tools VPC to reach the build servers.' },
      { n: 'VPC Lattice', f: 'Amazon VPC Lattice', e: '🕸️', cat: 'Networking', kid: 'A switchboard so services in different neighbourhoods can call each other by name.', pro: 'Application-layer service networking: connect, secure (IAM auth policies) and monitor service-to-service traffic across VPCs and accounts without managing peering or load balancers.', use: ['Microservices across accounts', 'Zero-trust service calls'], talks: ['VPC', 'ECS', 'EKS', 'Lambda'], ex: 'The orders service in one account calls the payments service in another using just a name and an IAM policy.' },
      { n: 'Elastic IP', f: 'Elastic IP address', e: '📍', cat: 'Networking', kid: 'A phone number you keep even when you change phones.', pro: 'A static public IPv4 address you own in a Region and can move between instances. Every public IPv4 address is billed by the hour, so use them sparingly (or IPv6).', use: ['Fixed IP for partner allow-lists', 'Quick manual failover'], talks: ['EC2', 'NAT Gateway'], ex: 'A partner only accepts traffic from one IP, so the NAT gateway uses an Elastic IP.' },
      { n: 'VPC Flow Logs', f: 'VPC Flow Logs', e: '🧾', cat: 'Networking', kid: 'A list of every car that drove in or out.', pro: 'Records who talked to whom (IPs, ports, accepted or rejected) for a VPC, subnet or network interface, sent to CloudWatch Logs or S3.', use: ['Debug blocked traffic', 'Security investigations'], talks: ['VPC', 'CloudWatch', 'S3', 'Athena'], ex: 'Flow logs show REJECT on port 5432: the database security group is missing a rule.' }
    ],
    blocks: [
      {
        t: 'table', title: 'Security group vs network ACL', c: 'green', head: ['', '🛡️ Security group', '🚧 Network ACL'], rows: [
          ['Guards', 'Each instance / network interface', 'A whole subnet'],
          ['Rules', 'Allow only', 'Allow and deny'],
          ['Memory', 'Stateful: replies are automatically allowed', 'Stateless: allow both directions yourself'],
          ['Order', 'All rules checked together', 'Numbered, first match wins'],
          ['Use it for', 'Your main, everyday firewall', 'Coarse extra layer, block bad IP ranges']
        ]
      },
      {
        t: 'table', title: 'Route tables, decoded', c: 'teal', head: ['Subnet', 'Destination', 'Target', 'Means'], rows: [
          ['Public', '10.0.0.0/16', 'local', 'Stay inside the VPC'],
          ['Public', '0.0.0.0/0', 'igw-…', 'Everything else ➜ internet gateway'],
          ['Private', '10.0.0.0/16', 'local', 'Stay inside the VPC'],
          ['Private', '0.0.0.0/0', 'nat-…', 'Outbound only, through the NAT gateway'],
          ['Private', 'S3 prefix list', 'vpce-…', 'S3 traffic takes the private endpoint']
        ]
      },
      { t: 'callout', e: '🧮', c: 'yellow', h: 'CIDR math, kid version', p: '<b>10.0.0.0/16</b> = 65,536 addresses. <b>/24</b> = 256 addresses. The <b>smaller</b> the number after the slash, the <b>bigger</b> the network. AWS keeps 5 addresses in every subnet for itself. Plan ranges that don\'t overlap with other VPCs or your office.' },
      {
        t: 'cards', title: 'Connecting networks together', items: [
          { e: '🤝', h: 'VPC peering', p: 'Connect two VPCs 1-to-1. Simple, but not transitive.', c: 'green' },
          { e: '🚉', h: 'Transit Gateway', p: 'One hub for many VPCs and offices.', c: 'blue' },
          { e: '🔌', h: 'PrivateLink', p: 'Share one service privately, no full network merge.', c: 'purple' },
          { e: '🔒', h: 'Site-to-Site VPN', p: 'Encrypted tunnel over the internet. Fast to set up.', c: 'orange' },
          { e: '🧵', h: 'Direct Connect', p: 'Dedicated private line. Steady speed.', c: 'pink' }
        ]
      },
      {
        t: 'table', title: 'IP addresses & CIDR, decoded', c: 'green', cap: 'The number after the slash says how many bits are fixed. Smaller number = bigger network. AWS keeps 5 addresses in every subnet for itself.', head: ['CIDR', 'Addresses', 'Think of it as', 'Typical use'], rows: [
          ['10.0.0.0/16', '65,536', 'A whole town', 'One VPC (the biggest AWS allows)'],
          ['10.0.1.0/24', '256 (251 usable)', 'One street', 'One subnet'],
          ['10.0.1.0/28', '16 (11 usable)', 'A short lane', 'The smallest subnet AWS allows'],
          ['0.0.0.0/0', 'Every IPv4 address', 'The whole world', 'Route to the internet, or "anyone" in a rule']
        ]
      }
    ],
    best: ['Plan <b>non-overlapping CIDRs</b> for every VPC and office.', 'Only <b>load balancers and NAT</b> live in public subnets; apps and databases go private.', 'Use <b>one NAT gateway per AZ</b> for resilience.', 'Write security group rules that <b>reference other security groups</b>, not big IP ranges.', '<b>Never</b> open SSH/RDP (22/3389) to 0.0.0.0/0. Use Session Manager.', 'Add <b>gateway endpoints</b> for S3 and DynamoDB (free) to skip NAT costs.', 'Turn on <b>VPC Flow Logs</b> for troubleshooting and security.', 'Put <b>CloudFront + WAF</b> in front of public apps.', 'Use <b>Route 53 health checks</b> with failover records for critical endpoints.'],
    dec: [
      { q: 'How many VPCs?', s: 'One VPC per environment, each in its own AWS account.', c: 'Hundreds of VPCs connected through Transit Gateway, managed by a network team.' },
      { q: 'How do private servers reach the internet?', s: 'One NAT gateway per AZ.', c: 'A central egress VPC with inspection (Network Firewall or Gateway Load Balancer).' },
      { q: 'How do users reach the app?', s: 'Route 53 ➜ ALB in one Region.', c: 'Route 53 latency routing or Global Accelerator ➜ several Regions, CloudFront everywhere.' }
    ],
    quiz: [
      { q: 'Which is stateful and remembers return traffic?', o: ['Network ACL', 'Security group', 'Route table', 'Internet gateway'], a: 1, why: 'Security groups track connections; NACLs check each packet both ways.' },
      { q: 'What lets a server in a private subnet download updates without being reachable from outside?', o: ['Internet gateway only', 'NAT gateway', 'Route 53', 'CloudFront'], a: 1, why: 'NAT allows outbound connections and their replies, but no inbound ones.' },
      { q: 'What does Route 53 mainly do?', o: ['Store files', 'DNS: turn names into IP addresses', 'Run containers', 'Encrypt data'], a: 1, why: 'It\'s AWS\'s DNS service, plus health checks and smart routing.' }
    ]
  });
})();
