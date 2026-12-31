import type { Experience, Principle, Profile, Project, SkillGroup } from "./types";

/**
 * Seed content: true facts only, drawn from Praise's CV and confirmed record.
 * When MongoDB is connected, the admin dashboard edits live data instead;
 * this seed is the first-run content and the no-database fallback.
 */

export const seedProfile: Profile = {
  "name": "Praise Oluwapelumi Folorunso",
  "handle": "@dev_apus",
  "headline": "Full Stack Software Engineer",
  "location": "Ibadan, Nigeria",
  "timezone": "WAT (UTC+1)",
  "availability": "Available for remote roles worldwide, can start within one week",
  "email": "folorunsopraise580@gmail.com",
  "github": "https://github.com/devapus",
  "linkedin": "https://www.linkedin.com/in/devapus",
  "telegram": "https://t.me/devapus",
  "linkedinUrl": "https://www.linkedin.com/in/devapus",
  "xUrl": "https://x.com/dev_apus",
  "substackUrl": "",
  "instagramUrl": "",
  "summary": "Full stack software engineer with 3+ years building web platforms, REST and GraphQL APIs and mobile applications for startups, agencies and enterprise clients. I work across the stack, React, Next.js and TypeScript frontends; Node.js, NestJS and Express backends; Go services; React Native mobile apps; and Solidity smart contracts, with PostgreSQL, MongoDB, MySQL, Redis, BullMQ and Prisma data layers, secure authentication, payment integrations and AWS/Azure deployment.",
  "bio": [
    "Hi, Praise, a passionate Full Stack Developer crafting modern web applications that are beautiful on the surface and powerful under the hood.",
    "With expertise in React, Next.js, Node.js, Express, NestJS and PostgreSQL, I bring intuitive design and efficient functionality together, authentication, payments and cloud deployment included, stated honestly by stage.",
    "Alongside client work I am Founder and Group Executive of Apus Industries Limited. Most of my production work lives in private client repositories, logistics, music technology and agency platforms, so my public GitHub is sparse: it is a newer account, and client code stays private. This portfolio and the downloadable CV describe that work in general, verifiable terms."
  ],
  "education": [
    {
      "title": "BSc Microbiology (Second Class Upper)",
      "institution": "ISCOM University, Benin Republic",
      "period": "2018 to 2021"
    },
    {
      "title": "National Youth Service Corps (NYSC), completed, discharge certificate held",
      "institution": "Nigeria",
      "period": "2023"
    }
  ],
  "introVideoUrl": "",
  "introVideoPosterUrl": "",
  "introVideoTitle": "Meet Me In 2 Minutes",
  "introVideoDescription": "A short introduction to my work, my stack and the products I have helped ship.",
  "certifications": [
    "Frontend Development with React, SoloLearn",
    "Full Stack Web Development, freeCodeCamp",
    "3rd Place, CrossFi Web3 Hackathon"
  ]
};

