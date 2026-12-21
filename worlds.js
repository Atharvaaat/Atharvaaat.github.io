/* What each planet looks like and how it is explained to someone who has never heard of it.
   as     the everyday comparison        plain  two or three sentences without jargon
   pairs  [on Earth, on this planet]     turn   one small decision for the visitor
   refs   [title, who, link, why read]   look   surface, colours and companions of the planet */
window.ATHARVA_WORLDS = {
  agentic: {
    as: 'A small team with a good manager',
    plain: 'A chatbot talks. An agent does things: you give it a goal, and it plans, uses tools, looks at what happened and tries again. Put several together, each with one clear job, and they finish work that none of them could manage alone.',
    pairs: [
      ['A manager splits a project into tasks.', 'An orchestrator breaks your goal into small steps.'],
      ['Each specialist brings their own tools.', 'Each agent gets only the tools its job needs.'],
      ['A colleague reads it before it goes out.', 'A critic agent looks for mistakes before you see the answer.']
    ],
    turn: { q: 'Your travel agent (the AI kind) is about to pay for a flight on the wrong day. What catches it?', opts: [
      ['A smarter model', false, 'It helps, but smart models still slip now and then. You want something that catches the slip.'],
      ['A second agent that checks before paying', true, 'Yes. Giving one agent the work and another the checking is the main reason to use more than one.'],
      ['A longer instruction', false, 'Long instructions get forgotten halfway. Smaller jobs with a check at the end hold up better.']
    ] },
    refs: [
      ['Building effective agents', 'Anthropic', 'https://www.anthropic.com/research/building-effective-agents', 'The clearest short read on when agents help and when a simpler program is enough.'],
      ['AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation', 'Wu et al., 2023', 'https://arxiv.org/abs/2308.08155', 'The paper behind the framework I build agents with.']
    ],
    look: { type: 0, c: ['#2A1608', '#8A4B1F', '#F0A63C', '#FFD98A'], atm: '#FFB85C', seed: 3, R: 2.3, night: '#FFC56B', clouds: 0.35, extra: 'moons' }
  },
  llm: {
    as: 'A brilliant guest who needs a translator and a schedule',
    plain: 'Language models are clever and a little unreliable. They get busy, they cost money by the word, and every company’s model expects to be spoken to differently. LLM engineering is everything around the model that turns it into something you can depend on.',
    pairs: [
      ['An interpreter lets you speak one language abroad.', 'An adapter rewrites one request for each provider’s model.'],
      ['If one taxi company is full, you ring another.', 'If one provider is busy, the router tries the next.'],
      ['A receptionist screens what comes in.', 'Guardrails check what goes to the model and what comes out.']
    ],
    turn: { q: 'It is 9 am and your AI provider replies “too many requests”. Your customer is waiting. What should happen?', opts: [
      ['Show an error', false, 'Honest, but the customer pays for a problem that was not theirs.'],
      ['Quietly send it to another provider', true, 'Right. That is fallback, and with one gateway in front the app never notices the switch.'],
      ['Keep retrying the same one', false, 'It is already overloaded. Hammering it makes the queue longer for everyone.']
    ] },
    refs: [
      ['Attention Is All You Need', 'Vaswani et al., 2017', 'https://arxiv.org/abs/1706.03762', 'The paper that introduced the transformer, the design behind today’s language models.'],
      ['Efficient Memory Management for LLM Serving with PagedAttention', 'Kwon et al., 2023', 'https://arxiv.org/abs/2309.06180', 'How vLLM serves many people at once from the same graphics card.'],
      ['AAT Gateway', 'My code', 'https://github.com/Atharvaaat/AAT-Gateway', 'One endpoint in front of many model providers, with routing and failover.']
    ],
    look: { type: 1, c: ['#5B1E3F', '#C4473A', '#F59B4C', '#FFE3B0'], atm: '#FF9E6B', seed: 7, R: 3.1, clouds: 0, ring: null }
  },
  a2a: {
    as: 'Two strangers with business cards',
    plain: 'Agents made by different companies cannot normally talk to each other. A2A is a shared set of manners: how to introduce yourself, how to ask for something, and how to say “still working on it”.',
    pairs: [
      ['A business card says who you are and what you do.', 'An Agent Card lists an agent’s skills and address.'],
      ['You leave a job with someone and get a ticket.', 'A message creates a task with its own number.'],
      ['“It’s ready” or “I need one more detail.”', 'Tasks report working, input-required or completed.']
    ],
    turn: { q: 'Your agent needs help from one it has never met. What should it ask for first?', opts: [
      ['Its source code', false, 'It does not need to know how the other agent works inside, and the owner would never share it.'],
      ['Its Agent Card', true, 'Exactly. The card says what it can do, where to reach it and how to prove who you are.'],
      ['Its password', false, 'Never. The card says which kind of login is needed, and each side keeps its own secrets.']
    ] },
    refs: [
      ['A2A Protocol', 'Official site and specification', 'https://a2a-protocol.org/latest/', 'Start with the overview, then read the specification.'],
      ['Google Cloud donates A2A to Linux Foundation', 'Google Developers Blog, 2025', 'https://developers.googleblog.com/en/google-cloud-donates-a2a-to-linux-foundation/', 'Why the protocol now belongs to a neutral foundation.'],
      ['a2aproject', 'GitHub', 'https://github.com/a2aproject', 'Official code for Python, JavaScript, Java and more.']
    ],
    look: { type: 9, c: ['#3B0F3D', '#8E2A6B', '#F06C9B', '#FFD0C2'], atm: '#FF8FB8', seed: 12, R: 1.7, night: '#FFD0C2', clouds: 0.3, extra: 'twin' }
  },
  rag: {
    as: 'An open-book exam',
    plain: 'Ask an AI about your company’s leave policy and it may guess, because it never read the policy. RAG lets it look things up first. It finds the right page, reads it, then answers and shows you where it looked.',
    pairs: [
      ['You may bring the textbook.', 'The model may search your documents.'],
      ['You flip to the right page before writing.', 'A retriever finds the few passages that matter.'],
      ['You note the page number.', 'The answer links back to its source.']
    ],
    turn: { q: 'The question is not covered anywhere in your documents. What should the AI say?', opts: [
      ['Its best guess', false, 'That is how confident nonsense happens. People act on guesses that sound certain.'],
      ['“I could not find that in the documents”', true, 'Yes. Admitting a gap is a feature. It is what makes the other answers worth trusting.'],
      ['Nothing at all', false, 'Silence leaves people wondering whether it broke. Say what was searched and what was missing.']
    ] },
    refs: [
      ['Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', 'Lewis et al., 2020', 'https://arxiv.org/abs/2005.11401', 'The paper that gave RAG its name.'],
      ['Sentence Transformers', 'Documentation', 'https://www.sbert.net', 'A practical library for the searching half of RAG.']
    ],
    look: { type: 9, c: ['#052B3A', '#0B7C86', '#3FD1B5', '#F5E2A8'], atm: '#6BE8E0', seed: 21, R: 2.4, night: '#FFE7A3', clouds: 0.7 }
  },
  embed: {
    as: 'A map where similar things are neighbours',
    plain: 'Computers match letters, not meaning, so “cheap flights” and “budget airfare” look unrelated to them. An embedding gives every sentence a position on a map of meaning. Things that mean the same land close together.',
    pairs: [
      ['In a market, all the fruit stalls stand together.', 'Sentences about one subject sit in one region.'],
      ['Two addresses tell you how far apart they are.', 'Two sets of numbers tell you how alike two sentences are.'],
      ['Both people need the same map.', 'Questions and documents must use the same model.']
    ],
    turn: { q: 'Someone searches for “my laptop won’t turn on”. Which document should sit closest?', opts: [
      ['“Turn on dark mode on your laptop”', false, 'It shares the most words, but the meaning is different. Keyword search would fall for this one.'],
      ['“Fixing a computer with no power”', true, 'Right. Hardly a word in common, and it is exactly what the person needs.'],
      ['“Laptop price list”', false, 'Same object, different need. On the map it sits in another neighbourhood.']
    ] },
    refs: [
      ['Sentence-BERT', 'Reimers and Gurevych, 2019', 'https://arxiv.org/abs/1908.10084', 'How to turn whole sentences into comparable positions.'],
      ['Sentence Transformers', 'Documentation', 'https://www.sbert.net', 'Try it yourself in a few lines of Python.']
    ],
    look: { type: 3, c: ['#0E3B52', '#1E8FA8', '#9BE3C3', '#F7C96B'], atm: '#8FE6EA', seed: 5, R: 2.0, clouds: 0, extra: 'points' }
  },
  vector: {
    as: 'Finding a house by motorway, then street, then door',
    plain: 'Once a million sentences have a place on the map, you need to find the nearest one fast. Checking all of them takes too long. A vector database keeps express routes: big jumps first, then smaller ones, then the exact door.',
    pairs: [
      ['Take the motorway to the right city.', 'The top layer makes long jumps between a few points.'],
      ['Then the main road, then the side street.', 'Each layer below has more points and shorter hops.'],
      ['Stop at a house that is close enough.', 'It returns a very near match, almost always the nearest.']
    ],
    turn: { q: 'You can have the perfect match in ten seconds, or a nearly perfect one straight away. For a search box, which wins?', opts: [
      ['Perfect, in ten seconds', false, 'People leave long before that. Exact search still has its place, for small or critical sets.'],
      ['Nearly perfect, straight away', true, 'Yes. That trade has a name, approximate nearest neighbour, and it powers most modern search.']
    ] },
    refs: [
      ['Efficient and robust approximate nearest neighbor search using HNSW graphs', 'Malkov and Yashunin, 2016', 'https://arxiv.org/abs/1603.09320', 'The algorithm running in the diagram on this page.'],
      ['Hierarchical navigable small world', 'Wikipedia', 'https://en.wikipedia.org/wiki/Hierarchical_navigable_small_world', 'A shorter explanation if the paper is too much.']
    ],
    look: { type: 10, c: ['#0A2F4F', '#2D7FB8', '#8ED8F2', '#F2FBFF'], atm: '#A9E8FF', seed: 9, R: 1.8, clouds: 0, extra: 'crystals' }
  },
  gateway: {
    as: 'The front desk of a large hotel',
    plain: 'Big apps are really dozens of small services. Without a front desk, every service would need its own guard, its own guest list and its own directions. A gateway is the one door everyone uses, so the rules live in one place.',
    pairs: [
      ['Reception checks your booking.', 'The gateway checks who you are.'],
      ['It tells you which floor to go to.', 'It sends the request to the right service.'],
      ['It stops one guest taking every towel.', 'Rate limits stop one caller using everything.']
    ],
    turn: { q: 'You are the gate. A visitor has a genuine pass but wants to delete someone else’s work. Do you let them through?', opts: [
      ['Yes, the pass is genuine', false, 'A pass proves who they are. It says nothing about what they may delete.'],
      ['No, being known is not being allowed', true, 'Right. Two separate checks, both at the door, before anything behind it is touched.']
    ] },
    refs: [
      ['Pattern: API Gateway', 'microservices.io', 'https://microservices.io/patterns/apigateway.html', 'The classic description, with its benefits and drawbacks.'],
      ['AAT Gateway', 'My code', 'https://github.com/Atharvaaat/AAT-Gateway', 'My own gateway, built for AI models instead of web services.']
    ],
    look: { type: 2, c: ['#3A0F1C', '#9E2F2B', '#F0735A', '#FFC9A3'], atm: '#FF8E78', seed: 15, R: 2.4, clouds: 0.15, extra: 'gate' }
  },
  apisix: {
    as: 'Airport security, one station at a time',
    plain: 'Apache APISIX is a ready-made gateway you assemble from small parts called plugins. Each request walks past the stations you chose: check the key, check permission, count the visits, then on to the plane. You can rearrange the stations without closing the airport.',
    pairs: [
      ['Passport, then scanner, then gate.', 'Plugins run in a fixed order on every request.'],
      ['Crew and passengers use different lanes.', 'Agents use API keys, people use a login.'],
      ['Staff open a new lane during the rush.', 'Routes and plugins change while it is running.']
    ],
    turn: { q: 'A broken script sends 10,000 requests a minute. Where should it be stopped?', opts: [
      ['At the gateway', true, 'Yes. One plugin counts requests per caller and turns the rest away before they cost anything.'],
      ['Inside each service', false, 'By then every service is already busy saying no. Stop it at the door.'],
      ['By phoning the developer', false, 'Do that as well. The limit buys you the time to make the call.']
    ] },
    refs: [
      ['Set up single sign-on with Keycloak', 'Apache APISIX docs', 'https://apisix.apache.org/docs/apisix/tutorials/keycloak-oidc/', 'The exact pairing I use, step by step.'],
      ['openid-connect plugin', 'Apache APISIX docs', 'https://apisix.apache.org/docs/apisix/plugins/openid-connect/', 'Reference for the login station.'],
      ['Secure APIs with Keycloak and APISIX', 'Apache APISIX blog', 'https://apisix.apache.org/blog/2022/07/06/use-keycloak-with-api-gateway-to-secure-apis/', 'The same idea told as a story, with diagrams.']
    ],
    look: { type: 2, c: ['#47160F', '#B8452A', '#E98B4E', '#F9DDAE'], atm: '#FFB088', seed: 31, R: 1.6, clouds: 0.05, ring: ['#F0A070', '#7A3020', 1.45, 2.0] }
  },
  auth: {
    as: 'Your passport and your boarding pass',
    plain: 'Two questions sound alike and are not. “Who are you?” is authentication. “What may you do?” is authorization. A passport proves the first. Only a boarding pass answers the second, and only for one flight.',
    pairs: [
      ['Your passport proves who you are.', 'A signed token proves the user’s identity.'],
      ['Your boarding pass names one flight.', 'A permission names one action on one thing.'],
      ['Passports expire on purpose.', 'Tokens last minutes, so a stolen one is soon useless.']
    ],
    turn: { q: 'Alice signs in correctly and is refused when she opens the salary file. Did something break?', opts: [
      ['Yes, her login failed', false, 'Her login worked. The system knows precisely who she is.'],
      ['No, that is the system working', true, 'Right. Authentication said “this is Alice”. Authorization said “Alice may not read this”.']
    ] },
    refs: [
      ['Authentication in a microservice architecture', 'microservices.io, 2025', 'https://microservices.io/post/architecture/2025/05/28/microservices-authn-authz-part-2-authentication.html', 'Where each check belongs when there are many services.'],
      ['RFC 7636: Proof Key for Code Exchange', 'IETF, 2015', 'https://www.rfc-editor.org/rfc/rfc7636', 'The standard that keeps app logins from being intercepted.']
    ],
    look: { type: 7, c: ['#1C2C55', '#CFE4FF', '#E0402F', '#FFB45C'], atm: '#FFA79A', seed: 18, R: 1.9, clouds: 0, glow: 1 }
  },
  keycloak: {
    as: 'The passport office',
    plain: 'Building your own login is risky, and nobody thanks you for it. Keycloak does it for you. It signs people in once, checks the second factor, and hands out passes that every other app can verify for itself.',
    pairs: [
      ['One office issues passports for the whole country.', 'One sign-in works across all your apps.'],
      ['Shops do not keep a copy of your passport.', 'Apps never see your password.'],
      ['The hologram proves it is real.', 'A digital signature proves the pass was not forged.']
    ],
    turn: { q: 'An app asks for your company password on its own page, not on the login page you know. What now?', opts: [
      ['Type it in, the app looks fine', false, 'Then that app holds your password, along with anyone who breaks into it.'],
      ['Go to the real login page instead', true, 'Yes. Only the passport office should ever see your papers. Apps should send you there.']
    ] },
    refs: [
      ['Keycloak guides', 'Keycloak project', 'https://www.keycloak.org/guides', 'From the first run to a production setup.'],
      ['How to integrate Keycloak with Apache APISIX', 'Keycloak blog, 2021', 'https://www.keycloak.org/2021/12/apisix', 'Keycloak’s own account of the pairing I use.'],
      ['RFC 7636: Proof Key for Code Exchange', 'IETF, 2015', 'https://www.rfc-editor.org/rfc/rfc7636', 'The “code and verifier” steps in the diagram above.']
    ],
    look: { type: 8, c: ['#1E2440', '#5C6A94', '#C3CDE6', '#FF7A66'], atm: '#FF9C8A', seed: 26, R: 1.7, clouds: 0, glow: 1, extra: 'shield' }
  },
  fga: {
    as: 'Sharing a photo album',
    plain: 'You share an album with family. Your cousin can look but not delete. Your sister can add photos. Nobody wrote a rulebook, because it follows from who is connected to what. OpenFGA lets software think about permission the same way.',
    pairs: [
      ['“She is in the family group.”', 'alice is a member of team:research.'],
      ['“The family can add photos.”', 'Members of that team can edit the agent.'],
      ['So she can add photos.', 'So alice can run it. The answer is found by following the links.']
    ],
    turn: { q: 'Bob leaves the research team. What has to change for him to lose access to its 400 agents?', opts: [
      ['400 permission lists', false, 'That is the old way, and sooner or later somebody misses one.'],
      ['One link: Bob is no longer a member', true, 'Yes. Cut one link and everything that depended on it goes too.']
    ] },
    refs: [
      ['What is Google Zanzibar?', 'OpenFGA docs', 'https://openfga.dev/docs/learn/zanzibar', 'Where the idea comes from and how OpenFGA uses it.'],
      ['Zanzibar: Google’s Consistent, Global Authorization System', 'Pang et al., USENIX ATC 2019', 'https://www.usenix.org/conference/atc19/presentation/pang', 'The system that decides who can see what in Drive, Photos and YouTube.']
    ],
    look: { type: 4, c: ['#1A0B1F', '#4A1838', '#FF6F61', '#FFD2A6'], atm: '#FF7F70', seed: 40, R: 2.1, clouds: 0, glow: 1 }
  },
  distributed: {
    as: 'A kitchen with many cooks',
    plain: 'One cook can only make so many dinners, and if they fall ill nobody eats. Many cooks can serve a city, as long as someone hands out orders, notices when a cook goes missing, and passes that order to someone else.',
    pairs: [
      ['The head chef calls out orders.', 'A scheduler places tasks on free machines.'],
      ['A cook drops a plate, another remakes it.', 'A lost task is simply run again elsewhere.'],
      ['Finished plates go on one counter.', 'Results land in a store everyone can read.']
    ],
    turn: { q: 'One machine in four goes silent halfway through a job. What does a good system do?', opts: [
      ['Start everything again', false, 'Three quarters of the work was fine. Only the missing part needs redoing.'],
      ['Give its share to another machine', true, 'Yes. Broken machines are expected here, so recovering is part of the plan.'],
      ['Wait for it to come back', false, 'It might never. A time limit turns silence into a decision.']
    ] },
    refs: [
      ['The Raft consensus algorithm', 'raft.github.io', 'https://raft.github.io/', 'Play with five servers that must agree. Switch one off and see what the others do.'],
      ['Ray: A Distributed Framework for Emerging AI Applications', 'Moritz et al., 2017', 'https://arxiv.org/abs/1712.05889', 'The system I use to spread AI work over many machines.']
    ],
    look: { type: 6, c: ['#1C1733', '#453B78', '#7F8CFF', '#FFB060'], atm: '#9DA8FF', seed: 44, R: 2.4, clouds: 0, glow: 1, extra: 'shards' }
  },
  ray: {
    as: 'Checkout counters that open by themselves',
    plain: 'At a supermarket, more counters open when the queue grows and close when it is quiet. Ray Serve does that for AI. Write one worker and it runs as many copies as the crowd needs.',
    pairs: [
      ['One counter, one cashier.', 'One replica: a running copy of your code.'],
      ['The queue grows, so another counter opens.', 'More waiting requests, so more replicas start.'],
      ['The new till is tried on one lane first.', 'Version 2 runs beside version 1 until it is trusted.']
    ],
    turn: { q: 'It is 3 am and nobody is using your AI. How many copies should be running?', opts: [
      ['The same as at noon', false, 'You would be paying for empty counters all night.'],
      ['Very few', true, 'Right. Shrink when it is quiet, grow when it is busy. Graphics cards are expensive to leave idle.']
    ] },
    refs: [
      ['Ray Serve: key concepts', 'Ray docs', 'https://docs.ray.io/en/latest/serve/key-concepts.html', 'Deployments, replicas and handles explained by the people who make it.'],
      ['Getting started with KubeRay', 'Ray docs', 'https://docs.ray.io/en/latest/cluster/kubernetes/getting-started.html', 'How Ray runs on Kubernetes, which is how I run it.'],
      ['Ray: A Distributed Framework for Emerging AI Applications', 'Moritz et al., 2017', 'https://arxiv.org/abs/1712.05889', 'The original paper.']
    ],
    look: { type: 1, c: ['#1B2260', '#4457C9', '#94A7FF', '#E8EBFF'], atm: '#9FB0FF', seed: 50, R: 2.6, clouds: 0, ring: ['#C4CEFF', '#3A4699', 1.4, 2.35], extra: 'replicas' }
  },
  k8s: {
    as: 'A thermostat for software',
    plain: 'You do not tell a thermostat when to switch the heating on. You say “21 degrees” and it keeps checking. Kubernetes works the same way: you say “three copies, always”, and it keeps the world matching that sentence.',
    pairs: [
      ['You set 21 degrees.', 'You declare three copies of an app.'],
      ['A window opens and the room cools.', 'A machine fails and one copy disappears.'],
      ['The heating comes on without being asked.', 'A new copy starts without being asked.']
    ],
    turn: { q: 'You asked for three copies. One crashes while you are asleep. Who fixes it?', opts: [
      ['You, when the phone rings', false, 'That was the old life. The whole point is that you sleep through it.'],
      ['The control loop', true, 'Yes. It saw two where you asked for three, and started another.']
    ] },
    refs: [
      ['Controllers', 'Kubernetes docs', 'https://kubernetes.io/docs/concepts/architecture/controller/', 'The thermostat comparison comes from here. It is a short page.'],
      ['Kubernetes controllers: the basics', 'CNCF blog, 2020', 'https://cncf.io/blog/2020/10/30/kubernetes-controllers-basics', 'The common controllers and what each one looks after.'],
      ['Getting started with KubeRay', 'Ray docs', 'https://docs.ray.io/en/latest/cluster/kubernetes/getting-started.html', 'Teaching Kubernetes to look after Ray clusters.']
    ],
    look: { type: 0, c: ['#0B1E5B', '#1F4FC4', '#5E86E8', '#DDE8FF'], atm: '#8FB4FF', seed: 61, R: 2.2, night: '#CFE0FF', clouds: 0.6, extra: 'containers' }
  },
  python: {
    as: 'A waiter who never stands still',
    plain: 'A good waiter does not stand beside your table until the soup is ready. They take the next order. AI software spends most of its time waiting for something else to answer, so I write Python that serves other tables in the meantime.',
    pairs: [
      ['One waiter, many tables.', 'One event loop, many requests.'],
      ['The order goes in and they move on.', 'await: ask, then do something else.'],
      ['The bell rings and they come back.', 'The reply arrives and the work continues.']
    ],
    turn: { q: 'One customer asks the waiter to peel 500 potatoes. What happens to the other tables?', opts: [
      ['Nothing, waiters can do both', false, 'Peeling is not waiting. With both hands busy, every table is stuck.'],
      ['Everyone waits, so send it to the kitchen', true, 'Yes. Heavy work goes to other processes, or to Ray, and the waiter keeps moving.']
    ] },
    refs: [
      ['Concurrency and async / await', 'FastAPI docs', 'https://fastapi.tiangolo.com/async/', 'Explains the idea with burgers. The friendliest introduction there is.'],
      ['A conceptual overview of asyncio', 'Python docs', 'https://docs.python.org/3/howto/a-conceptual-overview-of-asyncio.html', 'The next step: what the event loop is really doing.']
    ],
    look: { type: 0, c: ['#0B3B2E', '#2E7D3E', '#A9D65C', '#F1F3C4'], atm: '#C9F07A', seed: 77, R: 2.0, night: '#E9FFB0', clouds: 0.8 }
  }
};
