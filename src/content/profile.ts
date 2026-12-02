export interface Role {
  org: string;
  title: string;
  kind: string;
  period: string;
  place: string;
  points: string[];
  stack: string[];
}

export const ROLES: Role[] = [
  {
    org: "XTRIUM",
    title: "Data Engineering Associate",
    kind: "Contract",
    period: "Jul 2026 — Present",
    place: "Austin, TX · Remote",
    points: [
      "End-to-end pipelines that ingest and normalize materials science data from supplier datasheets, research papers, and regulatory databases.",
      "A multi-domain Neo4j knowledge graph connecting materials, properties, applications, suppliers, and risk signals.",
      "GraphQL APIs over that graph for real-time materials intelligence queries.",
      "GNN link prediction for substitute discovery, built on PyTorch Geometric.",
    ],
    stack: ["Neo4j", "GraphQL", "PyTorch Geometric", "Knowledge Graphs"],
  },
  {
    org: "Goodie Bag",
    title: "Data Science Intern",
    kind: "Internship",
    period: "Aug 2025 — Dec 2025",
    place: "Boulder, CO · Remote",
    points: [
      "Built AI-driven tooling aimed squarely at user experience rather than model metrics.",
      "Shipped dashboards that turned raw product data into decisions people actually made.",
      "Worked across engineering and product to test and refine features before launch.",
    ],
    stack: ["Python", "Dashboards", "Product Analytics"],
  },
  {
    org: "University of Colorado Boulder",
    title: "Research Assistant",
    kind: "Part-time",
    period: "Feb 2025 — Aug 2025",
    place: "Boulder, CO · Hybrid",
    points: [
      "Built a spectral CNN that learns spectral correlations of a target, including which channels matter and what the signal shape looks like.",
      "Supported 2D, 3D, and spectral CNN models for multispectral imagery, reaching 85% classification accuracy.",
      "Designed a time-distributed CNN on synthetic data for sequential target detection.",
      "Defined and evaluated accuracy and ROC metrics across both spatial and spectral models.",
    ],
    stack: ["PyTorch", "CNNs", "Multispectral Imaging", "Python"],
  },
  {
    org: "Rotaract Club of Thane East",
    title: "Entrepreneurship Development Director",
    kind: "Full-time",
    period: "Jul 2023 — May 2024",
    place: "Thane, Maharashtra, India",
    points: [
      "Ran Stockwise, Boostbiz, and Startup Conclave across the 2023–24 term.",
      "Boostbiz promoted small local businesses through the club's Instagram reels.",
      "Stockwise brought in Nexas Traders speakers on investing and financial independence.",
    ],
    stack: ["Programs", "Community", "Operations"],
  },
  {
    org: "AICTE · AWS Academy",
    title: "Data Analytics Virtual Intern",
    kind: "Internship",
    period: "Dec 2022 — Feb 2023",
    place: "Remote",
    points: ["Data manipulation with SQL and Excel across the AWS Academy track."],
    stack: ["SQL", "Excel"],
  },
  {
    org: "AICTE · AWS Academy",
    title: "AI/ML Virtual Intern",
    kind: "Internship",
    period: "Jul 2022 — Sep 2022",
    place: "Remote",
    points: [
      "Trained AI models for real-world applications on AWS.",
      "Hosted an e-commerce site on EC2, backed by S3.",
    ],
    stack: ["AWS", "EC2", "S3", "ML"],
  },
  {
    org: "AICTE · Palo Alto Networks",
    title: "Cyber Security Virtual Intern",
    kind: "Internship",
    period: "Mar 2022 — May 2022",
    place: "Remote",
    points: [
      "Cybersecurity fundamentals, hands-on with encryption processes and firewall configuration.",
    ],
    stack: ["Security", "Networking", "HTTPS"],
  },
];

export interface Project {
  name: string;
  repo: string;
  type: string;
  copy: string;
  stack: string[];
  live?: string;
}

export const PROJECTS: Project[] = [
  {
    name: "Quantrisk",
    repo: "Quantrisk",
    type: "Regime-aware portfolio analytics",
    copy: "Portfolio risk built around hidden Markov regime detection — the model decides which market you are in before it decides what your exposure means.",
    stack: ["Python", "HMM", "Market Data"],
  },
  {
    name: "Auralize",
    repo: "Auralize",
    type: "Music as a visual system",
    copy: "Reads tempo, frequency and mood out of a track and drives a living visual system from them. The closest thing here to how this site now works.",
    stack: ["TypeScript", "Web Audio", "Canvas"],
    live: "https://auralizee.vercel.app/",
  },
  {
    name: "PackGraph-Lab",
    repo: "PackGraph-Lab",
    type: "Dependency graph analysis",
    copy: "Treats a package ecosystem as a graph problem and asks what breaks, what is load-bearing, and what nobody noticed was load-bearing.",
    stack: ["Python", "Graphs"],
  },
  {
    name: "BriefBiz",
    repo: "BriefBiz",
    type: "Automated business intelligence",
    copy: "Turns scattered business signal into a brief somebody will actually read on a Monday morning.",
    stack: ["Python", "NLP"],
  },
  {
    name: "Forge",
    repo: "Forge",
    type: "Modular infrastructure",
    copy: "Infrastructure that behaves like a system rather than a pile of scripts — composable pieces that hold their shape under change.",
    stack: ["TypeScript"],
  },
  {
    name: "Daemon",
    repo: "Daemon",
    type: "Background intelligence",
    copy: "Long-running agentic workflows that do their job without asking for attention.",
    stack: ["Python", "Agents"],
  },
  {
    name: "ARIA",
    repo: "ARIA",
    type: "Assistant architecture",
    copy: "An assistant built around retrieval and intent rather than a single prompt, designed to stay coherent across a long conversation.",
    stack: ["Python", "LLM", "RAG"],
  },
  {
    name: "CodeWeave",
    repo: "CodeWeave",
    type: "Code understanding",
    copy: "Reads a codebase structurally instead of lexically, so the answers survive a refactor.",
    stack: ["Python", "AST"],
  },
];

// `name` resolves to /photos/<name>@sm.webp (grid) and /photos/<name>.webp
// (lightbox). Both are generated by `npm run assets`.
export const PHOTOS = [
  { name: "commencement", caption: "CU Boulder, Commencement 2026" },
  { name: "campus-bridge", caption: "Master's in Data Science" },
  { name: "dunes", caption: "Great Sand Dunes, Colorado" },
  { name: "alpine-lake", caption: "Summit Lake, Mt. Blue Sky" },
  { name: "blossom", caption: "Spring, Atlanta" },
  { name: "beverly-hills", caption: "Beverly Hills, California" },
];