export const seedSkills: SkillGroup[] = [
  {
    "id": "frontend",
    "category": "Frontend",
    "description": "Building sleek, responsive and accessible user interfaces.",
    "sort": 1,
    "published": true,
    "skills": [
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Vite",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Bootstrap",
      "Component Architecture",
      "State Management",
      "Responsive Design",
      "Single Page Applications",
      "Server-Side Rendering",
      "SEO"
    ]
  },
  {
    "id": "databases",
    "category": "Databases",
    "description": "Managing structured and unstructured data with reliability.",
    "sort": 2,
    "published": true,
    "skills": [
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "Redis",
      "SQLite",
      "Prisma",
      "SQL",
      "Database Design",
      "Multi-Tenant Data Architecture",
      "NoSQL"
    ]
  },
  {
    "id": "backend",
    "category": "Backend",
    "description": "Creating APIs, queues and server-side logic that scale.",
    "sort": 3,
    "published": true,
    "skills": [
      "Node.js",
      "Express",
      "NestJS",
      "Go",
      "Rust",
      "BullMQ + Redis queues",
      "GraphQL",
      "REST API Design",
      "Laravel",
      "Microservices Architecture",
      "AWS",
      "Azure",
      "Docker",
      "Kubernetes"
    ]
  },
  {
    "id": "authentication",
    "category": "Authentication",
    "description": "Secure login and role-based access made simple.",
    "sort": 4,
    "published": true,
    "skills": [
      "JWT",
      "Rotating Refresh Tokens",
      "Argon2id Password Hashing",
      "Authentication & Authorisation",
      "Role-Based Access Control",
      "Secure Coding"
    ]
  },
  {
    "id": "payments",
    "category": "Payments",
    "description": "Seamless checkout and payment integration.",
    "sort": 5,
    "published": true,
    "skills": [
      "Flutterwave",
      "Paystack",
      "PayPal",
      "Payment Gateway Integration",
      "Ledger & Reconciliation Systems"
    ]
  },
  {
    "id": "languages-mobile-web3",
    "category": "Languages, Mobile & Web3",
    "description": "Cross-platform mobile and smart-contract work.",
    "sort": 6,
    "published": true,
    "skills": [
      "JavaScript (ES6+)",
      "TypeScript",
      "Go",
      "Rust",
      "Solidity",
      "PHP",
      "React Native",
      "Expo",
      "Electron",
      "Cross-Platform Mobile Development",
      "Smart Contracts",
      "Foundry",
      "Hardhat",
      "OpenZeppelin",
      "EVM",
      "DeFi",
      "Decentralised Exchange (DEX)",
      "Automated Market Maker (AMM)"
    ]
  },
  {
    "id": "platform",
    "category": "Platform & Tools",
    "description": "Delivery, review and documentation discipline.",
    "sort": 7,
    "published": true,
    "skills": [
      "AWS",
      "Azure",
      "Docker",
      "Kubernetes",
      "Git",
      "GitHub",
      "Postman",
      "Continuous Integration (CI)",
      "Code Review",
      "Testing & Debugging",
      "Technical Documentation",
      "Agile Delivery"
    ]
  }
];

