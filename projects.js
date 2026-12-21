/* My GitHub projects and the plain profile used by the professional view. ASCII only: typographic marks are written as escapes. */
window.ATHARVA = window.ATHARVA || {};

window.ATHARVA.CONTACT = {
  email: 'atharvatakleaat@gmail.com',
  phone: '+91 98330 43574',
  phoneHref: '+919833043574',
  github: 'https://github.com/Atharvaaat',
  githubLabel: 'github.com/Atharvaaat',
  linkedin: 'https://in.linkedin.com/in/atharva-takle-328037252',
  linkedinLabel: 'linkedin.com/in/atharva-takle'
};

window.ATHARVA.RESUME = 'resume.pdf';

window.ATHARVA.EXPERIENCE = [
  { role: 'Associate Data Scientist', org: 'DSW (Data Science Wizards)', place: 'Thane, Maharashtra', kind: 'Full-time', from: 'Feb 2025', to: 'Present' },
  { role: 'Data Science Intern', org: 'DSW (Data Science Wizards)', place: 'Thane, Maharashtra', kind: 'Internship, on-site', from: 'Jul 2024', to: 'Feb 2025' }
];

window.ATHARVA.EDUCATION = [
  { degree: 'Bachelor of Engineering, Information Technology', school: 'A. P. Shah Institute of Technology, Thane', from: '2021', to: '2024' }
];

window.ATHARVA.CERTS = [
  { name: 'Zero Trust Certified Associate (ZTCA)', issuer: 'Zscaler', date: 'Apr 2024', note: 'Valid until Apr 2027' },
  { name: 'AWS Academy Graduate: Data Analytics', issuer: 'Amazon Web Services', date: 'Jun 2023' },
  { name: 'AWS Academy Graduate: Cloud Architecting', issuer: 'Amazon Web Services', date: 'Oct 2022' },
  { name: 'AWS Academy Graduate: Cloud Foundations', issuer: 'Amazon Web Services', date: 'Jun 2022' },
  { name: 'CCNA: Introduction to Networks', issuer: 'Cisco', date: 'Apr 2022' }
];

