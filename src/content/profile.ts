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
    period: "Jul 2026 - Present",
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
    period: "Aug 2025 - Dec 2025",
    place: "Boulder, CO · Remote",
    points: [
      "XGBoost and logistic regression over 50,000+ user sessions, contributing to a 28% lift in conversion rate.",
      "Measurement frameworks for three product experiments, contributing to a 25% improvement in retention.",
    ],
    stack: ["XGBoost", "Python", "Experimentation", "Product Analytics"],
  },
  {
    org: "University of Colorado Boulder",
    title: "Research Assistant",
    kind: "Part-time",
    period: "Feb 2025 - Aug 2025",
    place: "Boulder, CO · Hybrid",
    points: [
      "Cut training cycle time by 30% and improved F1 by 15% through iterative evaluation and workflow changes.",
      "Spectral CNNs across five bands and four environmental conditions, reaching 85% classification accuracy.",
      "A time-distributed CNN on synthetic data for sequential target detection, scored on accuracy and ROC.",
    ],
    stack: ["PyTorch", "CNNs", "Multispectral Imaging", "Python"],
  },
  {
    org: "Rotaract Club of Thane East",
    title: "Entrepreneurship Development Director",
    kind: "Full-time",
    period: "Jul 2023 - May 2024",
    place: "Thane, Maharashtra, India",
    points: [
      "Mentored 100+ students across Stockwise, Boostbiz and Startup Conclave in the 2023–24 term.",
      "Boostbiz promoted small local businesses through the club's Instagram reels.",
      "Stockwise brought in Nexas Traders speakers on investing and financial independence.",
    ],
    stack: ["Programs", "Community", "Operations"],
  },
  {
    org: "AICTE · AWS Academy",
    title: "Data Analytics Virtual Intern",
    kind: "Internship",
    period: "Dec 2022 - Feb 2023",
    place: "Remote",
    points: [
      "Python and SQL ETL over 100,000+ records, improving data accuracy by 65% through validation rules.",
      "Automated the recurring transformations, cutting manual effort by 70%.",
    ],
    stack: ["Python", "SQL", "ETL"],
  },
  {
    org: "AICTE · AWS Academy",
    title: "AI/ML Virtual Intern",
    kind: "Internship",
    period: "Jul 2022 - Sep 2022",
    place: "Remote",
    points: [
      "TF-IDF and SVM text classification over 500,000+ documents, serving inference to 10,000+ users.",
      "Deployed the workflows on EC2 and S3, cutting deployment time by 50%.",
    ],
    stack: ["AWS", "EC2", "S3", "scikit-learn"],
  },
  {
    org: "AICTE · Palo Alto Networks",
    title: "Cyber Security Virtual Intern",
    kind: "Internship",
    period: "Mar 2022 - May 2022",
    place: "Remote",
    points: [
      "Risk-mitigation protocols across 5 enterprise systems, reducing known vulnerabilities by 75%.",
      "Network security with Wireshark, Snort, AES, RSA and Cisco ASA across 500+ endpoints.",
    ],
    stack: ["Wireshark", "Snort", "Cisco ASA", "AES/RSA"],
  },
];

export interface Project {
  name: string;
  repo: string;
  type: string;
  /** One verifiable outcome. Not a feature list. */
  result: string;
  copy: string;
  stack: string[];
  live?: string;
  /** The three that lead the section. */
  flagship?: boolean;
}

