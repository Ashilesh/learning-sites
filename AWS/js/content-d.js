/* Chapter content: AI & machine learning (14), IoT & edge (15), migration & hybrid (17) + the A–Z glossary.
   Loaded after content-a/b/c; chapters are sorted by their number at the end. */
(function () {
  const CH = window.CHAPTERS;

  CH.push({
    id: 'ai', num: 14, short: 'AI & ML', title: 'AI & Machine Learning', emoji: '🤖', c: 'pink', lvl: 'adv', mins: 14,
    tagline: 'Teaching computers to see, read, talk and answer questions',
    learn: ['What AI, machine learning and generative AI are', 'How RAG lets a chatbot know YOUR facts', 'Agents, guardrails and tokens', 'Ready-made AI vs. training your own model'],
    eli5: {
      p: ['Imagine a parrot that has listened to every book in the world. 🦜 It can finish almost any sentence, write poems and answer questions. That is a <b>generative AI model</b>.',
        'But the parrot has never read <i>your</i> family cookbook. So before it answers, you hand it the right page: "Read this first, then answer." That trick is called <b>RAG</b>. 📖',
        'Other AI is like a puppy trained with treats: show it 10,000 cat photos, say "cat!" each time, and it learns. That is <b>machine learning</b>. AWS rents you the smart parrots (<b>Bedrock</b>), the training school (<b>SageMaker AI</b>) and ready-trained helpers that see, read, listen and speak.'],
      k: 'AI on AWS = rent a smart model (Bedrock), teach your own (SageMaker AI), or call a ready-made skill (Rekognition, Textract, Polly…).',
      sketch: 'parrot', cap: 'Hand the smart parrot the right page before it answers.'
    },
    lab: 'Ask a chatbot about YOUR shop, fill its knowledge base, watch guardrails block a trick, let an agent take action, train your own model and try ready-made AI.',
    svcs: [
      { n: 'Bedrock', f: 'Amazon Bedrock', e: '✨', cat: 'AI', kid: 'Rent a super-smart AI brain through one simple door.', pro: 'Fully managed access to foundation models from Amazon and leading AI companies through one API, plus Knowledge Bases (RAG), Agents, Guardrails, evaluations and fine-tuning. Your prompts and data are not used to train the base models.', use: ['Chat assistants', 'Summaries & writing', 'RAG over company docs', 'Agents that call your APIs'], talks: ['Knowledge Bases', 'Guardrails', 'Lambda', 'S3', 'OpenSearch'], ex: 'A support chatbot answers from the company handbook and links the page it used.' },
      { n: 'Knowledge Bases', f: 'Amazon Bedrock Knowledge Bases', e: '📚', cat: 'AI', kid: 'A library card that lets the AI look things up in YOUR books.', pro: 'Managed RAG: points at your documents (S3, web pages, wikis), chunks them, creates embeddings, stores them in a vector store and retrieves the best passages at question time, with citations.', use: ['Chat with your documents', 'Internal help desks', 'Grounded answers with sources'], talks: ['Bedrock', 'S3', 'OpenSearch', 'Aurora'], ex: 'HR uploads 300 policy PDFs; employees ask "how many vacation days do I get?" and see the exact page.' },
      { n: 'Bedrock Agents', f: 'Agents for Amazon Bedrock', e: '🦾', cat: 'AI', kid: 'An AI helper that can also press buttons for you.', pro: 'Lets a model plan multi-step tasks and call tools: your APIs (often Lambda functions) and knowledge bases, with memory and traces of every step. AWS also offers AgentCore to run and secure agents built with any framework.', use: ['Book, cancel, refund', 'IT help-desk actions', 'Multi-step workflows'], talks: ['Bedrock', 'Lambda', 'Knowledge Bases', 'Guardrails'], ex: '"Start a return for order 42" ➜ the agent checks the order, creates the return and emails a label.' },
      { n: 'Guardrails', f: 'Amazon Bedrock Guardrails', e: '🛡️', cat: 'AI', kid: 'A safety filter that stops the AI from saying bad or private things.', pro: 'Configurable safeguards for prompts and answers: block denied topics and harmful content, mask personal data (PII), detect prompt attacks and check answers against source documents (grounding).', use: ['Customer-facing chatbots', 'Hide card numbers & emails', 'Stay on topic'], talks: ['Bedrock', 'Bedrock Agents'], ex: 'A bank bot refuses investment advice and masks account numbers in every answer.' },
      { n: 'SageMaker AI', f: 'Amazon SageMaker AI', e: '🏋️', cat: 'AI', kid: 'A school where computers learn from examples.', pro: 'Build, train, tune and deploy your own ML models: notebooks, managed training on GPUs, hyperparameter tuning, model registry, real-time and batch endpoints, MLOps pipelines.', use: ['Custom prediction models', 'Fraud detection', 'Demand forecasting', 'Fine-tuning open models'], talks: ['S3', 'ECR', 'CloudWatch', 'Bedrock'], ex: 'A factory predicts which machine part will fail next week from a million past sensor readings.' },
      { n: 'Amazon Q', f: 'Amazon Q Business & Amazon Q Developer', e: '💡', cat: 'AI', kid: 'An AI helper for work: answers questions and helps write code.', pro: 'Ready-to-use generative AI assistants. Q Business answers questions over company data sources with the user\'s permissions; Q Developer helps write, explain, test and upgrade code and answers AWS questions in the IDE and console.', use: ['Company Q&A', 'Coding help', 'Code upgrades'], talks: ['Bedrock', 'IAM Identity Center', 'S3'], ex: 'A developer asks Q Developer to explain an old Java class and write unit tests for it.' },
      { n: 'Rekognition', f: 'Amazon Rekognition', e: '👁️', cat: 'AI', kid: 'Looks at pictures and videos and says what it sees.', pro: 'Pre-trained computer vision: labels, text in images, unsafe-content moderation, face comparison and custom labels for your own objects.', use: ['Moderate uploads', 'Tag photo libraries', 'Spot products on shelves'], talks: ['S3', 'Lambda', 'Kinesis Video Streams'], ex: 'Uploaded photos are checked for unsafe content before going public.' },
      { n: 'Textract', f: 'Amazon Textract', e: '🧾', cat: 'AI', kid: 'Reads forms, receipts and tables like a super-fast typist.', pro: 'Extracts printed and handwritten text, tables, form fields (key-value pairs) and specific answers from scanned documents and PDFs.', use: ['Invoices & receipts', 'ID documents', 'Insurance claims'], talks: ['S3', 'Lambda', 'Comprehend'], ex: 'An expense app reads the total, date and shop name from a photo of a receipt.' },
      { n: 'Transcribe', f: 'Amazon Transcribe', e: '🎙️', cat: 'AI', kid: 'Turns talking into typing.', pro: 'Speech-to-text for many languages, live or from files, with speaker labels, custom vocabulary, PII redaction and call analytics.', use: ['Subtitles', 'Call-center analytics', 'Meeting notes'], talks: ['S3', 'Comprehend', 'Connect'], ex: 'Every support call is turned into text and scanned for unhappy customers.' },
      { n: 'Polly', f: 'Amazon Polly', e: '🔊', cat: 'AI', kid: 'Reads text out loud in a natural voice.', pro: 'Text-to-speech with many lifelike voices and languages, SSML for pronunciation and speed, and neural/generative voices.', use: ['Read articles aloud', 'Voice menus', 'Accessibility'], talks: ['Lex', 'Connect', 'S3'], ex: 'A news site adds a "listen to this article" button.' },
      { n: 'Translate', f: 'Amazon Translate', e: '🌐', cat: 'AI', kid: 'Turns one language into another in a blink.', pro: 'Neural machine translation for 75+ languages, real-time or batch, with custom terminology so brand names stay right.', use: ['Translate websites', 'Multilingual chat', 'Product reviews'], talks: ['Comprehend', 'S3', 'Lambda'], ex: 'Customer reviews in Spanish and Japanese appear in English for the support team.' },
      { n: 'Comprehend', f: 'Amazon Comprehend', e: '🧐', cat: 'AI', kid: 'Reads text and tells you if people are happy, sad or angry.', pro: 'Natural-language processing: sentiment, entities (people, places, brands), key phrases, language detection, PII detection and custom classifiers.', use: ['Review sentiment', 'Route support tickets', 'Find personal data'], talks: ['Transcribe', 'Translate', 'S3'], ex: 'Angry tickets are spotted automatically and sent to a senior agent first.' },
      { n: 'Lex', f: 'Amazon Lex', e: '🗨️', cat: 'AI', kid: 'Builds chatbots that understand what you type or say.', pro: 'Conversational interfaces (voice and text) with intents, slots and fulfilment via Lambda; integrates with Amazon Connect and can use generative AI.', use: ['Phone menus that understand speech', 'Booking bots'], talks: ['Lambda', 'Connect', 'Polly'], ex: '"I need to change my flight to Friday" is understood without pressing any buttons.' },
      { n: 'Kendra', f: 'Amazon Kendra', e: '🔍', cat: 'AI', kid: 'A search box that understands questions, not just words.', pro: 'Intelligent enterprise search across many connectors (SharePoint, Confluence, S3…) with permission-aware results; also usable as a retriever for RAG.', use: ['Intranet search', 'Retriever for chatbots'], talks: ['S3', 'Bedrock', 'Lex'], ex: '"How do I reset my VPN?" finds the right paragraph in a 200-page IT manual.' },
      { n: 'Personalize', f: 'Amazon Personalize', e: '🎯', cat: 'AI', kid: 'Guesses what each person will like next.', pro: 'Managed recommendation engine trained on your users\' clicks and purchases: "recommended for you", similar items and personalized ranking in real time.', use: ['Product recommendations', 'Personal feeds', 'Marketing'], talks: ['S3', 'Lambda', 'Kinesis'], ex: 'A shop shows each visitor a different "you may also like" row.' }
    ],
    blocks: [
      {
        t: 'ladder', title: 'The AI layer cake: pick the easiest layer that works', items: [
          { h: 'Ready-made AI services', p: 'Rekognition, Textract, Transcribe, Polly, Translate, Comprehend: call an API, no ML skills needed.', w: 'Start here for common tasks', c: 'green' },
          { h: 'Foundation models on Bedrock', p: 'Good prompts first, then add RAG (Knowledge Bases), Agents and Guardrails.', w: 'Chat, summarize, write, reason over your docs', c: 'yellow' },
          { h: 'Customize a model', p: 'Fine-tune a foundation model on your own examples when prompts + RAG aren\'t enough.', w: 'Special tone, format or domain', c: 'orange' },
          { h: 'Build your own with SageMaker AI', p: 'Train models from your own labeled data, deploy endpoints, run MLOps.', w: 'Unique data, an ML team, specific predictions', c: 'pink' }
        ]
      },
      {
        t: 'flow', title: 'How a RAG chatbot answers', items: [
          { e: '🙋', h: 'Question', p: '"Can I return my shoes?"', c: 'blue' },
          { e: '🧭', h: 'Search', p: 'Turn the question into an embedding and find the closest chunks of your documents.', c: 'purple' },
          { e: '🧩', h: 'Augment', p: 'Put the question + the found text into one prompt.', c: 'yellow' },
          { e: '✨', h: 'Generate', p: 'The model writes an answer from those facts.', c: 'pink' },
          { e: '🛡️', h: 'Check', p: 'Guardrails filter harmful or private content and test grounding.', c: 'red' },
          { e: '📄', h: 'Answer + source', p: '"Yes, within 30 days" with a link to the policy page.', c: 'green' }
        ]
      },
      {
        t: 'table', title: 'RAG vs fine-tuning vs your own model', c: 'pink', head: ['', '📚 RAG', '🎛️ Fine-tuning', '🏋️ Train your own'], rows: [
          ['What changes', 'Nothing in the model; you add facts to the prompt', 'The model\'s style and skills', 'Everything: a brand-new model'],
          ['Fresh facts', 'Instantly: update the document', 'Needs retraining', 'Needs retraining'],
          ['Effort & cost', 'Low', 'Medium', 'High (data, GPUs, ML team)'],
          ['Best for', 'Answers about your own, changing information', 'A special tone, format or vocabulary', 'Unique predictions no model can do']
        ]
      },
      {
        t: 'cards', title: 'GenAI words, decoded', cap: 'You will hear these everywhere. Now you know what they mean.', items: [
          { e: '🔤', h: 'Token', p: 'A chunk of text the model reads or writes, roughly ¾ of an English word. You pay per token.', c: 'yellow' },
          { e: '✍️', h: 'Prompt', p: 'The instructions and question you send. Clear prompts with examples give better answers.', c: 'blue' },
          { e: '🪟', h: 'Context window', p: 'How much text the model can look at in one go (prompt + documents + answer).', c: 'teal' },
          { e: '🔢', h: 'Embedding', p: 'A list of numbers that captures meaning, so "refund" and "money back" end up close together.', c: 'purple' },
          { e: '🌀', h: 'Hallucination', p: 'A confident answer that is simply made up. RAG, citations and grounding checks reduce it.', c: 'red' },
          { e: '🌡️', h: 'Temperature', p: 'A creativity knob: low = focused and repeatable, high = playful and varied.', c: 'orange' },
          { e: '🦾', h: 'Agent', p: 'A model that plans steps and calls tools (APIs) to get a job done.', c: 'green' },
          { e: '🧪', h: 'Evaluation', p: 'Testing answers against a set of real questions before and after every change.', c: 'pink' }
        ]
      },
      { t: 'callout', e: '🪙', h: 'Tokens are money', c: 'yellow', p: 'Most Bedrock models are billed per <b>input and output token</b>. Long prompts, huge documents and chatty answers add up fast. Use the <b>smallest model</b> that does the job well, trim prompts, cache repeated context, cap answer length and set a <b>Budget</b> alert.' }
    ],
    best: ['Start with the <b>easiest layer</b>: ready-made AI service ➜ Bedrock + RAG ➜ fine-tuning ➜ your own model.', 'Ground answers with <b>RAG</b> and show sources so people can check them.', 'Turn on <b>Guardrails</b> for anything customer-facing (harmful topics, PII, prompt attacks).', 'Give agents <b>least-privilege</b> tools and log every action they take.', 'Keep an <b>evaluation set</b> of real questions and test every prompt or model change.', 'Watch <b>token costs</b>: smaller models for simple jobs, shorter prompts, Budgets alerts.', 'Keep a <b>human in the loop</b> for high-stakes decisions (money, health, legal).', 'Never put <b>secrets</b> in prompts; classify data before sending it to a model.', 'Monitor ML models for <b>drift</b> and retrain when accuracy drops.'],
    dec: [
      { q: 'Ready-made model or train my own?', s: 'Use a foundation model on Bedrock with good prompts and RAG. Working in days.', c: 'Fine-tune or train in SageMaker AI when you have lots of labeled data and a task no model does well.' },
      { q: 'Chatbot over company documents: how?', s: 'Bedrock Knowledge Bases + S3: managed RAG in an afternoon.', c: 'A custom pipeline: your own chunking, hybrid search in OpenSearch, re-ranking and automated evaluations for top quality.' },
      { q: 'Which model should I pick?', s: 'Start with a small, fast, cheap model; move up only if quality is not good enough.', c: 'Route requests: a small model for easy questions, a large one for hard reasoning, chosen per request.' }
    ],
    quiz: [
      { q: 'Your chatbot must answer from this week\'s return-policy PDF. Best approach?', o: ['Train a new model from scratch', 'RAG: find the PDF text and add it to the prompt', 'Use a bigger font', 'Buy more GPUs'], a: 1, why: 'RAG gives the model fresh, specific facts at question time, with no retraining.' },
      { q: 'What do Bedrock Guardrails do?', o: ['Make GPUs faster', 'Filter harmful or private content in prompts and answers', 'Store embeddings', 'Translate text'], a: 1, why: 'Guardrails check both directions: what goes in and what comes out.' },
      { q: 'Read totals from 10,000 scanned receipts. Easiest service?', o: ['Textract', 'Polly', 'Route 53', 'Train a vision model from scratch'], a: 0, why: 'Textract pulls text, tables and fields from documents out of the box.' }
    ]
  });

  CH.push({
    id: 'iot', num: 15, short: 'IoT & Edge', title: 'IoT & Edge: Billions of Little Devices', emoji: '📡', c: 'teal', lvl: 'int', mins: 10,
    tagline: 'Sensors, machines and gadgets talking to the cloud',
    learn: ['What the "Internet of Things" is', 'How devices send data with MQTT', 'Rules, commands and device shadows', 'Edge computing and device security'],
    eli5: {
      p: ['Imagine every plant pot, fridge and tractor could send you a text: "I\'m thirsty!", "Door open!", "Engine hot!" 📱 That is the <b>Internet of Things</b> (IoT).',
        'Millions of tiny gadgets talking at once need a giant, super-organized post office. On AWS that is <b>IoT Core</b>: it receives every message and sends it to the right place. ✉️',
        'Some gadgets live far away with bad internet, like on a farm. So you put a small "brain" nearby that can think on its own. That is <b>edge computing</b>. 🏠'],
      k: 'IoT = things with sensors that send data up and get commands down; AWS is the post office and the brain.',
      sketch: 'farm', cap: 'Every plant can text the farmer.'
    },
    lab: 'Watch sensors report in, a dry field switch on the sprinkler, a tractor catch up through its device shadow, a gateway think at the edge and a fake device get rejected.',
    svcs: [
      { n: 'IoT Core', f: 'AWS IoT Core', e: '📡', cat: 'IoT', kid: 'A giant post office for messages from billions of gadgets.', pro: 'Managed cloud gateway for devices: MQTT/HTTPS/WebSockets messaging, per-device X.509 certificates and policies, device shadows, and a rules engine that routes messages to other AWS services with SQL.', use: ['Collect sensor data', 'Send commands to devices', 'Fleet messaging'], talks: ['Lambda', 'Timestream', 'S3', 'Kinesis', 'IoT Device Defender'], ex: 'A smart thermostat publishes the room temperature every minute and receives "set to 21°C".' },
      { n: 'Greengrass', f: 'AWS IoT Greengrass', e: '🌿', cat: 'IoT', kid: 'A little brain that lives next to the gadgets.', pro: 'Edge runtime for gateways and devices: run Lambda functions, containers and ML models locally, act while offline, sync with the cloud and deploy updates remotely.', use: ['Factories with slow links', 'Local ML on video', 'Filter data before upload'], talks: ['IoT Core', 'SageMaker AI', 'S3'], ex: 'A camera gateway spots defects on a production line in 20 ms, even if the internet is down.' },
      { n: 'IoT Device Management', f: 'AWS IoT Device Management', e: '🗂️', cat: 'IoT', kid: 'A big notebook to find, group and update all your gadgets.', pro: 'Register devices in bulk, organize them into groups, search the fleet, and run jobs such as over-the-air firmware updates in controlled waves.', use: ['Over-the-air updates', 'Fleet search', 'Remote reboot'], talks: ['IoT Core', 'S3'], ex: 'New firmware rolls out to 1% of doorbells, then 10%, then everyone.' },
      { n: 'IoT Device Defender', f: 'AWS IoT Device Defender', e: '🛡️', cat: 'IoT', kid: 'A guard dog that barks when a gadget acts strangely.', pro: 'Audits device and IoT settings against best practices and detects anomalies (unusual message rates, ports, destinations), with alerts and mitigation actions.', use: ['Spot hacked devices', 'Audit certificates & policies'], talks: ['IoT Core', 'SNS', 'CloudWatch'], ex: 'A smart plug suddenly sends 100× more data than usual, so it is quarantined.' },
      { n: 'IoT SiteWise', f: 'AWS IoT SiteWise', e: '🏭', cat: 'IoT', kid: 'Keeps track of every machine in a factory.', pro: 'Collects, models and monitors industrial equipment data (pumps, lines, plants) with asset models, computed metrics like efficiency and ready-made dashboards.', use: ['Factory dashboards', 'Equipment efficiency', 'Predictive maintenance'], talks: ['Greengrass', 'S3', 'SageMaker AI'], ex: 'A brewery sees each bottling line\'s speed and downtime on one screen.' },
      { n: 'Kinesis Video Streams', f: 'Amazon Kinesis Video Streams', e: '📹', cat: 'IoT', kid: 'A pipe that carries live video from cameras to the cloud.', pro: 'Securely ingest, store and play back video from millions of devices; feed it to ML for analysis; supports WebRTC for live two-way video.', use: ['Security cameras', 'Baby monitors', 'Video ML analysis'], talks: ['Rekognition', 'SageMaker AI', 'Lambda'], ex: 'A doorbell streams video so you can see and talk to the delivery person.' },
      { n: 'FreeRTOS', f: 'FreeRTOS', e: '🔩', cat: 'IoT', kid: 'A tiny operating system for the tiniest chips.', pro: 'Open-source real-time operating system for microcontrollers, with libraries to connect securely to AWS IoT and receive over-the-air updates.', use: ['Battery-powered sensors', 'Smart appliances'], talks: ['IoT Core', 'IoT Device Management'], ex: 'A $2 chip inside a smart light bulb runs FreeRTOS and talks to IoT Core.' },
      { n: 'Wavelength', f: 'AWS Wavelength', e: '📶', cat: 'Infrastructure', kid: 'Tiny AWS rooms inside phone networks, super close to your phone.', pro: 'AWS compute and storage embedded in telecom 5G networks, so mobile apps reach servers with single-digit-millisecond latency without leaving the carrier network.', use: ['Cloud gaming', 'Live video', 'Connected cars'], talks: ['EC2', 'VPC'], ex: 'A multiplayer phone game runs its match server inside the 5G network.' }
    ],
    blocks: [
      {
        t: 'flow', title: 'The IoT loop', items: [
          { e: '🌡️', h: 'Sense', p: 'A sensor measures soil, heat, speed or location.', c: 'teal' },
          { e: '✉️', h: 'Send', p: 'It publishes a small MQTT message to IoT Core.', c: 'blue' },
          { e: '🔀', h: 'Route', p: 'Rules (SQL) send each message to the right service.', c: 'green' },
          { e: '🗄️', h: 'Store & analyze', p: 'Time-series DB, S3 data lake, dashboards, ML.', c: 'purple' },
          { e: '🤔', h: 'Decide', p: 'A rule or Lambda function spots a problem.', c: 'orange' },
          { e: '💦', h: 'Act', p: 'A command goes back down: open the valve!', c: 'pink' }
        ]
      },
      {
        t: 'table', title: 'Why devices speak MQTT', c: 'teal', head: ['', '📮 MQTT', '🌐 HTTP'], rows: [
          ['Connection', 'Stays open, messages both ways', 'A new request each time'],
          ['Message overhead', 'Tiny (header can be 2 bytes)', 'Often hundreds of bytes'],
          ['Cloud ➜ device', 'Easy: the device subscribes to a topic', 'The device must keep asking (polling)'],
          ['Battery & data', 'Very light', 'Heavier'],
          ['Style', 'Publish / subscribe, many-to-many', 'Request / response, one-to-one']
        ]
      },
      {
        t: 'cards', title: 'Where IoT shows up', items: [
          { e: '🏠', h: 'Smart homes', p: 'Lights, locks, thermostats and doorbells.', c: 'yellow' },
          { e: '🏭', h: 'Factories', p: 'Spot a failing machine before it breaks.', c: 'orange' },
          { e: '🌾', h: 'Farms', p: 'Water only the fields that are thirsty.', c: 'green' },
          { e: '🚗', h: 'Cars & fleets', p: 'Track trucks, update car software over the air.', c: 'blue' },
          { e: '⌚', h: 'Health', p: 'Wearables that watch heart rate and sleep.', c: 'pink' },
          { e: '🏙️', h: 'Cities', p: 'Smart parking, streetlights and bins.', c: 'teal' },
          { e: '⚡', h: 'Energy', p: 'Smart meters, solar panels and EV chargers.', c: 'purple' },
          { e: '🛒', h: 'Shops', p: 'Fridges that report temperature, shelves that count stock.', c: 'red' }
        ]
      },
      { t: 'callout', e: '⚖️', h: 'Edge or cloud: who decides?', c: 'teal', p: 'Decide at the <b>edge</b> (Greengrass) when you need instant reactions, must work offline, have huge data like video, or data must stay on site. Use the <b>cloud</b> for fleet-wide views, dashboards, long-term storage and training ML models. Most real systems do both.' }
    ],
    best: ['Give every device its <b>own certificate</b>; never share one key across devices.', 'Use <b>least-privilege IoT policies</b>: each device may only use its own topics.', 'Design for <b>bad networks</b>: buffer locally, retry, and use device shadows for commands.', 'Send <b>summaries, not floods</b>: filter and aggregate at the edge to cut cost.', 'Plan <b>over-the-air updates</b> from day one and roll them out in small waves.', 'Turn on <b>Device Defender</b> audits and anomaly alerts.', 'Use a clear <b>topic naming scheme</b> like site/area/device/metric.'],
    dec: [
      { q: 'Process data in the cloud or at the edge?', s: 'Cloud: send everything to IoT Core and process it there. Simplest to build.', c: 'Edge with Greengrass: when you need instant reactions, offline operation or huge data like video.' },
      { q: 'How big should my first IoT system be?', s: 'IoT Core + one rule + Lambda + a time-series DB for one clear use case.', c: 'Industrial sites with thousands of machines: IoT SiteWise asset models, a data lake and ML for predictions.' }
    ],
    quiz: [
      { q: 'Which protocol do most devices use with IoT Core?', o: ['FTP', 'MQTT', 'SMTP', 'Only Bluetooth'], a: 1, why: 'MQTT is tiny, keeps a two-way connection open and loves shaky networks.' },
      { q: 'A tractor is offline when you send it a command. What remembers the command?', o: ['The device shadow', 'CloudFront', 'Glacier', 'A sticky note'], a: 0, why: 'The shadow stores the desired state; the device syncs when it reconnects.' },
      { q: 'Why run Greengrass on a farm gateway?', o: ['To make devices heavier', 'To process locally, react fast and keep working offline', 'To replace certificates', 'To host a website'], a: 1, why: 'Edge computing decides close to the action and sends only summaries to the cloud.' }
    ]
  });

  CH.push({
    id: 'migration', num: 17, short: 'Migration', title: 'Migration & Hybrid Cloud: Moving to AWS', emoji: '🚚', c: 'orange', lvl: 'adv', mins: 12,
    tagline: 'Packing up a data center and moving it to the cloud',
    learn: ['The 7 Rs: seven ways to move an app', 'Moving servers and databases with almost no downtime', 'When a truck beats the internet', 'Hybrid cloud: living in both houses'],
    eli5: {
      p: ['Moving to AWS is like moving house. 🏠➜🏡 First you make a list of everything you own. Some things you pack as they are, some you fix up on the way, and some you throw away.',
        'Huge, heavy furniture (like 80 TB of files) can be faster to send in a truck than to carry one box at a time over the internet. 🚚',
        'And for a while you may live in both houses at once, so you need a good, safe road between them. That is <b>hybrid cloud</b>. 🛣️'],
      k: 'Migration = list everything, pick a strategy per app, copy while it keeps running, then switch over.',
      sketch: 'moving', cap: 'Pack, move, unpack… without closing the shop.'
    },
    lab: 'Discover what you own, lift-and-shift a server, move a live database, ship 80 TB by truck and link both worlds with a private line.',
    svcs: [
      { n: 'MGN', f: 'AWS Application Migration Service', e: '🚚', cat: 'Migration', kid: 'A moving van that copies a whole server to AWS while it keeps working.', pro: 'Rehost ("lift and shift") servers from on-premises or other clouds: continuous block-level replication to low-cost staging, non-disruptive test launches, then cutover to EC2 in minutes.', use: ['Data center exits', 'Move VMs as-is', 'Disaster recovery prep'], talks: ['EC2', 'EBS', 'Migration Hub'], ex: 'A retailer moves 300 virtual machines to EC2 over one weekend cutover.' },
      { n: 'DMS', f: 'AWS Database Migration Service', e: '🔁', cat: 'Migration', kid: 'Moves a database while people are still using it.', pro: 'Migrate and replicate databases: a full load of existing data, then continuous change data capture (CDC) to keep the target in sync. DMS Schema Conversion translates schemas and code between engines (e.g. Oracle ➜ Aurora PostgreSQL).', use: ['Database moves with minimal downtime', 'Change engines', 'Stream changes to a data lake'], talks: ['RDS', 'Aurora', 'S3', 'Redshift'], ex: 'An Oracle database moves to Aurora PostgreSQL with 10 minutes of downtime.' },
      { n: 'Migration Hub', f: 'AWS Migration Hub', e: '🧭', cat: 'Migration', kid: 'The checklist on the fridge that shows what has moved.', pro: 'One place to track application migrations across tools, group servers into applications, get strategy recommendations and orchestrate migration steps.', use: ['Track waves of moves', 'Plan strategies per app'], talks: ['MGN', 'DMS', 'Discovery Service'], ex: 'Leadership sees 42 of 60 apps migrated, 5 in progress and 13 waiting.' },
      { n: 'Discovery Service', f: 'AWS Application Discovery Service', e: '🔍', cat: 'Migration', kid: 'Walks through the old house and writes down everything inside.', pro: 'Collects server specs, utilization and network dependencies from your data center (agent or agentless) to plan migrations and right-size targets.', use: ['Build an inventory', 'Map dependencies', 'Right-size EC2'], talks: ['Migration Hub', 'Migration Evaluator'], ex: 'It reveals that the billing app quietly depends on an old FTP server.' },
      { n: 'Migration Evaluator', f: 'Migration Evaluator', e: '🧮', cat: 'Migration', kid: 'Tells you how much moving will cost and save.', pro: 'Builds a data-driven business case: projected AWS costs from your real usage, right-sizing and licensing options.', use: ['Business case for leadership', 'Compare cost scenarios'], talks: ['Discovery Service', 'Pricing Calculator'], ex: 'The CFO approves the move after seeing a 3-year cost comparison.' },
      { n: 'Snowball', f: 'AWS Snowball Edge (Snow Family)', e: '📦', cat: 'Migration', kid: 'A tough suitcase you fill with data and send to AWS by courier.', pro: 'Rugged, encrypted devices for offline transfer of tens to hundreds of terabytes when networks are too slow, and for compute in remote places. Which Snow devices are offered changes over time, so check current availability.', use: ['Huge one-time transfers', 'Remote sites with no internet'], talks: ['S3', 'DataSync', 'KMS'], ex: 'A film studio ships 200 TB of raw footage instead of uploading for a year.' },
      { n: 'Transfer Family', f: 'AWS Transfer Family', e: '📤', cat: 'Migration', kid: 'An old-style file drop box that secretly saves into S3.', pro: 'Fully managed SFTP, FTPS, FTP and AS2 endpoints in front of S3 or EFS, so partners keep their existing file-transfer tools.', use: ['Partner file exchange', 'Replace old FTP servers'], talks: ['S3', 'EFS', 'Lambda'], ex: 'Banks keep uploading nightly files by SFTP; they land straight in S3 and trigger processing.' }
    ],
    blocks: [
      {
        t: 'cards', title: 'The 7 Rs: seven ways to move an app', cap: 'Pick one per application. Most companies use several.', items: [
          { e: '🚚', h: 'Rehost', p: '"Lift and shift": move it as-is to EC2. Fastest.', c: 'orange' },
          { e: '🔧', h: 'Replatform', p: '"Lift, tinker and shift": e.g. move the database to RDS on the way.', c: 'yellow' },
          { e: '🏗️', h: 'Refactor', p: 'Re-architect for the cloud: containers, serverless, managed services.', c: 'purple' },
          { e: '🛒', h: 'Repurchase', p: 'Drop it and buy a SaaS product instead.', c: 'pink' },
          { e: '🚛', h: 'Relocate', p: 'Move whole VMware environments without changing them.', c: 'teal' },
          { e: '⏸️', h: 'Retain', p: 'Keep it where it is for now (not ready, or recently upgraded).', c: 'blue' },
          { e: '🗑️', h: 'Retire', p: 'Switch it off. Nobody uses it anymore!', c: 'red' }
        ]
      },
      {
        t: 'flow', title: 'A migration journey', items: [
          { e: '🔍', h: 'Assess', p: 'Inventory, dependencies and a business case.', c: 'teal' },
          { e: '🧱', h: 'Mobilize', p: 'Landing zone, skills, security rules and a pilot app.', c: 'yellow' },
          { e: '🚚', h: 'Migrate in waves', p: 'Groups of related apps, each with a tested cutover.', c: 'orange' },
          { e: '🚀', h: 'Modernize', p: 'Right-size, adopt managed services, cut costs.', c: 'green' }
        ]
      },
      {
        t: 'meters', title: 'How long to move 100 TB?', cap: 'Ideal speeds with the line fully used. Real transfers are usually slower.', items: [
          { l: '100 Mbps line', s: 'office internet', v: 100, txt: '≈ 93 days', c: 'red' },
          { l: '1 Gbps line', s: 'good fiber', v: 22, txt: '≈ 9 days', c: 'orange' },
          { l: 'Snowball device', s: 'ship + load', v: 9, txt: '≈ 1 week', c: 'green' },
          { l: '10 Gbps Direct Connect', s: 'private fiber', v: 3, txt: '≈ 1 day', c: 'blue' }
        ]
      },
      {
        t: 'table', title: 'Hybrid connections compared', c: 'orange', head: ['', 'What it is', 'Setup', 'Best for'], rows: [
          ['🔐 Site-to-Site VPN', 'Encrypted tunnel over the internet', 'Minutes', 'Quick start, backup link'],
          ['🛣️ Direct Connect', 'Private fiber line to AWS', 'Weeks', 'Steady speed, big data, lower transfer cost'],
          ['🪄 Storage Gateway', 'Local file/volume/tape interface backed by S3', 'Hours', 'Old apps that save files locally'],
          ['🏢 Outposts', 'Real AWS racks in your building', 'Weeks', 'Very low latency or data that must stay on site']
        ]
      }
    ],
    best: ['Build a <b>business case</b> and a full inventory before moving anything.', 'Set up a secure <b>landing zone</b> (accounts, network, guardrails) first.', 'Start with a <b>low-risk pilot</b> app, then migrate in waves of related apps.', 'Use <b>continuous replication</b> (MGN, DMS with CDC) so cutover downtime is minutes.', 'Always <b>rehearse the cutover</b> and keep a rollback plan.', '<b>Retire</b> what nobody uses: inventories often find forgotten servers.', '<b>Right-size</b> after moving: on-premises servers are usually oversized.', '<b>Move first, improve second</b>, unless the app is being rebuilt anyway.'],
    dec: [
      { q: 'Lift and shift or re-architect?', s: 'Rehost with MGN: the fastest way out of the data center; improve later.', c: 'Refactor to containers or serverless when the app must scale or change a lot anyway.' },
      { q: 'Move data over the network or by device?', s: 'Network (DataSync) for anything that finishes within days.', c: 'Snowball devices for hundreds of TB or slow links, then DataSync for the final changes.' }
    ],
    quiz: [
      { q: 'Copying a server as-is to EC2 is called…', o: ['Refactor', 'Rehost (lift and shift)', 'Retire', 'Repurchase'], a: 1, why: 'Rehost moves the server unchanged. Fast, and you can modernize later.' },
      { q: 'How does DMS keep database downtime low?', o: ['It deletes old data', 'Full load first, then continuous change data capture (CDC)', 'It copies once a year', 'It needs no network'], a: 1, why: 'CDC keeps the new database in sync until the quick switch-over.' },
      { q: '200 TB over a 50 Mbps line. Fastest way to move it?', o: ['Email attachments', 'A Snowball device', 'Wait patiently', 'Print it'], a: 1, why: '200 TB at 50 Mbps takes about a year. Shipping a device takes a week or two.' }
    ]
  });

  CH.sort((a, b) => a.num - b.num);

  /* ---------- A–Z glossary: [term, plain-words meaning, chapter id] ---------- */
  window.GLOSSARY = [
    ['AMI', 'Amazon Machine Image: a ready-made "photo" of a server (operating system + software) you launch EC2 instances from.', 'compute'],
    ['API', 'A menu of requests one program can send to another. Everything in AWS is an API call.', 'cloud'],
    ['ARN', 'Amazon Resource Name: the full, unique address of anything in AWS, like arn:aws:s3:::my-bucket.', 'security'],
    ['Auto Scaling', 'Adding or removing servers automatically as traffic goes up and down.', 'scaling'],
    ['Availability Zone (AZ)', 'One or more separate data centers inside a Region, with their own power and network. Use 2+ for safety.', 'global'],
    ['Bucket', 'A top-level folder in S3 that holds objects (files). Its name is unique worldwide.', 'storage'],
    ['Cache', 'A fast, nearby copy of data so you don\'t fetch it from the slow place every time.', 'database'],
    ['CDN', 'Content Delivery Network: copies of your files on servers near users (CloudFront).', 'network'],
    ['CI/CD', 'Continuous Integration / Continuous Delivery: every code change is built, tested and shipped automatically.', 'devops'],
    ['CIDR', 'A short way to write a range of IP addresses, like 10.0.0.0/16. Smaller number after the slash = bigger range.', 'network'],
    ['Cold start', 'The extra delay when Lambda starts a fresh copy of your function for the first time.', 'serverless'],
    ['Container', 'An app packed with everything it needs, so it runs the same everywhere (ECS, EKS, Fargate).', 'compute'],
    ['Data lake', 'One huge, cheap store (usually S3) for all your raw and processed data in any format.', 'data'],
    ['Data warehouse', 'A database built for fast analysis of big, clean tables (Redshift).', 'data'],
    ['DDoS', 'Distributed Denial of Service: a flood of fake traffic meant to knock a site offline. Shield helps.', 'security'],
    ['DNS', 'The internet\'s phone book: turns names like example.com into IP addresses (Route 53).', 'network'],
    ['Edge location', 'A small AWS site near users that caches content and runs CloudFront and Route 53.', 'global'],
    ['Elasticity', 'Growing and shrinking capacity on demand, and paying only for what you use.', 'cloud'],
    ['Embedding', 'A list of numbers that captures the meaning of text or images, used for search and RAG.', 'ai'],
    ['Encryption at rest', 'Data scrambled while stored on disk, so a stolen disk is useless. KMS manages the keys.', 'security'],
    ['Encryption in transit', 'Data scrambled while traveling over the network, usually with TLS (HTTPS).', 'security'],
    ['Event', 'A small message saying "something happened", e.g. "order placed". Events trigger other services.', 'messaging'],
    ['Failover', 'Automatically switching to a healthy backup when the main thing fails.', 'wellarch'],
    ['Foundation model', 'A large AI model trained on huge amounts of data that can do many tasks (chat, write, summarize).', 'ai'],
    ['Hallucination', 'When an AI model gives a confident answer that is made up.', 'ai'],
    ['Health check', 'A regular "are you OK?" ping; unhealthy targets stop getting traffic.', 'scaling'],
    ['High availability', 'Designing so the app keeps working even when parts fail (e.g. multiple AZs).', 'wellarch'],
    ['Hybrid cloud', 'Running some systems in your own data center and some in AWS, connected together.', 'migration'],
    ['IaC', 'Infrastructure as Code: describing servers, networks and permissions in files instead of clicking.', 'devops'],
    ['IAM role', 'A set of permissions that people or services can "put on" temporarily. No long-lived passwords.', 'security'],
    ['Idempotent', 'Safe to repeat: doing it twice has the same result as doing it once. Vital for retries.', 'messaging'],
    ['Instance', 'One virtual server in EC2.', 'compute'],
    ['IoT', 'Internet of Things: everyday devices with sensors that connect to the internet.', 'iot'],
    ['Latency', 'How long data takes to travel there and back. Lower is snappier.', 'global'],
    ['Least privilege', 'Give each person or service only the permissions they truly need, nothing more.', 'security'],
    ['Load balancer', 'A traffic cop that spreads requests across many healthy servers.', 'scaling'],
    ['MFA', 'Multi-factor authentication: password + a second proof such as a phone app or security key.', 'security'],
    ['Microservices', 'An app split into small services that each do one job and talk over APIs or events.', 'evolution'],
    ['MQTT', 'A tiny publish/subscribe messaging protocol used by IoT devices.', 'iot'],
    ['Multi-AZ', 'Running copies in two or more Availability Zones so one data-center problem doesn\'t stop you.', 'database'],
    ['NAT gateway', 'Lets servers in a private subnet reach the internet (for updates) without being reachable from it.', 'network'],
    ['Object storage', 'Storing whole files with a key and metadata, like S3. Great for photos, backups and data lakes.', 'storage'],
    ['On-Demand', 'Paying for compute by the second or hour with no commitment.', 'cost'],
    ['Policy', 'A JSON document that says who can do which actions on which resources.', 'security'],
    ['Private subnet', 'A subnet with no direct route from the internet. Databases and app servers live here.', 'network'],
    ['Prompt', 'The instructions and question you give a generative AI model.', 'ai'],
    ['Public subnet', 'A subnet with a route to an internet gateway. Load balancers and NAT gateways live here.', 'network'],
    ['Queue', 'A waiting line for messages, so producers and workers don\'t have to work at the same speed (SQS).', 'messaging'],
    ['RAG', 'Retrieval-Augmented Generation: look up relevant documents first, then let the AI answer using them.', 'ai'],
    ['Read replica', 'A read-only copy of a database that takes read traffic off the main one.', 'database'],
    ['Region', 'A geographic area (like Frankfurt or Tokyo) with several Availability Zones.', 'global'],
    ['Root user', 'The all-powerful login created with an AWS account. Protect it with MFA and don\'t use it daily.', 'security'],
    ['RPO / RTO', 'Recovery Point Objective (how much data you can lose) and Recovery Time Objective (how long you can be down).', 'wellarch'],
    ['SaaS', 'Software as a Service: finished software you just use, like web email.', 'cloud'],
    ['Serverless', 'You run code or use services without managing servers; you pay per use (Lambda, DynamoDB).', 'serverless'],
    ['Shared responsibility', 'AWS secures the cloud itself; you secure what you put in it (data, access, settings).', 'security'],
    ['Snapshot', 'A point-in-time backup of a disk or database.', 'storage'],
    ['Spot Instance', 'Spare EC2 capacity at a big discount that AWS can take back with a 2-minute warning.', 'cost'],
    ['SLA', 'Service Level Agreement: the uptime a service promises, like 99.99%.', 'wellarch'],
    ['Subnet', 'A slice of a VPC\'s IP range that lives in one Availability Zone.', 'network'],
    ['Tag', 'A label (key = value) on a resource, like team = payments. Used for costs and automation.', 'cost'],
    ['Throughput', 'How much work or data gets through per second.', 'scaling'],
    ['Token', 'A small chunk of text an AI model reads or writes; AI usage is often billed per token.', 'ai'],
    ['TTL', 'Time To Live: how long something may be cached or kept before it expires.', 'network'],
    ['VPC', 'Virtual Private Cloud: your own private, fenced-off network inside AWS.', 'network'],
    ['Well-Architected', 'AWS\'s framework of six pillars for building good systems: operations, security, reliability, performance, cost, sustainability.', 'wellarch']
  ];
})();