window.ATHARVA.PROJECTS = [
  {
    id: 'aat-gateway',
    name: 'AAT Gateway',
    repo: 'Atharvaaat/AAT-Gateway',
    tagline: 'One OpenAI-compatible endpoint in front of every AI source I use.',
    stack: ['Python', 'FastAPI', 'PostgreSQL 16', 'Valkey', 'React', 'TypeScript', 'Docker Compose'],
    why: 'Every AI provider speaks a slightly different dialect. OpenAI, Anthropic, Gemini, Ollama, vLLM and hosted chatbots each want their own client, their own keys and their own error handling, and nothing gives you one view of what is being called, what it costs and what is failing. I built AAT Gateway so an application talks to one interface and the gateway deals with everyone else.',
    how: 'Applications call a single POST /v1/chat/completions endpoint. The gateway resolves the request to a target through a routing group (priority, weighted or round-robin), translates it into the provider\u2019s native API, streams the answer back in OpenAI format and records usage. If the upstream returns a 5xx, times out or rate-limits with a 429, it fails over to the next target on its own. PostgreSQL is the system of record for providers, connectors, targets, keys and request logs; Valkey handles caching, sliding-window rate limits and health checks.',
    points: [
      'Connectors for OpenAI, Anthropic Messages, Gemini, Ollama (with automatic model discovery), OpenRouter, vLLM and custom or documentation chatbots.',
      'A discovery inspector that takes a URL and detects Mintlify, GitBook, Intercom, Zendesk or OpenAI-compatible endpoints behind it, with citations normalised.',
      'A React and TypeScript control plane: live stats, target catalogue, chat playground, routing manager, API key manager and request explorer.',
      'Separate data-plane and admin APIs, liveness and readiness checks, a Python SDK and a one-command Docker Compose stack.'
    ],
    dims: ['gateway', 'llm']
  },
  {
    id: 'wayblur',
    name: 'WayBlur',
    repo: 'Atharvaaat/WayBlur',
    tagline: 'Privacy-aware screen sharing for GNOME on Wayland.',
    stack: ['C++20', 'PipeWire', 'XDG Desktop Portal', 'GStreamer', 'GTK4', 'libadwaita', 'Meson'],
    why: 'When I share my screen on a call, everything on it goes out with it: a password manager, a chat, an internal dashboard, a banking tab. macOS can hide sensitive windows from a screen share; Ubuntu on Wayland could not. I built WayBlur to give Linux the same protection without breaking Wayland\u2019s security model.',
    how: 'WayBlur sits between the XDG ScreenCast portal and the meeting app. It takes the PipeWire stream of the desktop, works out where the windows of protected apps are, and blurs, pixelates or fills those regions in each frame before republishing the result as a new \u201CWayBlur Privacy Screen\u201D stream. In Google Meet, Zoom or Discord you simply pick that stream. The real windows on my screen are never touched; only the outgoing video is.',
    points: [
      'Per-app and per-domain rules in a YAML config, with blur, solid fill or pixelate actions, managed from the CLI or a GTK4 / libadwaita app.',
      'Fail-closed: if window tracking or the portal connection drops, protected regions stay masked instead of leaking.',
      'Built for 60 fps at 4K with SIMD frame processing and EGL zero-copy buffers.',
      'Diagnostics (wayblur doctor), a synthetic test mode to check alignment before going live, and a latency benchmark for 1080p, 1440p and 4K.'
    ],
    dims: []
  },
  {
    id: 'karanjios',
    name: 'karanjiOS',
    repo: 'Atharvaaat/karanjiOS',
    tagline: 'A complete desktop operating system that runs in a single HTML file.',
    stack: ['JavaScript', 'HTML / CSS', 'IndexedDB', 'WebRTC', 'Web Audio', 'Canvas'],
    why: 'I made karanjiOS as a birthday present for my friend Karan, and as an excuse to find out how much of an operating system can live in one file with no build step and no dependencies. Open it, or host it on GitHub Pages, and it boots.',
    how: 'Underneath the desktop is a Linux-style system: an inode filesystem stored in IndexedDB with owners, groups, rwx permissions, setuid, setgid and sticky bits, symlinks, /tmp and /dev/null. There are real /etc/passwd, /etc/group and /etc/shadow files with salted SHA-256 hashes, a sudo group and polkit-style password prompts in the GUI. The terminal is a bash-like shell with pipes, redirection, variables, command substitution, globs, if / for / while / case, functions, scripts and more than 130 commands.',
    points: [
      'A window manager with resizing from any edge, snapping and snap layouts, workspaces, Task View, Alt+Tab and a universal search launcher.',
      'Two desktop layouts, taskbar or dock with menu bar, plus themes, accent colours, wallpapers, login and lock screens and multiple user accounts.',
      'More than twenty apps: files, code editor, browser, system monitor, an AR camera, a serverless chat between nearby devices, and several games.',
      'Everything is stored locally in the browser, with backup and restore.'
    ],
    live: 'https://atharvaaat.github.io/karanjiOS/',
    dims: []
  },
  {
    id: 'prodoc',
    name: 'ProDoc',
    repo: 'Atharvaaat/ProDoc',
    tagline: 'Read, protect, translate and convert almost any document.',
    stack: ['Python', 'FastAPI', 'Next.js', 'PostgreSQL / SQLite', 'OCR', 'Whisper', 'S3 / MinIO'],
    why: 'Translating a scanned or designed PDF usually means copying the text out and losing everything that made it readable. ProDoc began as a fix for that one problem and grew into a platform, because the same documents also need to be read, checked for private details and converted.',
    how: 'A document passes through engines that can be chained together: text extraction, classification, private-data detection, redaction, translation, visual analysis, transcription and conversion. Every engine writes to one shared document model that remembers the page and position of each word, so a translation goes back exactly where the original was. Originals are never modified; each step creates a new version.',
    points: [
      'Translation of PDFs and images that keeps the layout.',
      'True redaction: the text underneath is removed, and the result is read again to verify that nothing leaked.',
      'Ten ways to read a scanned page, from local open-source models to cloud services, all swappable.',
      'Workflows with retries and batches, a visual builder and a REST API. Currently in alpha.'
    ],
    dims: ['python']
  },
  {
    id: 'autothesis',
    name: 'AutoThesis',
    repo: 'Atharvaaat/AutoThesis',
    tagline: 'Long-form reports written section by section by a local LLM.',
    stack: ['Python', 'Ollama', 'Llama 3.2 Vision', 'Prompt engineering'],
    why: 'Long project reports, the kind of hundred-page \u201Cblack book\u201D a college project needs, are slow to write, and a single LLM call cannot produce a long document that stays coherent. I wanted to see whether a model running on my own machine could write one if the work was broken up properly.',
    how: 'AutoThesis starts from an outline of sections. For each one it prompts a local model through the Ollama API with a fixed structure (introduction, key concepts, real-world examples, statistics, challenges and takeaways) and passes everything generated so far as context, so each section builds on the last instead of repeating it. The sections are stitched into one document. Nothing leaves the machine.',
    points: [
      'Chained generation: each section is written with the whole document so far in view.',
      'A structured prompt template keeps every section in the same shape.',
      'Runs fully locally on Ollama, so no data is sent to an external API.'
    ],
    dims: ['llm']
  },
  {
    id: 'llmonweb',
    name: 'LLMonWeb',
    repo: 'Atharvaaat/LLMonWeb',
    tagline: 'Work in progress.',
    stack: [],
    wip: true,
    why: 'An early-stage project I am still shaping. The code is not public yet; this entry will fill in as it lands on GitHub.',
    how: '',
    points: [],
    dims: []
  }
];

