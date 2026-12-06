/* Chapter content 7–12 */
(function () {
  const CH = window.CHAPTERS;

  CH.push({
    id: 'scaling', num: 7, short: 'Scaling', title: 'Load Balancing & Auto Scaling', emoji: '⚖️', c: 'yellow', lvl: 'int', mins: 10,
    tagline: 'More servers when busy, fewer when quiet',
    learn: ['What a load balancer does', 'ALB vs NLB vs GWLB', 'Auto Scaling groups and policies', 'Health checks and self-healing'],
    eli5: {
      p: ['Imagine a supermarket on Saturday morning. 🛒 One checkout lane and a huge queue = angry shoppers.',
        'A smart manager (the <b>load balancer</b>) points each shopper to the shortest lane.',
        'When queues get long, the store opens more lanes; when it\'s quiet, it closes some. That\'s <b>Auto Scaling</b>. If a cashier gets sick, someone else takes the lane right away (<b>health checks</b>).'],
      k: 'Load balancer = the manager pointing to free lanes · Auto Scaling = opening & closing lanes',
      sketch: 'checkout', cap: 'Open more lanes when the queue grows'
    },
    lab: 'Drag the traffic slider! Watch servers turn yellow and red, CloudWatch trigger scale-out, and a crashed server get replaced.',
    svcs: [
      { n: 'ALB', f: 'Application Load Balancer', e: '⚖️', cat: 'Networking', kid: 'A smart traffic cop for websites.', pro: 'Layer 7 (HTTP/HTTPS, gRPC, WebSockets). Routes by path, host, header or query to target groups of EC2, containers, IPs or Lambda. TLS termination, authentication, WAF integration.', use: ['Websites and APIs', 'Microservices behind one URL', 'Blue/green deployments'], talks: ['EC2 Auto Scaling', 'ECS', 'Lambda', 'WAF', 'ACM', 'Route 53'], ex: '/api goes to the API service, /images to the image service, all on one domain.' },
      { n: 'NLB', f: 'Network Load Balancer', e: '🏎️', cat: 'Networking', kid: 'A super-fast traffic cop that doesn\'t read the letters, just delivers them.', pro: 'Layer 4 (TCP, UDP, TLS). Millions of requests per second, ultra-low latency, static IP per AZ, preserves client IP. Can front PrivateLink services.', use: ['Game servers, IoT', 'Non-HTTP protocols', 'Static IPs for allow-lists'], talks: ['EC2', 'ECS', 'PrivateLink', 'Global Accelerator'], ex: 'A multiplayer game routes UDP traffic through an NLB.' },
      { n: 'GWLB', f: 'Gateway Load Balancer', e: '🚧', cat: 'Networking', kid: 'Sends all traffic through security guards before it continues.', pro: 'Layer 3 load balancer that transparently inserts fleets of third-party firewalls or inspection appliances into the traffic path.', use: ['Central firewalls', 'Intrusion detection appliances'], talks: ['VPC', 'Transit Gateway'], ex: 'All internet traffic passes a fleet of firewall appliances behind a GWLB.' },
      { n: 'EC2 Auto Scaling', f: 'Amazon EC2 Auto Scaling', e: '📈', cat: 'Compute', kid: 'Adds computers when busy, removes them when quiet, fixes broken ones.', pro: 'Auto Scaling groups keep a min/desired/max number of instances from a launch template across AZs. Policies: target tracking, step, scheduled, predictive. Replaces unhealthy instances; supports mixed On-Demand + Spot.', use: ['Web fleets', 'Self-healing servers', 'Cost-efficient Spot fleets'], talks: ['EC2', 'ALB', 'CloudWatch', 'Launch templates'], ex: 'A news site runs 4 servers at night and 40 during breaking news.' },
      { n: 'Application Auto Scaling', f: 'Application Auto Scaling', e: '🎚️', cat: 'Compute', kid: 'The same "grow and shrink" trick for things other than servers.', pro: 'Scales ECS services, DynamoDB provisioned capacity, Aurora replicas, Lambda provisioned concurrency, SageMaker endpoints and more using the same policy types.', use: ['ECS task counts', 'Aurora read replicas', 'DynamoDB capacity'], talks: ['ECS', 'DynamoDB', 'Aurora', 'CloudWatch'], ex: 'An ECS service scales from 3 to 30 tasks based on requests per target.' }
    ],
    blocks: [
      {
        t: 'table', title: 'Which load balancer?', c: 'yellow', head: ['', '⚖️ ALB', '🏎️ NLB', '🚧 GWLB'], rows: [
          ['Layer', '7: understands HTTP', '4: TCP / UDP / TLS', '3: IP packets'],
          ['Smart routing', 'Path, host, headers, query', 'By port', 'Through appliances'],
          ['Superpower', 'Microservices behind one URL', 'Extreme speed, static IPs', 'Transparent firewalls'],
          ['Typical use', 'Websites, REST/gRPC APIs', 'Games, IoT, financial feeds', 'Security inspection']
        ]
      },
      {
        t: 'cards', title: 'Four ways to decide when to scale', items: [
          { e: '🌡️', h: 'Target tracking', p: '"Keep average CPU near 50%." Like a thermostat. Start here.', c: 'green' },
          { e: '🪜', h: 'Step scaling', p: '"+2 servers above 70%, +5 above 90%."', c: 'yellow' },
          { e: '⏰', h: 'Scheduled', p: '"Weekdays 8 a.m. set minimum to 10."', c: 'blue' },
          { e: '🔮', h: 'Predictive', p: 'Learns daily patterns and adds capacity before the rush.', c: 'purple' }
        ]
      },
      {
        t: 'flow', title: 'Life of an instance in an Auto Scaling group', items: [
          { e: '📄', h: 'Launch template', p: 'AMI, instance type, security group, user data.', c: 'blue' },
          { e: '⏳', h: 'Pending', p: 'Boots, runs startup script, warms up.', c: 'yellow' },
          { e: '✅', h: 'InService', p: 'Registered with the load balancer, gets traffic.', c: 'green' },
          { e: '🩺', h: 'Health check fails', p: 'Marked unhealthy, traffic stops.', c: 'red' },
          { e: '♻️', h: 'Replaced', p: 'Terminated; a fresh instance launches.', c: 'teal' }
        ]
      },
      { t: 'callout', e: '🐄', c: 'pink', h: 'Cattle, not pets', p: 'A pet server has a name and you nurse it when sick. Cattle servers are identical and replaceable. Keep sessions in ElastiCache or DynamoDB and files in S3, so any server can disappear and nobody notices.' }
    ],
    best: ['Keep <b>min capacity ≥ 2</b>, spread across AZs.', 'Use the <b>load balancer health check</b> for the Auto Scaling group, not just EC2 status.', 'Start with <b>target tracking</b>; add scheduled scaling for known peaks.', 'Scale on the right metric: <b>requests per target</b> or <b>queue depth</b> beat CPU for many apps.', 'Set <b>instance warm-up</b> so new servers aren\'t judged too early.', 'Use <b>connection draining</b> (deregistration delay) for graceful shutdowns.', 'Mix <b>On-Demand + Spot</b> with several instance types.', 'Bake fast-booting images (golden AMIs) so scale-out is quick.', '<b>Load test</b> before big events, not during.'],
    dec: [
      { q: 'Scale up or scale out?', s: 'Scale up (bigger instance): easy, but has a ceiling and is still one point of failure.', c: 'Scale out (more instances): needs stateless design, but nearly limitless and resilient.' },
      { q: 'Which metric triggers scaling?', s: 'Average CPU with target tracking.', c: 'Business metrics: requests per target, SQS backlog per worker, custom latency metrics.' }
    ],
    quiz: [
      { q: 'Which load balancer routes /api and /images to different services?', o: ['NLB', 'ALB', 'GWLB', 'Route table'], a: 1, why: 'ALB works at layer 7 and understands paths and hosts.' },
      { q: 'A server in an Auto Scaling group fails its health check. What happens?', o: ['Nothing', 'It is replaced automatically', 'The whole group stops', 'You get billed twice'], a: 1, why: 'The group terminates unhealthy instances and launches replacements.' },
      { q: '"Keep average CPU at 50%" is which policy?', o: ['Scheduled', 'Target tracking', 'Manual', 'Predictive'], a: 1, why: 'Target tracking adds/removes capacity to hold a metric near a target.' }
    ]
  });

  CH.push({
    id: 'security', num: 8, short: 'Security', title: 'Security & Identity', emoji: '🏰', c: 'red', lvl: 'int', mins: 15,
    tagline: 'Keys, guards and locks for everything',
    learn: ['The shared responsibility model', 'IAM users, roles and policies', 'Encryption with KMS', 'WAF, Shield, GuardDuty and friends'],
    eli5: {
      p: ['Think of a hotel. 🏨 AWS builds the hotel: walls, locks, guards at the entrance, cameras in the hallway.',
        'But YOU decide who gets a keycard to your room, and you must remember to close your door. That\'s the <b>shared responsibility model</b>.',
        '<b>IAM</b> makes the keycards: each card opens only the doors it should. A <b>role</b> is a visitor badge that expires after a while. <b>KMS</b> is the master locksmith who locks your diary so only you can read it. 🔐'],
      k: 'AWS secures the hotel · you secure your room · IAM hands out keycards',
      sketch: 'castle', cap: 'Many layers, like an onion'
    },
    lab: 'Send a normal request through every layer, then throw a DDoS flood, a sneaky SQL injection and a forbidden delete at the castle.',
    svcs: [
      { n: 'IAM', f: 'AWS Identity and Access Management', e: '🪪', cat: 'Security', kid: 'Makes keycards that open only the right doors.', pro: 'Users, groups, roles and JSON policies that allow/deny actions on resources. Default is deny; explicit deny always wins. Roles give temporary credentials via STS.', use: ['Least-privilege permissions', 'Roles for EC2, Lambda, ECS', 'Cross-account access'], talks: ['IAM Identity Center', 'Organizations', 'KMS', 'S3', 'STS'], ex: 'A Lambda\'s role may only read one DynamoDB table, nothing else.' },
      { n: 'IAM Identity Center', f: 'AWS IAM Identity Center', e: '🏢', cat: 'Security', kid: 'One login for all your AWS accounts and apps.', pro: 'Workforce single sign-on across accounts in your Organization, with permission sets, MFA and integration with identity providers like Okta or Microsoft Entra ID.', use: ['Human access to many accounts', 'Short-lived credentials for CLI'], talks: ['IAM', 'Organizations', 'Control Tower'], ex: 'Developers sign in once and pick "Dev account · ReadWrite" or "Prod · ReadOnly".' },
      { n: 'Organizations', f: 'AWS Organizations', e: '🌳', cat: 'Security', kid: 'A family tree of AWS accounts with house rules.', pro: 'Groups accounts into organizational units, consolidates billing, and applies Service Control Policies (SCPs) as guardrails nobody inside an account can bypass.', use: ['Multi-account setup', 'Guardrails (e.g. deny leaving Regions)', 'One bill'], talks: ['Control Tower', 'IAM Identity Center', 'AWS Backup', 'Security Hub'], ex: 'An SCP blocks anyone from turning off CloudTrail in any account.' },
      { n: 'KMS', f: 'AWS Key Management Service', e: '🔑', cat: 'Security', kid: 'A master locksmith that keeps the keys for your secret boxes.', pro: 'Create and control encryption keys used by S3, EBS, RDS, DynamoDB and more. Keys never leave the hardware security modules unencrypted; every use is logged in CloudTrail.', use: ['Encrypt data at rest', 'Control who can decrypt', 'Envelope encryption'], talks: ['S3', 'EBS', 'RDS', 'Secrets Manager', 'CloudTrail'], ex: 'Only the payments role may use the key that decrypts card data.' },
      { n: 'Secrets Manager', f: 'AWS Secrets Manager', e: '🤫', cat: 'Security', kid: 'A safe for passwords that can change them automatically.', pro: 'Stores database passwords, API keys and tokens encrypted with KMS; apps fetch them at runtime via IAM; supports automatic rotation.', use: ['DB credentials', 'Third-party API keys', 'Rotation'], talks: ['RDS', 'Lambda', 'ECS', 'KMS'], ex: 'The app reads its DB password at startup; it rotates every 30 days.' },
      { n: 'ACM', f: 'AWS Certificate Manager', e: '📜', cat: 'Security', kid: 'Gives your website the little padlock 🔒 for free.', pro: 'Provisions and auto-renews public TLS certificates for ALB, CloudFront and API Gateway at no extra cost; private CA available too.', use: ['HTTPS everywhere', 'Auto-renewal'], talks: ['ALB', 'CloudFront', 'API Gateway'], ex: 'shop.example.com gets a free certificate that renews itself.' },
      { n: 'WAF', f: 'AWS WAF', e: '🧱', cat: 'Security', kid: 'A guard who checks every visitor for tricks.', pro: 'Web application firewall on CloudFront, ALB, API Gateway, AppSync. Managed rule groups for SQL injection, XSS, bad bots; rate-based rules; geo blocking.', use: ['Block common web attacks', 'Rate-limit abusers', 'Bot control'], talks: ['CloudFront', 'ALB', 'API Gateway', 'Shield'], ex: 'Login is rate-limited to 100 tries per 5 minutes per IP.' },
      { n: 'Shield', f: 'AWS Shield', e: '🛡️', cat: 'Security', kid: 'A force field against floods of fake visitors.', pro: 'DDoS protection. Standard is automatic and free for everyone; Advanced adds enhanced detection, 24/7 response team and cost protection.', use: ['Absorb network floods', 'Protect critical public apps'], talks: ['CloudFront', 'Route 53', 'Global Accelerator', 'WAF'], ex: 'A gaming launch is hit by a big flood; Shield absorbs it at the edge.' },
      { n: 'GuardDuty', f: 'Amazon GuardDuty', e: '🐶', cat: 'Security', kid: 'A watchdog that barks when something looks fishy.', pro: 'Threat detection using machine learning on CloudTrail, VPC Flow Logs, DNS logs, EKS, S3 and runtime signals. Finds crypto-mining, stolen credentials, unusual API calls.', use: ['Continuous threat detection', 'Org-wide security monitoring'], talks: ['Security Hub', 'EventBridge', 'CloudTrail'], ex: 'GuardDuty alerts: "an access key is being used from an unusual country".' },
      { n: 'Inspector', f: 'Amazon Inspector', e: '🔬', cat: 'Security', kid: 'Checks your software for known holes.', pro: 'Automated vulnerability scanning for EC2, container images in ECR and Lambda functions, with risk scores.', use: ['Find unpatched software', 'Scan images in CI'], talks: ['EC2', 'ECR', 'Lambda', 'Security Hub'], ex: 'A new image with a critical CVE is flagged before deployment.' },
      { n: 'Macie', f: 'Amazon Macie', e: '🕵️', cat: 'Security', kid: 'Finds secret or personal info hiding in your files.', pro: 'Discovers sensitive data (PII, credentials, financial data) in S3 using ML and pattern matching.', use: ['Find PII in buckets', 'Compliance checks'], talks: ['S3', 'Security Hub'], ex: 'Macie finds a CSV of customer emails in a forgotten bucket.' },
      { n: 'Security Hub', f: 'AWS Security Hub', e: '🎛️', cat: 'Security', kid: 'One big board showing every security alarm.', pro: 'Aggregates findings from GuardDuty, Inspector, Macie and partners; runs best-practice checks (CIS, AWS Foundational) across accounts.', use: ['Security posture score', 'Central findings'], talks: ['GuardDuty', 'Inspector', 'Macie', 'Config', 'Organizations'], ex: 'The security team reviews one dashboard for 80 accounts.' },
      { n: 'STS', f: 'AWS Security Token Service', e: '🎫', cat: 'Security', kid: 'Hands out visitor badges that expire.', pro: 'Issues temporary credentials when someone assumes an IAM role (AssumeRole, web identity, SAML). They expire automatically, so there are no long-lived keys to leak.', use: ['Assume roles across accounts', 'Federated sign-in', 'Short-lived app credentials'], talks: ['IAM', 'IAM Identity Center', 'Cognito'], ex: 'A CI pipeline assumes a deploy role and gets keys that expire in one hour.' },
      { n: 'Access Analyzer', f: 'IAM Access Analyzer', e: '🔬', cat: 'Security', kid: 'Finds doors you accidentally left open to strangers.', pro: 'Finds resources shared outside your account or organization, flags unused access, validates policies and can generate least-privilege policies from CloudTrail activity.', use: ['Find public buckets', 'Remove unused permissions', 'Policy checks in CI'], talks: ['IAM', 'S3', 'KMS', 'CloudTrail'], ex: 'It flags a bucket policy that lets another company\'s account read your data.' },
      { n: 'Detective', f: 'Amazon Detective', e: '🕵️', cat: 'Security', kid: 'Connects the clues after an alarm goes off.', pro: 'Builds a behavior graph from CloudTrail, VPC Flow Logs and GuardDuty findings so you can see who did what, from where, over time.', use: ['Investigate GuardDuty findings', 'Root-cause analysis'], talks: ['GuardDuty', 'CloudTrail', 'Security Hub'], ex: 'An analyst sees the leaked key was used from a new country 10 minutes before the alert.' },
      { n: 'Network Firewall', f: 'AWS Network Firewall', e: '🧱', cat: 'Security', kid: 'A border checkpoint for all traffic in and out of your network.', pro: 'Managed, stateful network firewall and intrusion prevention for VPCs: domain allow/deny lists, Suricata-compatible rules and central inspection with Transit Gateway.', use: ['Block bad domains', 'Inspect outbound traffic', 'Compliance'], talks: ['VPC', 'Transit Gateway', 'Firewall Manager'], ex: 'Servers may only reach approved update sites; everything else is dropped.' },
      { n: 'Firewall Manager', f: 'AWS Firewall Manager', e: '🎛️', cat: 'Security', kid: 'One remote control for every firewall in every account.', pro: 'Centrally applies WAF rules, Shield Advanced, security groups and Network Firewall policies across all accounts in AWS Organizations; new accounts get them automatically.', use: ['Org-wide WAF rules', 'Audit security groups'], talks: ['WAF', 'Shield', 'Organizations', 'Network Firewall'], ex: 'Every new account\'s public load balancers get the company WAF rules automatically.' },
      { n: 'CloudHSM', f: 'AWS CloudHSM', e: '🔐', cat: 'Security', kid: 'Your very own unbreakable key safe.', pro: 'Dedicated, single-tenant hardware security modules (FIPS 140 validated) where only you control the keys, for strict compliance or custom cryptography.', use: ['Strict compliance', 'Custom key store for KMS', 'Payment and PKI keys'], talks: ['KMS', 'VPC'], ex: 'A bank keeps its signing keys in HSMs that only the bank can use.' },
      { n: 'Artifact', f: 'AWS Artifact', e: '📜', cat: 'Security', kid: 'The folder of report cards that prove AWS is safe.', pro: 'Self-service portal for AWS compliance reports (SOC, ISO, PCI and more) and agreements, ready to hand to your auditors.', use: ['Audits', 'Vendor security reviews'], talks: ['Organizations'], ex: 'An auditor asks for proof the data centers are certified; you download the SOC 2 report.' },
      { n: 'Directory Service', f: 'AWS Directory Service', e: '📇', cat: 'Security', kid: 'A company phone book that also checks passwords.', pro: 'Managed Microsoft Active Directory (or a connector to yours) for Windows workloads, domain join, group policies and sign-in with IAM Identity Center.', use: ['Windows servers', 'WorkSpaces logins', 'Connect on-premises AD'], talks: ['IAM Identity Center', 'EC2', 'WorkSpaces', 'FSx'], ex: 'Windows servers on EC2 join the managed domain so staff log in with their usual accounts.' },
      { n: 'Verified Permissions', f: 'Amazon Verified Permissions', e: '✅', cat: 'Security', kid: 'A rule book your app can ask: "Is this person allowed?"', pro: 'Fine-grained authorization for your own applications using the Cedar policy language: central, testable "who can do what" rules instead of if-statements in code.', use: ['Per-document sharing', 'Multi-tenant SaaS permissions'], talks: ['Cognito', 'API Gateway', 'Lambda'], ex: 'A docs app asks "can Sam edit file 42?" and gets allow or deny from Cedar policies.' }
    ],
    blocks: [
      {
        t: 'split', title: 'Shared responsibility model', a: { h: 'AWS: security OF the cloud', e: '🏗️', c: 'blue', items: ['Data center buildings, guards, cameras', 'Hardware, disks, network cables', 'Hypervisor that separates customers', 'Managed service internals (e.g. the S3 or Lambda platform)', 'Global network'] },
        b: { h: 'You: security IN the cloud', e: '🙋', c: 'pink', items: ['Who can access what (IAM)', 'Your data and its encryption', 'Patching your EC2 operating systems', 'Security groups and network setup', 'Your application code and secrets'] },
        cap: 'The more managed the service (Lambda, S3), the more AWS handles. With EC2, you patch the operating system.'
      },
      {
        t: 'flow', title: 'How IAM decides: allow or deny?', items: [
          { e: '📨', h: 'Request', p: '"Alice wants s3:DeleteObject on bucket X."', c: 'blue' },
          { e: '⛔', h: 'Explicit deny?', p: 'Any policy or SCP says Deny ➜ DENIED. Deny always wins.', c: 'red' },
          { e: '✅', h: 'Explicit allow?', p: 'An identity or resource policy allows it ➜ ALLOWED.', c: 'green' },
          { e: '🚫', h: 'Nothing matched', p: 'Implicit deny ➜ DENIED. Default is "no".', c: 'grey' }
        ]
      },
      {
        t: 'code', title: 'A least-privilege IAM policy', cap: 'This role can only read objects under one folder of one bucket. Nothing else.', code: '{\n  "Version": "2012-10-17",\n  "Statement": [{\n    "Effect": "Allow",\n    "Action": ["s3:GetObject"],\n    "Resource": "arn:aws:s3:::shop-photos/public/*"\n  }]\n}'
      },
      {
        t: 'cards', title: 'Who\'s who in AWS identity', items: [
          { e: '👑', h: 'Root user', p: 'All-powerful. Add MFA, lock it away, use it almost never.', c: 'yellow' },
          { e: '🎭', h: 'IAM role', p: 'A badge apps and people wear temporarily. Credentials expire.', c: 'green' },
          { e: '🏢', h: 'Identity Center', p: 'Single sign-on for humans across accounts.', c: 'blue' },
          { e: '🧑', h: 'IAM user', p: 'Long-term keys. Avoid for people; rare for legacy tools.', c: 'orange' },
          { e: '📜', h: 'Policy', p: 'JSON list of allowed/denied actions on resources.', c: 'purple' },
          { e: '🌳', h: 'SCP', p: 'Organization-wide guardrail: the maximum anyone may do.', c: 'teal' }
        ]
      },
      {
        t: 'flow', title: 'Encryption: locks and keys', cap: 'Encrypt everything, everywhere. On AWS it is mostly a switch, not a project.', items: [
          { e: '🗄️', h: 'At rest', p: 'Turn on encryption for S3, EBS, RDS and DynamoDB (often on by default).', c: 'purple' },
          { e: '✉️', h: 'Envelope trick', p: 'KMS creates a data key; the data key locks your data; a KMS key locks the data key.', c: 'yellow' },
          { e: '📜', h: 'Key policies', p: 'Decide who may use each key. Every use is logged in CloudTrail.', c: 'blue' },
          { e: '🚚', h: 'In transit', p: 'TLS (HTTPS) everywhere, with free certificates from ACM.', c: 'green' },
          { e: '🔄', h: 'Rotate', p: 'Automatic key rotation in KMS; secrets rotation in Secrets Manager.', c: 'pink' }
        ]
      }
    ],
    best: ['Protect the <b>root user</b> with MFA, delete its access keys, and don\'t use it day-to-day.', 'People sign in through <b>IAM Identity Center</b> with MFA; apps use <b>roles</b>.', 'Grant <b>least privilege</b>; use IAM Access Analyzer to trim unused permissions.', 'Never put access keys in code or Git. Use roles and <b>Secrets Manager</b>.', 'Encrypt <b>at rest with KMS</b> and <b>in transit with TLS</b> (free certificates from ACM).', 'Turn on <b>CloudTrail</b> for the whole organization into a locked log account.', 'Enable <b>GuardDuty and Security Hub</b> in every account and Region you use.', 'Use <b>SCPs</b> as guardrails (e.g. block disabling logging, restrict Regions).', 'Put <b>WAF</b> in front of public apps and keep S3 Block Public Access on.', 'Use separate <b>accounts</b> for prod, dev and security.'],
    dec: [
      { q: 'How do people sign in?', s: 'IAM Identity Center with MFA and permission sets per job role.', c: 'Federate your company identity provider with attribute-based access control (ABAC).' },
      { q: 'Where do secrets live?', s: 'Secrets Manager or Parameter Store, read at runtime through an IAM role.', c: 'Automatic rotation, a KMS key per service, VPC endpoints so secrets never touch the internet.' },
      { q: 'How many accounts?', s: 'At least separate prod and non-prod accounts.', c: 'A Control Tower landing zone: security, logging, network, and one account per workload & stage.' }
    ],
    quiz: [
      { q: 'One policy allows s3:DeleteObject, another explicitly denies it. Result?', o: ['Allowed', 'Denied', 'Random', 'Asks the user'], a: 1, why: 'An explicit deny always wins in IAM evaluation.' },
      { q: 'Who patches the operating system of your EC2 instance?', o: ['AWS', 'You', 'Nobody', 'The load balancer'], a: 1, why: 'With EC2 you manage the guest OS. That\'s your side of shared responsibility.' },
      { q: 'Which service blocks SQL injection in web requests?', o: ['Shield', 'WAF', 'KMS', 'Macie'], a: 1, why: 'WAF inspects HTTP requests; Shield focuses on DDoS floods.' }
    ]
  });

  CH.push({
    id: 'messaging', num: 9, short: 'Messaging', title: 'Messaging & Events', emoji: '📬', c: 'pink', lvl: 'int', mins: 11,
    tagline: 'Let services talk without waiting on each other',
    learn: ['Queues (SQS) vs topics (SNS)', 'Event buses with EventBridge', 'Workflows with Step Functions', 'Decoupling, retries and dead-letter queues'],
    eli5: {
      p: ['At a busy bakery you take a numbered ticket and wait your turn. The bakers serve tickets one by one, at their own speed. That ticket line is <b>SQS</b>, a queue. 🎫',
        'The school loudspeaker that tells EVERY classroom "Lunch time!" at once is <b>SNS</b>. 📣',
        'A smart post office that reads each envelope and delivers it to the right people by rules is <b>EventBridge</b>. 📮',
        'A recipe card with steps in order ("mix, bake, cool, frost") is <b>Step Functions</b>. 🧁'],
      k: 'Queue = ticket line · Topic = loudspeaker · Bus = smart post office · Workflow = recipe card',
      sketch: 'bakery', cap: 'Waiting your turn is a superpower'
    },
    lab: 'Fan one order out to three queues, survive a Black Friday burst, quarantine a poison message and route events by rules.',
    svcs: [
      { n: 'SQS', f: 'Amazon Simple Queue Service', e: '🎫', cat: 'Integration', kid: 'A waiting line where jobs wait until a worker is free.', pro: 'Fully managed queues. Standard (nearly unlimited throughput, at-least-once, best-effort order) and FIFO (ordered, exactly-once processing). Visibility timeout, long polling, dead-letter queues, up to 14 days retention.', use: ['Buffer spikes', 'Background jobs', 'Decouple microservices'], talks: ['Lambda', 'SNS', 'EC2 Auto Scaling', 'ECS', 'EventBridge'], ex: 'Uploaded videos wait in a queue; workers transcode them one by one.' },
      { n: 'SNS', f: 'Amazon Simple Notification Service', e: '📣', cat: 'Integration', kid: 'A loudspeaker that tells everyone who listens.', pro: 'Pub/sub topics that push messages to many subscribers: SQS, Lambda, HTTPS endpoints, email, SMS, mobile push. Filter policies let subscribers receive only what they care about.', use: ['Fan-out to many services', 'Alerts to people', 'Mobile notifications'], talks: ['SQS', 'Lambda', 'CloudWatch', 'EventBridge'], ex: 'An "order-placed" topic notifies payment, warehouse and email services.' },
      { n: 'EventBridge', f: 'Amazon EventBridge', e: '🔀', cat: 'Integration', kid: 'A smart post office that delivers events by rules.', pro: 'Serverless event bus. Rules match event content and route to 20+ targets; schema registry; Scheduler for cron/one-time jobs; Pipes connect sources to targets; receives events from AWS services and SaaS apps.', use: ['Event-driven architectures', 'React to AWS changes', 'Scheduled tasks'], talks: ['Lambda', 'Step Functions', 'SQS', 'SNS', 'API Gateway'], ex: 'Rule: orders over $1,000 also go to the fraud-check service.' },
      { n: 'Step Functions', f: 'AWS Step Functions', e: '🧩', cat: 'Integration', kid: 'A recipe card that makes steps happen in the right order.', pro: 'Visual state machines that orchestrate Lambda and 200+ AWS services with retries, branching, parallel steps, waits and human approval. Standard (long-running, up to a year) and Express (high-volume, short).', use: ['Order workflows', 'Data pipelines', 'Human approval flows'], talks: ['Lambda', 'DynamoDB', 'SQS', 'EventBridge', 'ECS'], ex: 'Checkout: reserve stock ➜ charge card ➜ if it fails, release stock.' },
      { n: 'Amazon MQ', f: 'Amazon MQ', e: '🐇', cat: 'Integration', kid: 'Old-school message lines for older apps.', pro: 'Managed Apache ActiveMQ and RabbitMQ brokers, for apps that already use protocols like AMQP, MQTT, STOMP or JMS.', use: ['Migrating existing message brokers', 'Standard protocols'], talks: ['EC2', 'Lambda', 'VPC'], ex: 'A bank moves its RabbitMQ broker to Amazon MQ without code changes.' }
    ],
    blocks: [
      {
        t: 'table', title: 'SQS vs SNS vs EventBridge', c: 'pink', head: ['', '🎫 SQS', '📣 SNS', '🔀 EventBridge'], rows: [
          ['Pattern', 'Queue: workers pull', 'Pub/sub: pushes to all subscribers', 'Event bus: rules route events'],
          ['Analogy', 'Bakery ticket line', 'School loudspeaker', 'Smart post office'],
          ['Waits for slow consumers?', 'Yes, messages wait (up to 14 days)', 'No, delivers right away (retries)', 'No, delivers right away (retries, archive & replay)'],
          ['Best for', 'Buffering work, smoothing spikes', 'Fan-out, notifications', 'Routing between many apps & SaaS']
        ]
      },
      {
        t: 'table', title: 'Standard vs FIFO queues', c: 'orange', head: ['', 'Standard', 'FIFO'], rows: [
          ['Order', 'Best effort', 'Strictly first-in, first-out (per group)'],
          ['Duplicates', 'At-least-once: make consumers idempotent', 'Exactly-once processing'],
          ['Throughput', 'Nearly unlimited', 'High, but limited'],
          ['Example', 'Resize uploaded images', 'Bank transactions for one account']
        ]
      },
      {
        t: 'flow', title: 'Life of an SQS message', items: [
          { e: '✉️', h: 'Sent', p: 'Producer sends; SQS stores it across AZs.', c: 'blue' },
          { e: '🙈', h: 'Received', p: 'A worker takes it; it becomes invisible (visibility timeout).', c: 'yellow' },
          { e: '✅', h: 'Deleted', p: 'Worker finishes and deletes it. Done!', c: 'green' },
          { e: '🔁', h: 'Or reappears', p: 'Worker crashed? Message is visible again for a retry.', c: 'orange' },
          { e: '☠️', h: 'Dead-letter queue', p: 'Failed too many times ➜ parked for humans to inspect.', c: 'red' }
        ]
      },
      {
        t: 'comic', title: 'Real world: a food delivery app 🛵', panels: [
          { e: '📱🍜🔀', p: 'You order noodles. The app publishes an "OrderPlaced" event to EventBridge.', s: 'EventBridge' },
          { e: '👩‍🍳📣', p: 'The restaurant, the receipt service and analytics all hear about it at once.', s: 'SNS fan-out' },
          { e: '🛵🎫', p: 'Finding a driver can take a while, so the request waits in a queue.', s: 'SQS' },
          { e: '🧩✅', p: 'A workflow tracks it all: cooked ➜ picked up ➜ delivered ➜ rate your meal.', s: 'Step Functions' }
        ]
      },
      {
        t: 'cards', title: 'Messaging patterns pros use', items: [
          { e: '📣', h: 'Fan-out', p: 'SNS or EventBridge sends one event to many SQS queues, each with its own worker.', c: 'pink' },
          { e: '🪦', h: 'Dead-letter queue', p: 'Messages that keep failing go aside for inspection instead of blocking the line.', c: 'red' },
          { e: '🔁', h: 'Idempotent workers', p: 'Messages can arrive twice. Processing twice must not charge a card twice.', c: 'blue' },
          { e: '⏳', h: 'Retry with backoff', p: 'Wait a little longer after each failure (plus random jitter) so you don\'t stampede.', c: 'yellow' },
          { e: '🧾', h: 'Saga', p: 'A multi-step business process where each step has an \"undo\" if a later step fails (Step Functions).', c: 'purple' },
          { e: '🎟️', h: 'Claim check', p: 'Put the big file in S3 and send only its key in the message.', c: 'teal' }
        ]
      }
    ],
    best: ['Give every queue a <b>dead-letter queue</b> and an alarm on it.', 'Make consumers <b>idempotent</b>: processing the same message twice must be harmless.', 'Set the <b>visibility timeout</b> longer than your processing time.', 'Use <b>long polling</b> and batches to cut cost and empty responses.', 'Keep messages small; put big payloads in <b>S3</b> and send a pointer.', 'Use <b>SNS ➜ SQS fan-out</b> so each consumer gets its own queue.', 'Retry with <b>exponential backoff and jitter</b>.', 'Use <b>Step Functions</b> instead of long chains of Lambdas calling Lambdas.', 'Scale workers on <b>queue depth</b> (backlog per worker).'],
    dec: [
      { q: 'Orchestration or choreography?', s: 'Orchestration with Step Functions: one place shows the whole flow.', c: 'Choreography with EventBridge: very decoupled, but harder to trace end-to-end.' },
      { q: 'Call directly or use a queue?', s: 'Direct API call when the user must wait for the answer.', c: 'A queue when work can happen later or bursts must be smoothed.' }
    ],
    quiz: [
      { q: 'One event must reach payment, warehouse AND email services. Best pattern?', o: ['One SQS queue for all three', 'SNS topic fanning out to three SQS queues', 'A bigger EC2', 'Route 53'], a: 1, why: 'Fan-out gives each consumer its own copy and its own pace.' },
      { q: 'What is a dead-letter queue for?', o: ['Deleted users', 'Messages that keep failing', 'Encrypted messages', 'Faster delivery'], a: 1, why: 'It parks poison messages so they don\'t block the queue forever.' },
      { q: 'Which keeps strict order for messages of one bank account?', o: ['SQS Standard', 'SQS FIFO', 'SNS email', 'CloudFront'], a: 1, why: 'FIFO queues keep order within a message group.' }
    ]
  });

  CH.push({
    id: 'serverless', num: 10, short: 'Serverless', title: 'Serverless Apps', emoji: '⚡', c: 'purple', lvl: 'int', mins: 10,
    tagline: 'Build apps without babysitting servers',
    learn: ['What serverless really means', 'API Gateway + Lambda + DynamoDB', 'Sign-in with Cognito', 'Cold starts and other gotchas'],
    eli5: {
      p: ['When you switch on a lamp, you don\'t run your own power plant. You just plug in and pay for the electricity you used. 💡',
        'Serverless is the same for apps: you write the code, AWS runs it, scales it to millions of users, and you pay only when it actually runs.',
        'There are still servers somewhere, you just never have to look after them. 🏖️'],
      k: 'Serverless = no servers to manage, scales by itself, pay per use',
      sketch: 'plug', cap: 'Plug in, don\'t build a power plant'
    },
    lab: 'Build a photo-sharing app with zero servers: sign in, upload, resize, load the feed and feel a cold start.',
    svcs: [
      { n: 'API Gateway', f: 'Amazon API Gateway', e: '🚪', cat: 'Serverless', kid: 'The front door of your app that checks tickets.', pro: 'Managed REST, HTTP and WebSocket APIs with auth (IAM, Cognito, JWT, Lambda authorizers), throttling, usage plans, caching and request validation. Usually fronts Lambda.', use: ['Serverless REST APIs', 'Real-time WebSocket apps', 'Public APIs with API keys'], talks: ['Lambda', 'Cognito', 'WAF', 'CloudFront', 'Step Functions'], ex: 'GET /feed calls a Lambda; abusers are throttled at 50 requests per second.' },
      { n: 'Cognito', f: 'Amazon Cognito', e: '🎟️', cat: 'Security', kid: 'Handles sign-up and log-in so you don\'t have to.', pro: 'User pools (sign-up, sign-in, MFA, social and enterprise login, JWT tokens) and identity pools (temporary AWS credentials for app users).', use: ['App login', 'Social sign-in', 'Give users scoped AWS access'], talks: ['API Gateway', 'AppSync', 'Amplify', 'IAM'], ex: 'Players sign in with email or a social account and get a token.' },
      { n: 'AppSync', f: 'AWS AppSync', e: '🔗', cat: 'Serverless', kid: 'Lets an app ask for exactly the data it wants, live.', pro: 'Managed GraphQL and real-time pub/sub APIs (Events) with resolvers to DynamoDB, Lambda, HTTP and more; subscriptions push live updates.', use: ['Mobile/web apps with GraphQL', 'Live chat, scores, dashboards'], talks: ['DynamoDB', 'Lambda', 'Cognito'], ex: 'A sports app pushes live scores to a million phones.' },
      { n: 'Amplify', f: 'AWS Amplify', e: '🎨', cat: 'Serverless', kid: 'A toolkit to build and host web and mobile apps fast.', pro: 'Frontend-focused framework and hosting: CI/CD for web apps, plus libraries and backends (auth, data, storage) defined in TypeScript.', use: ['Host React/Next.js apps', 'Full-stack prototypes'], talks: ['Cognito', 'AppSync', 'S3', 'CloudFront'], ex: 'A student deploys a React app with login in an afternoon.' },
      { n: 'SAM', f: 'AWS Serverless Application Model', e: '🐿️', cat: 'DevOps', kid: 'A short recipe that builds your whole serverless app.', pro: 'An extension of CloudFormation with shorthand for functions, APIs and tables, plus a CLI to build, test locally and deploy.', use: ['Define serverless apps as code', 'Local testing'], talks: ['CloudFormation', 'Lambda', 'API Gateway', 'DynamoDB'], ex: '30 lines of YAML create an API, two functions and a table.' },
      { n: 'Lambda@Edge', f: 'Lambda@Edge & CloudFront Functions', e: '🌐', cat: 'Serverless', kid: 'Tiny helpers that run in the delivery vans near users.', pro: 'Run code at CloudFront edge locations: CloudFront Functions (lightweight JavaScript, sub-millisecond, very cheap) for header rewrites, redirects and simple checks; Lambda@Edge for heavier logic and network calls.', use: ['Redirects & rewrites', 'A/B tests', 'Token checks at the edge'], talks: ['CloudFront', 'Lambda', 'S3'], ex: 'Visitors from Germany are redirected to /de before the request ever reaches the origin.' }
    ],
    blocks: [
      {
        t: 'flow', title: 'Anatomy of a serverless request', items: [
          { e: '📱', h: 'App', p: 'Sends GET /feed with a Cognito token.', c: 'blue' },
          { e: '🛰️', h: 'CloudFront', p: 'Optional: edge caching and WAF.', c: 'teal' },
          { e: '🚪', h: 'API Gateway', p: 'Checks the token, throttles, validates.', c: 'purple' },
          { e: 'λ', h: 'Lambda', p: 'Runs your business logic.', c: 'orange' },
          { e: '🔑', h: 'DynamoDB', p: 'Returns the data in milliseconds.', c: 'pink' }
        ]
      },
      {
        t: 'split', title: 'Serverless: superpowers and gotchas', a: { h: 'Superpowers', e: '🦸', c: 'green', items: ['No servers to patch or scale', 'Scales to zero: idle costs nothing', 'High availability built in (multi-AZ)', 'Pay per request: great for spiky traffic', 'Ship features faster with a small team'] },
        b: { h: 'Gotchas', e: '⚠️', c: 'orange', items: ['Cold starts add latency to some calls', '15-minute max per Lambda run', 'Functions are stateless: keep state in a database', 'Debugging spans many services: use tracing', 'Huge steady traffic can be cheaper on containers'] }
      },
      {
        t: 'table', title: 'API Gateway flavours', c: 'purple', head: ['', 'REST API', 'HTTP API', 'WebSocket API'], rows: [
          ['Features', 'Most: API keys, usage plans, caching, validation', 'Lean: JWT auth, CORS, Lambda/HTTP targets', 'Two-way, long-lived connections'],
          ['Cost & speed', 'Higher', 'Lower and faster', 'Per message + connection time'],
          ['Use for', 'Public APIs with plans & keys', 'Most new APIs', 'Chats, live games, dashboards']
        ]
      },
      {
        t: 'table', title: 'Lambda limits cheat sheet', c: 'purple', cap: 'A cold start is the extra delay when a fresh copy of your function starts. SnapStart and provisioned concurrency shrink it.', head: ['Thing', 'Limit', 'What it means for you'], rows: [
          ['Max run time', '15 minutes', 'Longer jobs ➜ Step Functions, Fargate or Batch'],
          ['Memory', '128 MB to 10,240 MB', 'More memory also gives more CPU'],
          ['Temporary disk (/tmp)', '512 MB to 10,240 MB', 'Scratch space only; not kept between runs'],
          ['Request/response payload', '6 MB (synchronous)', 'Big files ➜ upload to S3, pass the key'],
          ['Running at once', '1,000 per Region by default (can be raised)', 'Use reserved concurrency to protect databases'],
          ['Code size', '50 MB zipped upload, 250 MB unzipped, 10 GB as a container image', 'Big ML libraries ➜ container images']
        ]
      }
    ],
    best: ['Keep functions <b>small and single-purpose</b>.', 'Create SDK clients and DB connections <b>outside the handler</b> so warm calls reuse them.', 'Set sensible <b>timeouts and memory</b>; more memory also means more CPU.', 'Use <b>provisioned concurrency</b> or SnapStart only where latency truly matters.', 'Give each function its <b>own least-privilege role</b>.', 'Use <b>Powertools for AWS Lambda</b> for logging, metrics and tracing.', 'Store state in <b>DynamoDB/S3</b>, never in function memory.', 'Validate and throttle at <b>API Gateway</b> before your code runs.', 'Define everything with <b>SAM or CDK</b>.'],
    dec: [
      { q: 'Serverless or containers?', s: 'Serverless: event-driven, spiky traffic, small team, fast start.', c: 'Containers: long-running processes, steady high throughput, special runtimes or very tight latency.' },
      { q: 'REST or GraphQL?', s: 'API Gateway HTTP API + Lambda: simple and familiar.', c: 'AppSync GraphQL: many clients needing different data shapes and live updates.' }
    ],
    quiz: [
      { q: 'Which service checks login tokens and throttles requests before Lambda runs?', o: ['S3', 'API Gateway', 'EBS', 'Glacier'], a: 1, why: 'API Gateway is the front door: auth, throttling, validation.' },
      { q: 'What is a "cold start"?', o: ['A frozen database', 'Extra delay when a new Lambda environment starts', 'A Glacier restore', 'A failed deployment'], a: 1, why: 'The first call on a new execution environment loads your code; later calls are warm.' },
      { q: 'Which service gives your app user sign-up and sign-in?', o: ['Cognito', 'Route 53', 'KMS', 'Athena'], a: 0, why: 'Cognito user pools handle sign-up, sign-in, MFA and tokens.' }
    ]
  });

  CH.push({
    id: 'devops', num: 11, short: 'DevOps', title: 'DevOps, CI/CD & Infrastructure as Code', emoji: '🚀', c: 'teal', lvl: 'adv', mins: 12,
    tagline: 'Robots that build, test and ship your app',
    learn: ['Infrastructure as Code with CloudFormation & CDK', 'CI/CD pipelines', 'Blue/green, canary and rolling deployments', 'Environments and accounts'],
    eli5: {
      p: ['Building a LEGO castle by hand every time is slow, and you might forget a brick. 🧱',
        'Instead, you write down the instructions once (a <b>blueprint</b>), and a robot builds the exact same castle every time. That\'s <b>Infrastructure as Code</b>. 📜🤖',
        'A <b>CI/CD pipeline</b> is a factory conveyor belt: your new code is built, tested and delivered automatically. If a test fails, the belt stops before anything breaks. 🏭'],
      k: 'Blueprint + robot = IaC · conveyor belt = CI/CD',
      sketch: 'factory', cap: 'Write it once, build it forever'
    },
    lab: 'Build infrastructure from a template, push code through a pipeline, then flip blue/green and survive a bad canary.',
    svcs: [
      { n: 'CloudFormation', f: 'AWS CloudFormation', e: '📜', cat: 'DevOps', kid: 'A blueprint that builds your AWS stuff exactly the same every time.', pro: 'Declarative templates (YAML/JSON) create, update and delete stacks of resources in the right order. Change sets preview changes; drift detection finds manual edits; StackSets deploy across accounts.', use: ['Repeatable environments', 'Reviewable infrastructure changes'], talks: ['CDK', 'SAM', 'CodePipeline', 'Organizations'], ex: 'One template creates the same VPC, cluster and database in dev, staging and prod.' },
      { n: 'CDK', f: 'AWS Cloud Development Kit', e: '🧰', cat: 'DevOps', kid: 'Write your blueprint in a real programming language.', pro: 'Define infrastructure in TypeScript, Python, Java, C# or Go using high-level constructs; synthesizes to CloudFormation. Sensible secure defaults and one-line permission grants.', use: ['Reusable infrastructure components', 'Developer-friendly IaC'], talks: ['CloudFormation', 'Lambda', 'ECS', 'CodePipeline'], ex: 'bucket.grantRead(fn) writes the exact IAM policy for you.' },
      { n: 'CodePipeline', f: 'AWS CodePipeline', e: '🏭', cat: 'DevOps', kid: 'The conveyor belt that moves code from your laptop to the world.', pro: 'Continuous delivery service that models stages: source (GitHub, GitLab, S3…), build, test, approval and deploy, triggered on every change.', use: ['Automated releases', 'Multi-stage, multi-account deployments'], talks: ['CodeBuild', 'CodeDeploy', 'CloudFormation', 'ECS', 'Lambda'], ex: 'Every merge to main deploys to staging, waits for approval, then goes to prod.' },
      { n: 'CodeBuild', f: 'AWS CodeBuild', e: '⚙️', cat: 'DevOps', kid: 'A robot that compiles your code and runs the tests.', pro: 'Managed build service that runs commands from a buildspec in fresh containers; scales per build, pay per minute.', use: ['Compile & unit test', 'Build Docker images', 'Run security scans'], talks: ['CodePipeline', 'ECR', 'S3'], ex: 'Each commit runs 900 tests and builds an image in 4 minutes.' },
      { n: 'CodeDeploy', f: 'AWS CodeDeploy', e: '🚚', cat: 'DevOps', kid: 'Carefully delivers the new version and can take it back.', pro: 'Automates deployments to EC2, on-prem servers, Lambda and ECS with in-place, rolling, blue/green, canary and linear strategies and automatic rollback on alarms.', use: ['Safe releases', 'Automatic rollback'], talks: ['CodePipeline', 'EC2', 'ECS', 'Lambda', 'CloudWatch'], ex: 'Lambda traffic shifts 10% every minute; an alarm triggers rollback.' },
      { n: 'CodeArtifact', f: 'AWS CodeArtifact', e: '📦', cat: 'DevOps', kid: 'A private shelf for the building blocks your code uses.', pro: 'Managed package repository for npm, PyPI, Maven, NuGet and more: caches public packages and stores your private ones, with IAM control.', use: ['Private libraries', 'Approved package mirror'], talks: ['CodeBuild', 'IAM'], ex: 'All builds pull npm packages through CodeArtifact, so a vanished public package can\'t break them.' },
      { n: 'AppConfig', f: 'AWS AppConfig', e: '🎚️', cat: 'DevOps', kid: 'Light switches to turn app features on and off safely.', pro: 'Feature flags and dynamic configuration with validation, gradual rollout and automatic rollback on CloudWatch alarms (part of Systems Manager).', use: ['Feature flags', 'Kill switches', 'Gradual config changes'], talks: ['Lambda', 'ECS', 'CloudWatch'], ex: 'The new checkout is switched on for 10% of users, then everyone, without a deploy.' },
      { n: 'Image Builder', f: 'EC2 Image Builder', e: '🍞', cat: 'DevOps', kid: 'A bakery that bakes fresh, patched server images.', pro: 'Automated pipelines that build, test and share patched AMIs and container images on a schedule.', use: ['Golden AMIs', 'Monthly patching'], talks: ['EC2', 'ECR', 'Systems Manager'], ex: 'Every month a new hardened AMI is built, tested and shared with all accounts.' },
      { n: 'Service Catalog', f: 'AWS Service Catalog', e: '📒', cat: 'DevOps', kid: 'A menu of approved things teams can order.', pro: 'A curated portfolio of approved CloudFormation or Terraform products that users launch self-service, with guardrails built in.', use: ['Self-service approved stacks', 'Governance'], talks: ['CloudFormation', 'Organizations', 'Control Tower'], ex: 'Developers order a "standard web app" stack that already follows the security rules.' }
    ],
    blocks: [
      {
        t: 'code', title: 'Infrastructure as Code with the CDK (TypeScript)', cap: 'Five lines: a versioned, encrypted bucket, a function, and exactly the permission it needs.', code: "const bucket = new s3.Bucket(this, 'Photos', {\n  versioned: true,\n  encryption: s3.BucketEncryption.S3_MANAGED,\n});\nconst resize = new lambda.Function(this, 'Resize', {\n  runtime: lambda.Runtime.NODEJS_22_X,\n  handler: 'index.handler',\n  code: lambda.Code.fromAsset('src/resize'),\n});\nbucket.grantReadWrite(resize);"
      },
      {
        t: 'flow', title: 'A grown-up CI/CD pipeline', items: [
          { e: '🐙', h: 'Commit', p: 'Pull request reviewed and merged.', c: 'purple' },
          { e: '⚙️', h: 'Build & unit test', p: 'Compile, test, scan, build image.', c: 'orange' },
          { e: '🧪', h: 'Staging', p: 'Deploy to a staging account, run integration tests.', c: 'yellow' },
          { e: '🙋', h: 'Approval', p: 'Optional human OK for prod.', c: 'blue' },
          { e: '🐤', h: 'Prod canary', p: '10% of traffic, watch alarms.', c: 'green' },
          { e: '🚀', h: 'Full rollout', p: 'Or automatic rollback if alarms fire.', c: 'teal' }
        ]
      },
      {
        t: 'table', title: 'Deployment strategies', c: 'teal', head: ['Strategy', 'How', 'Risk', 'Extra cost'], rows: [
          ['All at once', 'Replace everything together', '😱 High: everyone hit by bugs', 'None'],
          ['Rolling', 'Replace a few at a time', '😐 Medium', 'Little'],
          ['Blue/green', 'Full new copy, flip traffic', '🙂 Low, instant rollback', 'Double capacity briefly'],
          ['Canary', 'Small % first, then everyone', '😀 Lowest blast radius', 'Little'],
          ['Linear', 'Shift traffic in equal steps', '🙂 Low', 'Little']
        ]
      },
      {
        t: 'table', title: 'Infrastructure-as-code tools compared', c: 'teal', cap: 'All of them beat clicking. Pick one per team and stick with it.', head: ['Tool', 'You write', 'Works with', 'Good for'], rows: [
          ['CloudFormation', 'YAML or JSON templates', 'AWS', 'The foundation; covers almost every AWS service'],
          ['CDK', 'TypeScript, Python, Java, Go, C#', 'AWS (it generates CloudFormation)', 'Developers who want loops, classes and tests'],
          ['SAM', 'Short YAML for serverless', 'AWS serverless', 'Lambda + API Gateway apps, local testing'],
          ['Terraform / OpenTofu', 'HCL', 'AWS and many other clouds and SaaS tools', 'Multi-cloud teams, huge provider ecosystem']
        ]
      }
    ],
    best: ['Everything as <b>code</b>: infrastructure, pipelines, policies, dashboards.', 'Ship <b>small changes often</b>: small changes are easy to fix.', 'Separate <b>AWS accounts</b> for dev, staging and prod.', 'Preview with <b>change sets / cdk diff</b> before every deploy.', 'Build once, promote the <b>same artifact</b> through every stage.', 'Automate <b>rollback on alarms</b>.', 'Use <b>feature flags</b> (AppConfig) to release without redeploying.', 'Pipelines use <b>least-privilege roles</b>; no secrets in repos.', 'Detect and fix <b>drift</b>; avoid console click-ops in prod.'],
    dec: [
      { q: 'CloudFormation, CDK or Terraform?', s: 'CloudFormation or SAM YAML: simple, native, no extra tooling.', c: 'CDK for reusable code-based constructs, or Terraform if you manage several clouds.' },
      { q: 'How do we deploy?', s: 'Rolling deployments for internal tools.', c: 'Canary or blue/green with automatic rollback for customer-facing services.' }
    ],
    quiz: [
      { q: 'What is Infrastructure as Code?', o: ['Writing apps in Python', 'Describing infrastructure in files that tools build automatically', 'Drawing diagrams', 'A type of EC2'], a: 1, why: 'Templates make environments repeatable, reviewable and versioned.' },
      { q: 'Which strategy sends a small slice of users to the new version first?', o: ['All at once', 'Canary', 'Recreate', 'Manual'], a: 1, why: 'A canary limits the blast radius while you watch metrics.' },
      { q: 'The CDK ultimately produces…', o: ['A Docker image', 'A CloudFormation template', 'An AMI', 'A VPC'], a: 1, why: 'CDK code synthesizes into CloudFormation, which does the deploying.' }
    ]
  });

  CH.push({
    id: 'monitoring', num: 12, short: 'Monitoring', title: 'Monitoring & Observability', emoji: '📊', c: 'pink', lvl: 'int', mins: 10,
    tagline: 'See everything, fix things fast',
    learn: ['Metrics, logs and traces', 'CloudWatch alarms that take action', 'CloudTrail and Config for auditing', 'Finding slow parts with tracing'],
    eli5: {
      p: ['A car has a dashboard: speed, fuel, engine temperature. If the engine gets too hot, a red light turns on. 🚗 That\'s <b>CloudWatch</b>.',
        'A shop has a security camera recording who came in and what they touched. 🎥 That\'s <b>CloudTrail</b>.',
        'A doctor\'s X-ray shows exactly where it hurts inside. 🩻 That\'s <b>X-Ray</b> tracing: it shows which part of a request is slow.'],
      k: 'Dashboard (CloudWatch) · security camera (CloudTrail) · X-ray (tracing)',
      sketch: 'dashboard', cap: 'Gauges, cameras and x-rays'
    },
    lab: 'Push the CPU into the red, watch an alarm page a human and add a server; then catch an error in logs, a deletion on camera and a slow API.',
    svcs: [
      { n: 'CloudWatch', f: 'Amazon CloudWatch', e: '📈', cat: 'Monitoring', kid: 'The dashboard with gauges and warning lights for your app.', pro: 'Metrics, logs (Logs Insights queries), alarms, dashboards, synthetic canaries, real-user monitoring, Application Signals and anomaly detection. Alarms can notify (SNS) or act (Auto Scaling, EC2 actions).', use: ['Dashboards', 'Alarms and paging', 'Central logs'], talks: ['SNS', 'EC2 Auto Scaling', 'Lambda', 'X-Ray', 'EventBridge'], ex: 'Alarm: 5xx errors above 1% for 3 minutes ➜ page the on-call engineer.' },
      { n: 'CloudTrail', f: 'AWS CloudTrail', e: '🎥', cat: 'Monitoring', kid: 'A security camera that records everything anyone does in AWS.', pro: 'Records API activity: who, what, when, from where. Organization trails into a central bucket; CloudTrail Lake for SQL queries over events.', use: ['Security investigations', 'Compliance audits', 'Change tracking'], talks: ['S3', 'CloudWatch', 'GuardDuty', 'EventBridge'], ex: 'Find out which role deleted a security group at 02:14.' },
      { n: 'Config', f: 'AWS Config', e: '📸', cat: 'Monitoring', kid: 'A photo album of how every resource looked over time.', pro: 'Records configuration history and evaluates rules ("all EBS volumes encrypted?"), with conformance packs and auto-remediation.', use: ['Compliance rules', 'Change history', 'Auto-fix misconfigurations'], talks: ['Security Hub', 'Systems Manager', 'Organizations'], ex: 'Config flags a bucket that became public and auto-fixes it.' },
      { n: 'X-Ray', f: 'AWS X-Ray', e: '🩻', cat: 'Monitoring', kid: 'Follows one request through every service to find the slow part.', pro: 'Distributed tracing with service maps and timing per segment. Instrument with OpenTelemetry (AWS Distro for OpenTelemetry); traces also power CloudWatch Application Signals.', use: ['Find bottlenecks', 'Debug microservices'], talks: ['Lambda', 'API Gateway', 'ECS', 'CloudWatch'], ex: 'A trace shows 2.4 s spent waiting on an external payment API.' },
      { n: 'Systems Manager', f: 'AWS Systems Manager', e: '🧰', cat: 'Management', kid: 'A remote control for all your servers at once.', pro: 'Session Manager (shell without SSH), Patch Manager, Run Command, Parameter Store, Automation runbooks, inventory and fleet management for EC2 and on-prem.', use: ['Patch fleets', 'Secure shell access', 'Store config values'], talks: ['EC2', 'CloudWatch', 'Config', 'IAM'], ex: 'Patch 2,000 servers every Tuesday night with one maintenance window.' },
      { n: 'Trusted Advisor', f: 'AWS Trusted Advisor', e: '🧑‍🏫', cat: 'Management', kid: 'A wise helper that points out mistakes and savings.', pro: 'Checks across cost optimization, security, fault tolerance, performance, service limits and operational excellence. More checks with Business/Enterprise support.', use: ['Quick health review', 'Find idle resources', 'Quota warnings'], talks: ['Cost Explorer', 'Security Hub'], ex: 'It finds 12 idle load balancers costing money every month.' },
      { n: 'Health Dashboard', f: 'AWS Health Dashboard', e: '🩺', cat: 'Management', kid: 'Tells you if something is wrong on AWS\'s side.', pro: 'Personalized view of AWS service events affecting your resources, scheduled maintenance and notifications; events available to EventBridge.', use: ['Know about AWS incidents', 'Planned maintenance'], talks: ['EventBridge', 'SNS'], ex: 'Get notified that an EC2 host your instance runs on will be retired.' },
      { n: 'Managed Grafana', f: 'Amazon Managed Grafana', e: '📉', cat: 'Monitoring', kid: 'Beautiful dashboards that read data from many places.', pro: 'Managed Grafana workspaces with single sign-on; plug in CloudWatch, Prometheus, X-Ray, Timestream, OpenSearch and more.', use: ['Ops dashboards', 'Mix many data sources'], talks: ['CloudWatch', 'Managed Prometheus', 'Timestream'], ex: 'The on-call screen shows CloudWatch, Prometheus and IoT data side by side.' },
      { n: 'Managed Prometheus', f: 'Amazon Managed Service for Prometheus', e: '🔥', cat: 'Monitoring', kid: 'A giant notebook for numbers from containers.', pro: 'Serverless, Prometheus-compatible metrics storage and querying (PromQL) for containers and Kubernetes at scale.', use: ['EKS metrics', 'Kubernetes alerting'], talks: ['EKS', 'Managed Grafana'], ex: 'Metrics from 200 EKS nodes are collected and queried with PromQL.' }
    ],
    blocks: [
      {
        t: 'cards', title: 'The three pillars of observability', items: [
          { e: '📈', h: 'Metrics', p: 'Numbers over time: CPU 63%, 120 requests/s, p99 latency 340 ms.', c: 'purple' },
          { e: '📜', h: 'Logs', p: 'Diary lines: "ERROR payment timeout order=42".', c: 'teal' },
          { e: '🧵', h: 'Traces', p: 'One request\'s journey through every service, with timings.', c: 'pink' }
        ]
      },
      {
        t: 'table', title: 'Which tool answers which question?', c: 'pink', head: ['Question', 'Tool'], rows: [
          ['How is my app doing right now?', 'CloudWatch metrics & dashboards'],
          ['Why did it break? What did it say?', 'CloudWatch Logs + Logs Insights'],
          ['Which service is slow?', 'X-Ray / Application Signals traces'],
          ['Who changed or deleted something?', 'CloudTrail'],
          ['Is my setup following the rules?', 'AWS Config'],
          ['Is AWS itself having issues?', 'AWS Health Dashboard']
        ]
      },
      {
        t: 'cards', title: 'Four golden signals to watch for every service', items: [
          { e: '⏱️', h: 'Latency', p: 'How long requests take. Watch p99, not just average.', c: 'blue' },
          { e: '🚦', h: 'Traffic', p: 'How many requests per second.', c: 'green' },
          { e: '❌', h: 'Errors', p: 'Rate of failed requests (5xx, exceptions).', c: 'red' },
          { e: '🫙', h: 'Saturation', p: 'How full things are: CPU, memory, queue depth.', c: 'yellow' }
        ]
      },
      {
        t: 'cards', title: 'The CloudWatch toolbox', items: [
          { e: '📈', h: 'Metrics', p: 'Numbers over time from every service, plus your own custom ones.', c: 'purple' },
          { e: '🔔', h: 'Alarms', p: 'Fire when a metric crosses a line; notify people or take action.', c: 'red' },
          { e: '📜', h: 'Logs & Logs Insights', p: 'Collect log lines and search millions of them with a query.', c: 'teal' },
          { e: '🖼️', h: 'Dashboards', p: 'One screen with the charts your team checks every morning.', c: 'blue' },
          { e: '🐤', h: 'Synthetics canaries', p: 'Robot users that test your site every few minutes, before real users notice.', c: 'yellow' },
          { e: '👀', h: 'RUM', p: 'Real User Monitoring: how fast the site really is in visitors\' browsers.', c: 'green' },
          { e: '📦', h: 'Container Insights', p: 'CPU, memory and restarts for ECS and EKS.', c: 'orange' },
          { e: '🚦', h: 'Application Signals', p: 'Automatic health dashboards for your services: requests, errors, latency.', c: 'pink' }
        ]
      }
    ],
    best: ['Alarm on <b>symptoms users feel</b> (errors, latency), not every little metric.', 'Every alarm needs a <b>runbook</b>: what to check, what to do.', 'Use <b>structured JSON logs</b> with a request ID in every line.', 'Set <b>log retention</b> (logs kept forever = surprise bill).', 'Trace with <b>OpenTelemetry</b>; propagate trace IDs across services.', 'One <b>organization CloudTrail</b> into a locked log-archive account.', 'Turn on <b>AWS Config</b> rules for encryption, public access and tagging.', 'Build a <b>dashboard per service</b> showing the golden signals.', 'Use <b>synthetic canaries</b> to test your site from the outside every minute.'],
    dec: [
      { q: 'CloudWatch or a third-party tool?', s: 'CloudWatch: built in, no agents for most AWS metrics, good enough for many teams.', c: 'Third-party or open-source stacks (Prometheus/Grafana via managed services) for multi-cloud or advanced needs.' },
      { q: 'How much to log?', s: 'Errors and key business events, 30-day retention.', c: 'Detailed debug logs sampled, long-term archive to S3 with Athena for investigations.' }
    ],
    quiz: [
      { q: 'Who deleted the S3 bucket? Which service answers that?', o: ['CloudWatch metrics', 'CloudTrail', 'X-Ray', 'Route 53'], a: 1, why: 'CloudTrail records every API call with who, when and from where.' },
      { q: 'A CloudWatch alarm can…', o: ['Only send emails', 'Notify via SNS and trigger actions like Auto Scaling', 'Write code', 'Create users'], a: 1, why: 'Alarms can notify people and take automated actions.' },
      { q: 'Which shows which service in a request chain is slow?', o: ['Tracing (X-Ray)', 'Billing', 'IAM', 'Glacier'], a: 0, why: 'Traces show timing per hop, revealing the bottleneck.' }
    ]
  });
})();