export const PROJECTS: Project[] = [
  {
    name: "BundleGraph",
    repo: "BundleGraph",
    type: "Agentic commerce with guardrails",
    result:
      "Deployed and clickable. The model proposes a bundle, a deterministic engine vetoes it, and PayPal is only ever charged for the exact plan version the user approved.",
    copy: "First-time podcasters buy $500 of gear that does not work together - two mics, one interface input, no second headphone jack. BundleGraph turns plain English into a compatibility-checked build and refuses to call anything unknown compatible.",
    stack: ["FastAPI", "React", "PostgreSQL", "Groq", "PayPal"],
    live: "https://bundlegraph.onrender.com",
    flagship: true,
  },
  {
    name: "BriefBiz",
    repo: "BriefBiz",
    type: "Retrieval over a document estate",
    result:
      "Answers business questions across 50,000+ structured and unstructured documents, containerized end to end and shipped through CI/CD to Cloud Run.",
    copy: "The piece of work here that is shaped like production: FastAPI, Celery workers, Elasticsearch, Postgres and Redis behind a React front end, built to be redeployed rather than demoed once.",
    stack: ["FastAPI", "Celery", "Elasticsearch", "Postgres", "Docker"],
    flagship: true,
  },
  {
    name: "Quantrisk",
    repo: "Quantrisk",
    type: "Regime-aware portfolio risk",
    result:
      "A Gaussian HMM labels every trading day bull, bear, crisis or low-vol, VaR and CVaR are computed inside that regime, and the regime-aware allocation is backtested against a static benchmark.",
    copy: "Most risk models assume one market. This one decides which market you are in first, then decides what your exposure means.",
    stack: ["Python", "HMM", "yfinance", "FRED", "Streamlit"],
    flagship: true,
  },
  {
    name: "Savant",
    repo: "",
    type: "RAG research assistant",
    result:
      "First place in the HackCU 2026 MongoDB track - a RAG app answering with source citations at under 200 ms retrieval, built in 24 hours.",
    copy: "Ingests documents, retrieves the passages that actually answer the question, and cites where each claim came from.",
    stack: ["FastAPI", "Next.js", "Gemini Embeddings", "MongoDB Atlas"],
  },
  {
    name: "CodeWeave",
    repo: "CodeWeave",
    type: "Codebase cartography",
    result:
      "Maps Python, TypeScript, Go and Java into a single dependency graph, then answers blast-radius queries: which files a change actually reaches.",
    copy: "Reads a codebase structurally rather than lexically, overlays git history onto the graph, and tells you what a refactor is going to touch before you start it.",
    stack: ["Python", "AST", "PyDriller", "D3.js", "Groq"],
  },
  {
    name: "PackGraph-Lab",
    repo: "PackGraph-Lab",
    type: "Graph-native product intelligence",
    result:
      "A Neo4j graph of materials, suppliers and compliance evidence where any claim on a finished pack traces back to the datasheet that justified it.",
    copy: "Packaging decisions are a graph problem pretending to be a spreadsheet problem. This treats them as one - scenario planning, supplier risk, and evidence you can follow backwards.",
    stack: ["Neo4j", "Python", "Knowledge Graphs"],
  },
  {
    name: "CurveCraft",
    repo: "CurveCraft",
    type: "Fixed-income analytics",
    result:
      "Nelson–Siegel and bootstrapped yield curves fitted to real Treasury data, served from FastAPI endpoints that respond in under 100 ms.",
    copy: "Bond pricing, curve construction, duration, convexity, DV01 and key-rate risk - the building blocks, written to be inspected and tested rather than trusted.",
    stack: ["Python", "NumPy", "Pandas", "FastAPI", "Plotly"],
  },
  {
    name: "Auralize",
    repo: "Auralize",
    type: "Listening behaviour analytics",
    result:
      "Live at auralizee.vercel.app - pulls listening history from YouTube Music, Apple Music and Last.fm into one analytics surface.",
    copy: "The closest project to how this site works: take a stream of music and turn it into something you can read.",
    stack: ["FastAPI", "React", "TypeScript"],
    live: "https://auralizee.vercel.app/",
  },
];

export interface SkillGroup {
  title: string;
  /** What this group is for, in the site's voice. */
  blurb: string;
  skills: string[];
}

/**
 * Grouped from the `stack` lists already carried by ROLES and PROJECTS, so
 * the section stays an index of work that exists rather than a wish list.
 * `skillUsage` counts the entries each name actually appears in.
 */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Languages",
    blurb: "What the work is written in.",
    skills: ["Python", "SQL", "TypeScript"],
  },
  {
    title: "Data and pipelines",
    blurb: "Moving it, storing it, and keeping it queryable.",
    skills: [
      "ETL",
      "PostgreSQL",
      "Neo4j",
      "MongoDB Atlas",
      "Elasticsearch",
      "Celery",
      "Pandas",
      "NumPy",
    ],
  },
  {
    title: "Machine learning",
    blurb: "Models that earned their place in something shipped.",
    skills: [
      "PyTorch",
      "PyTorch Geometric",
      "XGBoost",
      "scikit-learn",
      "CNNs",
      "HMM",
      "Knowledge Graphs",
      "Gemini Embeddings",
    ],
  },
  {
    title: "Services and infrastructure",
    blurb: "How the models and graphs get exposed to something real.",
    skills: ["FastAPI", "GraphQL", "Docker", "AWS", "EC2", "S3"],
  },
  {
    title: "Interfaces",
    blurb: "Where the output becomes legible.",
    skills: ["React", "Next.js", "D3.js", "Plotly", "Streamlit"],
  },
  {
    title: "Security",
    blurb: "From the cybersecurity stretch of the timeline.",
    skills: ["Wireshark", "Snort", "Cisco ASA", "AES/RSA"],
  },
];

/** Postgres and PostgreSQL are the same skill wearing two labels. */
const SKILL_ALIASES: Record<string, string> = {
  postgres: "postgresql",
};

const normalise = (name: string) => {
  const key = name.trim().toLowerCase();
  return SKILL_ALIASES[key] ?? key;
};

/**
 * How many roles and projects each skill appears in. Counting rather than
 * hand-writing a number means the badges cannot drift from the content.
 */
export const skillUsage: Record<string, number> = (() => {
  const counts: Record<string, number> = {};
  [...ROLES, ...PROJECTS].forEach((entry) => {
    // A skill listed twice in one entry is still one entry.
    new Set(entry.stack.map(normalise)).forEach((key) => {
      counts[key] = (counts[key] ?? 0) + 1;
    });
  });
  return counts;
})();

/** Usage count for a skill as the groups above spell it. */
export const usageFor = (skill: string) => skillUsage[normalise(skill)] ?? 0;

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