window.ATHARVA.PROFILE = {
  name: 'Atharva Takle',
  role: 'AI engineer',
  focus: ['agentic AI', 'LLM infrastructure', 'distributed systems'],
  location: 'India',
  summary: [
    'I\u2019m an AI engineer specialising in agentic AI systems, LLM infrastructure, distributed computing and cloud-native architecture.',
    'I design and build scalable AI agent platforms, multi-agent execution systems, LLM gateways, fine-grained authorization and production model-serving infrastructure, working mostly in Python with AutoGen, Ray Serve, Kubernetes, API gateways and the A2A protocol.'
  ],
  skills: [
    { h: 'Agentic AI & LLM engineering', items: ['Microsoft AutoGen', 'Multi-agent architectures', 'A2A protocol', 'LLM integrations', 'Model serving and inference', 'RAG', 'Embeddings and vector search', 'Prompt engineering and guardrails'] },
    { h: 'AI infrastructure', items: ['Ray Serve', 'KubeRay', 'Kubernetes', 'Docker', 'Cloud-native architecture', 'Distributed workload management'] },
    { h: 'API gateway & security', items: ['Apache APISIX', 'Keycloak', 'OpenFGA', 'OAuth 2.0 / JWT', 'API key authentication', 'Fine-grained authorization'] },
    { h: 'Backend', items: ['Python', 'FastAPI', 'REST API design', 'Asynchronous programming', 'PostgreSQL', 'Redis / Valkey'] },
    { h: 'Systems & other', items: ['C++20', 'JavaScript / TypeScript', 'React', 'Linux / Ubuntu', 'PipeWire / Wayland'] },
    { h: 'Cloud & tools', items: ['AWS', 'AWS Systems Manager', 'Git', 'VS Code Remote', 'Jupyter'] }
  ],
  interests: ['Autonomous AI agents', 'Multi-agent orchestration', 'Agent interoperability and A2A', 'LLM infrastructure and inference optimisation', 'Distributed systems', 'Enterprise AI security', 'AI developer tools']
};