export const seedProjects: Project[] = [
  {
    "id": "pepsa",
    "title": "Pepsa",
    "company": "Pepsa",
    "status": "Live · Client",
    "period": "2024 to Present",
    "role": "Software Developer (Contract)",
    "summary": "Connected logistics platform, vendor, admin, customer and rider surfaces, built full stack.",
    "highlights": [
      "Built and maintained RESTful APIs with Express.js and secure authentication workflows.",
      "Payments integration work and React analytics dashboards for the business."
    ],
    "stack": [
      "NestJS",
      "React",
      "Next.js",
      "Vite"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": "https://pepsa.co",
    "repoUrl": undefined,
    "link": "https://pepsa.co",
    "featured": true,
    "sort": 1,
    "published": true
  },
  {
    "id": "apus-hq",
    "title": "Apus HQ",
    "company": "Apus Industries Limited",
    "status": "Live",
    "period": "2026",
    "role": "Founder / Lead Developer",
    "summary": "Company platform for Apus Industries, services, projects, careers and admin-managed content, live in production.",
    "highlights": [
      "Admin updates reflect publicly; contact and careers flows run from the same data."
    ],
    "stack": [
      "Next.js",
      "MongoDB",
      "Tailwind"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": "https://apushq.com",
    "repoUrl": undefined,
    "link": "https://apushq.com",
    "featured": true,
    "sort": 2,
    "published": true
  },
  {
    "id": "mysounds",
    "title": "MySounds Global",
    "company": "MySounds",
    "status": "Private client",
    "period": "2026 to Present",
    "role": "Full Stack & Mobile Developer",
    "summary": "Music platform across web and mobile, artist-facing product surfaces.",
    "highlights": [
      "Built the cross-platform mobile application with React Native and Expo.",
      "Full stack features across web and mobile with React, TypeScript and Node.js."
    ],
    "stack": [
      "React Native",
      "Expo",
      "React",
      "NestJS"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": undefined,
    "repoUrl": undefined,
    "link": undefined,
    "featured": true,
    "sort": 3,
    "published": true
  },
  {
    "id": "nuprc",
    "title": "NUPRC Licensing Round",
    "company": "NUPRC",
    "status": "In production",
    "period": "Jan to Nov 2026",
    "role": "Software Developer",
    "summary": "Licensing-round platform delivered into production for a national regulator.",
    "highlights": [
      "Shipped the 2026 Licensing Round experience to production, then a dynamic admin-managed version."
    ],
    "stack": [
      "Next.js",
      "PostgreSQL",
      "Azure"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": undefined,
    "repoUrl": undefined,
    "link": undefined,
    "featured": true,
    "sort": 4,
    "published": true
  },
  {
    "id": "rick-development",
    "title": "Rick Development",
    "company": "Rick Development",
    "status": "Private client",
    "period": "Mar to Oct 2026",
    "role": "Full Stack Developer (Contract)",
    "summary": "Full stack product engineering in general terms under client confidentiality.",
    "highlights": [
      "End-to-end feature delivery across frontend, API and database layers."
    ],
    "stack": [
      "React",
      "Vite",
      "NestJS",
      "TypeScript"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": undefined,
    "repoUrl": undefined,
    "link": undefined,
    "featured": false,
    "sort": 5,
    "published": true
  },
  {
    "id": "dhive",
    "title": "Dhive",
    "company": "Dhive",
    "status": "Contract · 2025",
    "period": "Jun to Oct 2025",
    "role": "Backend Engineer (Contract)",
    "summary": "Blockchain project, Jun to Oct 2025, designed and wrote the GraphQL API the product runs on.",
    "highlights": [
      "Backend Engineer on a blockchain project.",
      "Designed and wrote the GraphQL API the product runs on."
    ],
    "stack": [
      "GraphQL",
      "Node.js",
      "TypeScript"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": undefined,
    "repoUrl": undefined,
    "link": undefined,
    "featured": false,
    "sort": 6,
    "published": true
  },
  {
    "id": "fieldops",
    "title": "FieldOps",
    "company": "Apus Industries Limited",
    "status": "Pre-launch",
    "period": "2024 to Present",
    "role": "Founder / Lead Developer",
    "summary": "Operations platform in build. Pre-launch, no customers yet, stated plainly.",
    "highlights": [
      "Multi-tenant operations platform: assets, work orders, maintenance and inspections.",
      "NestJS/PostgreSQL/Prisma backend, Argon2id hashing, JWT rotating refresh cookies."
    ],
    "stack": [
      "Next.js",
      "NestJS",
      "PostgreSQL"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": undefined,
    "repoUrl": undefined,
    "link": undefined,
    "featured": false,
    "sort": 7,
    "published": true
  },
  {
    "id": "supacore",
    "title": "SupaCore",
    "company": "SupaCore",
    "status": "Staging",
    "period": "2025 to Present",
    "role": "Founder / Lead Developer",
    "summary": "Institutional settlement platform on staging, pre-launch and not yet incorporated.",
    "highlights": [
      "Sandbox-first settlement infrastructure; no real money movement.",
      "Tested on public test networks with on-chain recorded test payments."
    ],
    "stack": [
      "Go",
      "Next.js",
      "PostgreSQL",
      "Redis"
    ],
    "imageUrl": undefined,
    "logoUrl": undefined,
    "liveUrl": undefined,
    "repoUrl": undefined,
    "link": undefined,
    "featured": false,
    "sort": 8,
    "published": true
  },
  {
    "id": "supadex",
    "title": "SupaDEX",
    "company": "SupaDAO",
    "status": "Testnet",
    "period": "2025 to Present",
    "role": "Founder / Lead Developer (SupaDAO)",
    "summary": "Decentralised exchange infrastructure. Testnet stage, not audited, not on mainnet.",
    "highlights": [
      "Concentrated Liquidity, Discretised Liquidity Bins and StableSwap models with isolated accounting.",
      "Solidity and Foundry development with code freeze and audit-scope preparation."
    ],
    "stack": [
      "Solidity",
      "Foundry",
      "EVM",
      "TypeScript"
    ],
    "featured": false,
    "sort": 9,
    "published": true
  },
  {
    "id": "bundlet",
    "title": "Bundlet",
    "company": "Bundlet",
    "status": "Live",
    "period": "2024",
    "role": "Full Stack Developer",
    "summary": "E-commerce platform with product customisation, order tracking and payment gateway integrations.",
    "highlights": [
      "Storefront and checkout built with Next.js and Tailwind CSS.",
      "Payment gateway integration and order-tracking workflows."
    ],
    "stack": [
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "MongoDB"
    ],
    "featured": false,
    "sort": 10,
    "published": true
  }
];

export const seedExperience: Experience[] = [
  {
    "id": "mysounds-exp",
    "role": "Full Stack & Mobile Developer",
    "org": "MySounds Global",
    "type": "Contract",
    "startDate": "2026-01",
    "endDate": undefined,
    "period": "Jan 2026 to Present",
    "location": "Remote",
    "summary": "Music platform across web and mobile, artist-facing product surfaces.",
    "highlights": [
      "Music platform across web and mobile, artist-facing product surfaces.",
      "Full stack delivery, mobile app, web surfaces and the APIs behind them.",
      "Private client work, described in general terms."
    ],
    "detail": "Ongoing engagement building and refining the MySounds product across mobile and web. Detailed scope stays under client confidentiality.",
    "stack": [
      "React Native",
      "Expo",
      "React",
      "Node.js",
      "NestJS"
    ],
    "sort": 1,
    "published": true
  },
  {
    "id": "rick-exp",
    "role": "Full Stack Developer",
    "org": "Rick Development",
    "type": "Contract",
    "startDate": "2026-03",
    "endDate": "2026-10",
    "period": "Mar 2026 to Oct 2026",
    "location": "Remote",
    "summary": "Full stack product engineering across frontend and backend.",
    "highlights": [
      "Full stack product engineering across frontend and backend.",
      "React and Vite frontends with NestJS services behind them.",
      "Private client work, described in general terms."
    ],
    "detail": "Contract engagement delivering full stack features end to end. Client detail stays general under confidentiality.",
    "stack": [
      "React",
      "Vite",
      "Next.js",
      "NestJS",
      "TypeScript"
    ],
    "sort": 2,
    "published": true
  },
  {
    "id": "nuprc-exp",
    "role": "Software Developer",
    "org": "NUPRC, 2026 Licensing Round",
    "type": "Project",
    "startDate": "2026-01",
    "endDate": "2026-11",
    "period": "Jan 2026 to Nov 2026",
    "location": "Nigeria · Public sector",
    "summary": "Licensing-round platform delivered into production for a national regulator.",
    "highlights": [
      "Licensing-round platform delivered into production for a national regulator.",
      "Public-facing production system, live for the 2026 round.",
      "Delivered under real deadline and public scrutiny."
    ],
    "detail": "Production delivery for the Nigerian Upstream Petroleum Regulatory Commission licensing round, the work is live, not a demo.",
    "stack": [
      "Next.js",
      "PostgreSQL",
      "Azure"
    ],
    "sort": 3,
    "published": true
  },
  {
    "id": "dhive-exp",
    "role": "Backend Engineer",
    "org": "Dhive",
    "type": "Contract",
    "startDate": "2025-06",
    "endDate": "2025-10",
    "period": "Jun 2025 to Oct 2025",
    "location": "Remote · Blockchain",
    "summary": "Backend Engineer on a blockchain project.",
    "highlights": [
      "Backend Engineer on a blockchain project.",
      "Designed and wrote the GraphQL API the product runs on.",
      "Contract delivery, June to October 2025."
    ],
    "detail": "Owned the GraphQL backend for Dhive, schema, resolvers and the data layer behind the blockchain product.",
    "stack": [
      "GraphQL",
      "Node.js",
      "TypeScript"
    ],
    "sort": 4,
    "published": true
  },
  {
    "id": "pepsa-exp",
    "role": "Software Developer",
    "org": "Pepsa",
    "type": "Contract",
    "startDate": "2024-01",
    "endDate": undefined,
    "period": "Jan 2024 to Present",
    "location": "Remote · Nigeria",
    "summary": "Connected logistics platform, vendor, admin, customer and rider surfaces.",
    "highlights": [
      "Connected logistics platform, vendor, admin, customer and rider surfaces.",
      "Built full stack across web platforms and the mobile rider experience.",
      "Private client work, described in general terms."
    ],
    "detail": "Long-running contract building Pepsa's logistics surfaces end to end, from APIs to the interfaces vendors, customers and riders use daily.",
    "stack": [
      "NestJS",
      "React",
      "Next.js",
      "Vite",
      "PostgreSQL"
    ],
    "sort": 5,
    "published": true
  },
  {
    "id": "apus-exp",
    "role": "Founder / Group Executive · Lead Full Stack Developer",
    "org": "Apus Industries Limited",
    "type": "Founder",
    "startDate": "2024-01",
    "endDate": undefined,
    "period": "Jan 2024 to Present",
    "location": "Ibadan, Nigeria",
    "summary": "Founded and lead Apus Industries, software, electrical and solar.",
    "highlights": [
      "Founded and lead Apus Industries, software, electrical and solar.",
      "Building FieldOps, an operations platform, currently pre-launch.",
      "Apus HQ and client platforms shipped under the Apus banner."
    ],
    "detail": "Founder role running alongside client contracts: product direction, engineering and delivery for Apus and its flagship FieldOps (pre-launch, no customers yet, stated plainly).",
    "stack": [
      "Next.js",
      "NestJS",
      "PostgreSQL",
      "MongoDB",
      "AWS"
    ],
    "sort": 6,
    "published": true
  },
  {
    "id": "freelance-exp",
    "role": "Freelance Full Stack Developer",
    "org": "Independent",
    "type": "Freelance",
    "startDate": "2024-01",
    "endDate": undefined,
    "period": "Jan 2024 to Present",
    "location": "Remote, worldwide",
    "summary": "20+ websites and web applications delivered for clients.",
    "highlights": [
      "20+ websites and web applications delivered for clients.",
      "Frontend, backend, payments and deployment handled end to end.",
      "Work across startups, agencies and enterprise clients."
    ],
    "detail": "Independent practice running in parallel with contract roles, landing pages to full platforms, each shipped whole.",
    "stack": [
      "React",
      "Next.js",
      "Node.js",
      "MongoDB",
      "PostgreSQL",
      "Redis",
      "BullMQ"
    ],
    "sort": 7,
    "published": true
  },
  {
    "id": "root-exp",
    "role": "Where it started",
    "org": "BSc Microbiology, ISCOM University · NYSC 2023",
    "type": "Root",
    "startDate": "2018-01",
    "endDate": "2023-12",
    "period": "Jan 2018 to Dec 2023",
    "location": "Benin Republic → Nigeria",
    "summary": "BSc Microbiology, Second Class Upper, ISCOM University, 2018 to 2021.",
    "highlights": [
      "BSc Microbiology, Second Class Upper, ISCOM University, 2018 to 2021.",
      "NYSC completed 2023.",
      "Then the switch: certificates, first builds, and into production software."
    ],
    "detail": "The root of the tree. A science degree first, national service, then a deliberate move into software, everything above grows from here.",
    "stack": [
      "SoloLearn Frontend (React)",
      "freeCodeCamp Full Stack"
    ],
    "sort": 8,
    "published": true
  }
];

export const seedPrinciples: Principle[] = [
  { id: "precision", quote: "Clarity over decoration. Every screen, API and decision should justify its existence.", label: "Principle 01, Precision", sort: 1, published: true },
  { id: "evidence", quote: "Honest status, always. Staging is staging, testnet is testnet, live is live.", label: "Principle 02, Evidence", sort: 2, published: true },
  { id: "completeness", quote: "Ship the whole thing, interface, backend, data and the details users feel.", label: "Principle 03, Completeness", sort: 3, published: true },
];
