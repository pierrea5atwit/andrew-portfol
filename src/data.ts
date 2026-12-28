/**
 * Single source of truth for site content.
 *
 * Keep this file honest, because everything here is public-facing. If a link is
 * `undefined` the card renders as private instead of dead-linking.
 *
 * Two layers, on purpose:
 *   PROJECTS: the curated rail. What I want someone to look at first.
 *   RESUME:   the complete record, filterable. Everything, including the
 *              work that is private, employer-owned, or finished.
 */

/**
 * The four beats a project gets when you open it.
 *
 * `metric` is optional on purpose. Three of these earned no number, and
 * inventing one for them would be the fastest way to make the honest ones
 * worthless. If there is no measurement, the result says so in words.
 */
export type CaseStudy = {
  /** What was wrong, in the world rather than in the code. */
  problem: string;
  built: string;
  /** What was specifically mine. */
  role: string;
  /** What came of it, including when that is "not much". */
  result: string;
  metric?: { value: string; label: string };
};

export type Project = {
  name: string;
  tag: string;
  blurb: string;
  stack: string[];
  repo?: string;
  live?: string;
  /** Shown instead of links when there is nothing public to click. */
  privateNote?: string;
  /** Featured projects lead the rail. */
  featured?: boolean;
  caseStudy: CaseStudy;
};

export const PROJECTS: Project[] = [
  {
    name: "Apollo",
    tag: "Local-first agent",
    featured: true,
    blurb:
      "A local-first voice agent that keeps the entire loop on device, from audio capture and speech-to-text through a planning loop over a local 8B model, tool dispatch, memory and speech. The architecture layers perception, a cognitive core, and four independent memory lanes behind a syscall-style boundary, with a governor supervising every turn.",
    stack: ["Python", "Ollama", "whisper.cpp", "SQLite / FTS5", "FastAPI"],
    privateNote: "Private while in progress, though I am happy to walk through the architecture.",
    caseStudy: {
      problem:
        "Voice assistants are most useful exactly where you can least afford to trust them. Asking one about your calendar, your notes or your health means sending all of it to somebody else's servers.",
      built:
        "The whole loop on one machine: audio capture, speech to text through whisper.cpp, a planning loop over a local 8B model via Ollama, tool dispatch, memory, and speech back out. The architecture layers perception, a cognitive core and four independent memory lanes behind a syscall-style boundary, with a governor supervising every turn.",
      role:
        "All of it. The layer map, where the boundaries sit, splitting memory into independent lanes, and the governor that decides what a turn is allowed to do.",
      result:
        "It runs end to end with no cloud inference anywhere in the path, which was the whole point. Still in progress: what I am working on now is reliable inference and memory that survives a restart without accumulating junk.",
      metric: { value: "4", label: "independent memory lanes behind one syscall boundary" },
    },
  },
  {
    name: "EquiBirth AI",
    tag: "ML research",
    featured: true,
    blurb:
      "A study of who bears the preterm-birth disparity in the United States, and whether it can be predicted from birth records, across roughly 25M CDC natality rows. The honest result is an AUC-ROC of 0.66, because the 0.91 baseline turned out to be data leakage, and a fairness audit found about 2.7x over-flagging of Black mothers.",
    stack: ["Python", "scikit-learn", "Streamlit", "Colab"],
    repo: "https://github.com/ParshvCrafts/EquiBirth_AI",
    caseStudy: {
      problem:
        "Black mothers in the United States deliver preterm at roughly 12.3% against 7.5% for white mothers. Whether that gap is predictable from routine birth records, and whether a model that tried would be fair, are two different questions and both of them matter.",
      built:
        "A pipeline over about 25 million CDC natality records from 2018 to 2024, with data leakage treated as the central engineering problem rather than a footnote. An automated gate fails the build if a model trained on the barred at-delivery fields clears 0.55 AUC. The fairness audit is a bootstrap and a stratified permutation test with Benjamini-Hochberg correction.",
      role:
        "I designed the flow of models: the system design, which classifiers to use, and how data moved between them.",
      result:
        "Leakage was the whole game. At-delivery fields score 0.919 AUC and birthweight alone scores 0.884; excluding them turns a fraudulent 0.92 into an honest 0.657, which supports population-level diagnosis and not individual risk scoring. Calibration holds across race, under 0.005 ECE per group. The equity finding inverts the naive worry: the model is more sensitive for higher-risk groups, and the real cost shows up as 2.74x over-flagging of Black mothers, which is mechanical from the true prevalence gap.",
      metric: { value: "0.92 to 0.66", label: "AUC, once the leak was closed" },
    },
  },
  {
    name: "Pokémon AI Agent",
    tag: "Hybrid AI",
    blurb:
      "Deterministic models handle the numeric side of a battle, including damage, weather and win probability, while a mixture-of-experts layer picks the move. PokeAPI data is cached on first encounter, and across 1,000 simulations the system predicted wins 22% more accurately.",
    stack: ["Python", "scikit-learn", "pandas", "PokeAPI"],
    repo: "https://github.com/pierrea5atwit/nuzlockeSystem2",
    caseStudy: {
      problem:
        "A language model asked to play a battle will guess at arithmetic it could simply compute, and it guesses worst exactly when the numbers are close.",
      built:
        "Deterministic models own everything numeric, including damage, weather and win probability, while a mixture-of-experts layer picks the move. PokeAPI data is cached on first encounter so a long run does not spend its time on the network.",
      role:
        "All of it, including the split between what gets computed and what gets chosen.",
      result:
        "Across 1,000 simulated battles it predicted wins 22% more accurately than the baseline. The lesson that carried into Apollo is that the model should be asked to decide, not to calculate.",
      metric: { value: "+22%", label: "win prediction across 1,000 simulations" },
    },
  },
  {
    name: "Johto Soul Link",
    tag: "Live tool",
    blurb:
      "A co-edited soul-link nuzlocke tracker for two players, with shared run state on Redis and a screen-watching classifier that reads the game text and fills the tracker itself.",
    stack: ["TypeScript", "React", "Redis", "PokeAPI"],
    // Live only, deliberately. Verified 2026-12-26: the app returns 200 but
    // the repo behind it is zero bytes, so the source was never pushed. One
    // real link beats a link that 404s.
    live: "https://nuzlocke-tracker.vercel.app",
    caseStudy: {
      problem:
        "A soul-link nuzlocke is two players bound by one shared set of rules. Tracking that by hand means somebody is always wrong about what is currently allowed.",
      built:
        "A co-edited tracker on Redis-backed shared state, so both players watch the same run update live. Rather than typing encounters in, a screen-watching classifier reads the on-screen game text and matches it against PokeAPI to fill the tracker itself.",
      role:
        "All of it, from the shared-state model to the screen-watch pipeline.",
      result:
        "It runs, and it is in use for an actual run rather than a demo. The piece I would point at is the perception path: watch the screen, classify the text, resolve it against real data.",
      metric: { value: "live", label: "two players, one shared run state" },
    },
  },
  {
    name: "InterviewAI Coach",
    tag: "Web app",
    blurb:
      "Record an interview answer in the browser and get it transcribed and scored, with recording that stops itself after five seconds of silence. Transcription runs server-side rather than through a third-party API.",
    stack: ["JavaScript", "faster-whisper", "Docker"],
    repo: "https://github.com/pierrea5atwit/Interview_Web_App",
    caseStudy: {
      problem:
        "STAR answers only get better with reps, and reps need feedback. Mentoring peers gave me plenty of people to practise against and no way at all to practise alone.",
      built:
        "Record an answer in the browser and get it transcribed and scored, with recording that stops itself after five seconds of silence so you are not fighting the interface. Transcription runs server-side instead of going out to a third-party API.",
      role:
        "All of it, built out of what I had learned about what makes a practice answer land.",
      result:
        "A working prototype, which I presented to representatives from the co-op office. Nobody used it after that, and the honest version of this entry says so: it proved the flow, not the product.",
    },
  },
  {
    name: "vGPU Under Load",
    tag: "Systems research",
    blurb:
      "An investigation into why rented NVIDIA vGPU instances that advertise identical capacity can vary by as much as 30% in runtime, simulating machine-learning training over a vGPU connection and measuring it with NVML and CuPy.",
    stack: ["Python", "CuPy", "NVML", "pytest"],
    repo: "https://github.com/pierrea5atwit/CloudResearchProject",
    caseStudy: {
      problem:
        "If rented virtual GPU time performed like a physical server GPU, nobody would buy the hardware. Whether it actually does is a question you can only answer by measuring it.",
      built:
        "A simulated machine-learning training workload driven across a virtual GPU connection and instrumented with NVML and CuPy, run against instances sold as having identical capacity.",
      role:
        "The research framing and the measurement.",
      result:
        "Runtime varied by as much as 30% between instances advertised as the same, and physical compute beat virtual. I did not finish the project, so this is a measured direction rather than a settled answer, and I would want a larger sample before anyone planned a budget around it.",
      metric: { value: "30%", label: "runtime spread across supposedly identical instances" },
    },
  },
  {
    name: "Water Quality Classifier",
    tag: "ML",
    blurb:
      "A random-forest model that scores water quality and returns a confidence score alongside recommendations aimed at the most pressing problem areas.",
    stack: ["Python", "scikit-learn"],
    repo: "https://github.com/pierrea5atwit/waterQuality",
    caseStudy: {
      problem:
        "A 2025 hackathon on digital agriculture. A grower does not need to know what is in a water sample, they need to know whether they can use it.",
      built:
        "A random-forest scorer over water quality and filter statistics that returns a confidence score next to recommendations aimed at whichever problem area is most pressing.",
      role:
        "On a team, I worked on the scorer: what it should output, and why a confidence number was more useful to a grower than a verdict.",
      result:
        "This was my first Python project and my first machine learning of any kind. It is on this list because it is where all of the above started, not because the model is good.",
    },
  },
  {
    name: "FSH",
    tag: "Systems",
    blurb:
      "A POSIX shell written in C, handling process execution through fork() and execvp(), command tokenization, and status monitoring with waitpid().",
    stack: ["C"],
    repo: "https://github.com/pierrea5atwit/ShellPrgm",
    caseStudy: {
      problem:
        "A shell is the tool you use most and understand least. Mine was a black box that turned text into processes somehow.",
      built:
        "A POSIX shell in C. It tokenizes a command line, forks, calls execvp on the parsed command, and the parent waits and surfaces the child's exit status.",
      role:
        "All of it, as coursework.",
      result:
        "The operating-systems vocabulary stopped being vocabulary. Processes, the exec family and exit codes are things I have implemented rather than read about, which is why Apollo's own syscall boundary made sense to me later.",
    },
  },
];

/* ---------- the filterable resume ---------- */

/**
 * The gallery: Andrew's own pictures, each with a line on why it is here.
 *
 * Andrew supplies both the image and the caption. A piece with no `why` is
 * a piece that has not earned its wall space yet -- the note is the point,
 * not decoration under the picture.
 *
 * `src` is imported in Gallery.tsx rather than written as a path here, so
 * Vite fingerprints the file and a missing image fails the build instead of
 * 404ing in front of a visitor.
 */
export type Piece = {
  /** File name inside src/assets/gallery, e.g. "roof.jpg". */
  file: string;
  title: string;
  /** Why it is hanging here. One or two sentences, in his voice. */
  why: string;
  /** Portrait pieces get the taller cells in the bento. */
  orientation: "portrait" | "landscape" | "square";
};

export const GALLERY: Piece[] = [];

export type ResumeKind =
  | "experience"
  | "projects"
  | "leadership"
  | "education"
  | "skills";

export const RESUME_KINDS: { id: ResumeKind; label: string }[] = [
  { id: "experience", label: "experience" },
  { id: "projects", label: "projects" },
  { id: "leadership", label: "leadership" },
  { id: "education", label: "education" },
  { id: "skills", label: "skills" },
];

/**
 * Which mark an entry shows on hover. Resolved by `markFor` in `marks.ts`.
 *
 * Assigned by hand per entry rather than derived from `org`, because `org`
 * is not reliably an organization: several entries file their course under
 * it ("Cloud Computing, Wentworth"), several name a role, and six have no
 * `org` at all. A rule over that field produces gibberish in the gutter.
 */
export type MarkId =
  | "python"
  | "java"
  | "c"
  | "typescript"
  | "javascript"
  | "dynatrace"
  | "liberty-mutual"
  | "nsbe"
  | "wentworth"
  | "hria"
  | "ai4all";

export type ResumeEntry = {
  kind: ResumeKind;
  title: string;
  org?: string;
  when?: string;
  where?: string;
  points?: string[];
  /** Skills rows and coursework render as a tag list instead of bullets. */
  tags?: string[];
  repo?: string;
  live?: string;
  note?: string;
  /** Faded in on the right on hover. Omitted where no mark is meaningful. */
  mark?: MarkId;
};

export const RESUME: ResumeEntry[] = [
  /* ---- experience ---- */
  {
    kind: "experience",
    title: "Data Analytics & Engineering Intern",
    mark: "dynatrace",
    org: "Dynatrace",
    when: "Jun – Aug 2026",
    where: "Boston, MA",
    points: [
      "Automated data quality checks and testing for analytics output with custom code against Snowflake (~10s per query), cutting error-detection time from 72 hours to 8.",
      "Built a metadata view that queries Snowflake tables, runs quality tests on what it pulls, asserts compliance with team data standards, and surfaces every failure and warning.",
      "Onboarded a 24-person team to a shared Claude skill-design workflow during org-wide AI adoption, establishing reusable practices across teams.",
      "Delivered an end-of-summer presentation to executive leadership on technical growth and company culture.",
    ],
  },
  {
    kind: "experience",
    title: "Software Engineering Intern",
    mark: "liberty-mutual",
    org: "Liberty Mutual",
    when: "Jun – Aug 2025",
    where: "Portsmouth, NH",
    points: [
      "Technical lead on two full-stack internal tools (Python, TypeScript, SQL) that replaced manual lookup of IT engagement data for cross-functional managers.",
      "Designed an API-backed people-analytics chat interface translating natural language into SQL and dashboards; iterated system prompts for query quality and database-safety compliance.",
      "Trained a locally run scikit-learn linear regression to surface data-security trends.",
      "Led five interns through Agile sprints, Git and Python, delivering two weeks ahead of schedule.",
    ],
  },
  {
    kind: "experience",
    title: "Young Adult Leader, Youth Advisory Board",
    mark: "hria",
    org: "Health Resources in Action · MA Dept. of Public Health",
    when: "Apr 2025 – present",
    where: "Massachusetts",
    points: [
      "Coordinate meetings with Comprehensive School Health Services staff on outreach and data-collection methods for schools under varying grant statuses statewide.",
      "Wrote Python scripts to clean and process school grant-status data held in RedCap.",
      "Manage 14 young adults working alongside healthcare professionals on statewide public-health focus groups.",
    ],
  },
  {
    kind: "experience",
    title: "Camp Coach: Python, LEGO SPIKE, Scratch, Minecraft",
    mark: "python",
    org: "CodeWiz Needham",
    when: "Apr – Aug 2024 · Apr – Jun 2025",
    where: "Needham, MA",
    points: [
      "Taught parallel one-hour classes for children aged 6–12 across Python, LEGO SPIKE engineering, and Minecraft modding, in sections of 2–5 students.",
      "Wrote the curricular projects and assignments; several students progressed and returned for later camps.",
    ],
  },

  /* ---- projects ---- */
  {
    kind: "projects",
    title: "Apollo: Local-First Voice Agent",
    mark: "python",
    when: "2026",
    tags: ["Python", "Ollama (Llama 3.1 8B)", "SQLite / FTS5", "FastAPI", "whisper.cpp"],
    note: "Private while in progress.",
    points: [
      "Designed a fully on-device voice agent covering audio capture, local speech-to-text, a planning loop over a local 8B model, tool dispatch and memory, with no cloud inference in the request path.",
      "Refactored into a layered architecture (perception, cognitive core, memory) with a syscall-style boundary between layers, and split memory into four independent lanes.",
      "Added a per-turn governor and replay evaluation over a suite that now runs 845 tests.",
      "Migrated memory from flat Markdown to SQLite/FTS5 with BM25 retrieval, and shipped a consolidation 'janitor' cutting token usage ~83% (~60K → ~10K per session).",
    ],
  },
  {
    kind: "projects",
    title: "EquiBirth AI: Preterm Birth Disparity Analysis",
    mark: "python",
    org: "AI4ALL Research Cohort",
    when: "May – Oct 2026",
    tags: ["Python", "scikit-learn", "Streamlit", "Colab"],
    repo: "https://github.com/ParshvCrafts/EquiBirth_AI",
    points: [
      "Proposed the stack and system design to process ~25M CDC natality records on a team of 7.",
      "Reached AUC-ROC ≈ 0.66 against a false 0.91 baseline that was inflated by data leakage.",
      "Ran a fairness audit surfacing ~2.7x over-flagging of Black mothers, and framed the core fairness hypothesis.",
      "Built an interactive dashboard walking non-technical audiences through the findings, including a preterm-birth likelihood gap (12.3% vs 7.5%) that persists.",
    ],
  },
  {
    kind: "projects",
    title: "NSBE Region 1 Chapter Systems",
    mark: "typescript",
    org: "Region 1 Membership Chair",
    when: "2026",
    tags: ["TypeScript", "React", "Python", "Flask", "ChromaDB", "Ollama", "Docker"],
    note: "Private, since it handles member data.",
    points: [
      "Built a privacy-first operations dashboard covering 103 chapters and 2,800+ members.",
      "Developed a raw → filtered → clean ETL pipeline guaranteeing that only cleaned, protected data reaches the client; member PII never reaches the repo.",
      "Built a local RAG backend for meeting intelligence: ingest notes and documents, store semantic memory, answer with structured output. Runs entirely on-device, containerized.",
    ],
  },
  {
    kind: "projects",
    title: "Pokémon AI Agent",
    mark: "python",
    when: "Jul 2025 – Apr 2026",
    tags: ["Python", "scikit-learn", "pandas", "PokeAPI"],
    repo: "https://github.com/pierrea5atwit/nuzlockeSystem2",
    points: [
      "Engineered a multi-model system for data analysis, opponent prediction and risk-weighted decision-making, using a mixture-of-experts approach to predict battle outcomes.",
      "Built an end-to-end pipeline caching PokeAPI data on first encounter, simulating battles into pandas datasets, and training scikit-learn classifiers to pick the most effective move.",
      "Tested across 1,000+ simulations for a 22% improvement in predicted win accuracy.",
      "Built a playable 1-on-1 battle simulator producing transcripts for testing and logging.",
    ],
  },
  {
    kind: "projects",
    title: "NVIDIA vGPU Virtualization Research",
    mark: "python",
    org: "Cloud Computing, Wentworth",
    when: "Feb – Apr 2026",
    tags: ["Python", "CuPy", "NVML", "pytest"],
    repo: "https://github.com/pierrea5atwit/CloudResearchProject",
    points: [
      "Researched GPU virtualization, establishing grounds for a low-overhead framework for vGPU scheduling to optimize workloads.",
      "Simulated machine-learning training over a vGPU connection, measured with NVML and CuPy.",
      "Implemented a CuPy kNN inference model and matrix-multiplication routine to simulate heavy workloads requiring vGPU sharing from local machines.",
      "Composed a pytest and logging system validating init, runtime and experiment success to gather data.",
    ],
  },
  {
    kind: "projects",
    title: "InterviewAI Coach",
    mark: "javascript",
    when: "2026",
    tags: ["JavaScript", "faster-whisper", "Docker"],
    repo: "https://github.com/pierrea5atwit/Interview_Web_App",
    points: [
      "Record an interview answer in the browser and get it transcribed and scored; recording auto-stops after five seconds of silence.",
      "Transcription runs server-side rather than through a third-party audio API.",
    ],
  },
  {
    kind: "projects",
    title: "Water Quality Classifier",
    mark: "python",
    when: "2025",
    tags: ["Python", "scikit-learn"],
    repo: "https://github.com/pierrea5atwit/waterQuality",
    points: [
      "Trained a random-forest classifier scoring water quality, returning both a quality score and a model-confidence score.",
      "Surfaces recommendations targeting the most pressing problem areas in a sample.",
    ],
  },
  {
    kind: "projects",
    title: "FSH: A POSIX Shell",
    mark: "c",
    org: "Operating Systems, Wentworth",
    when: "2026",
    tags: ["C"],
    repo: "https://github.com/pierrea5atwit/ShellPrgm",
    points: [
      "Process forking and execution via fork() and execvp(), command parsing and tokenization, and status monitoring with waitpid().",
    ],
  },
  {
    kind: "projects",
    title: "This Site",
    mark: "typescript",
    when: "2026",
    tags: ["TypeScript", "React", "Vite", "Canvas"],
    repo: "https://github.com/pierrea5atwit/andrew-portfol",
    live: "https://andrew-portfol.vercel.app",
    points: [
      "A hand-rolled wireframe globe drawn on a single canvas without a 3D library, with a gecko that walks its surface in spherical coordinates, chasing the cursor along great circles.",
      "The site doubles as a sandbox for TSX experiments.",
    ],
  },
  {
    kind: "projects",
    title: "Weather App",
    mark: "java",
    org: "Java, Open-Meteo + geocoding APIs",
    when: "2025",
    tags: ["Java"],
    repo: "https://github.com/pierrea5atwit/weatherAPIConnect",
    points: [
      "Looks up any city by geolocation and reports temperature, time and wind speed, handling invalid response codes and ambiguous city names.",
    ],
  },
  {
    kind: "projects",
    title: "StudyTool",
    mark: "javascript",
    org: "Group hackathon project",
    when: "2025",
    tags: ["JavaScript"],
    repo: "https://github.com/pierrea5atwit/StudyToolRepo",
    points: ["A hackathon build put together with a four-person team."],
  },

  /* ---- leadership ---- */
  {
    kind: "leadership",
    title: "Region 1 Membership Chair",
    mark: "nsbe",
    org: "National Society of Black Engineers",
    when: "Apr 2026 – present",
    where: "New England",
    points: [
      "Own membership data for 103 chapters and 2,800+ members across the Region 1 Membership Zone.",
      "Oversee an executive board of State Chairs, Pre-Collegiate, Professional and other committees.",
    ],
  },
  {
    kind: "leadership",
    title: "Vice President",
    mark: "nsbe",
    org: "National Society of Black Engineers, Wentworth",
    when: "Apr 2025 – 2026",
    where: "Boston, MA",
    points: [
      "Led a 110+ member chapter and an 11-person student executive board, overseeing membership engagement and chapter affairs.",
      "Chapter earned Regional Chapter of the Year, Chapter of the Month, and WIT student-organization program of the year.",
    ],
  },
  {
    kind: "leadership",
    title: "Career Peer Mentor",
    mark: "wentworth",
    org: "Wentworth Co-ops & Careers",
    when: "Aug 2025 – present",
    where: "Boston, MA",
    points: [
      "Host tutoring sessions and workshops building students' job-search skills and comfort in professional environments.",
      "Peer-reviewed resumes for 60+ students across the Schools of Computing & Cybersecurity.",
    ],
  },

  /* ---- education ---- */
  {
    kind: "education",
    title: "B.S. Computer Science",
    mark: "wentworth",
    org: "Wentworth Institute of Technology",
    when: "Expected Dec 2027",
    where: "Boston, MA",
    points: ["Minors in Data Science and Applied Math."],
  },
  {
    kind: "education",
    title: "Coursework",
    mark: "wentworth",
    org: "Wentworth Institute of Technology",
    tags: [
      "Operating Systems",
      "Databases",
      "AI Applications",
      "Software Engineering",
      "Cloud Computing",
      "Linear Algebra",
      "Probability",
      "Statistics",
      "Calculus",
      "Object-Oriented Programming",
    ],
  },
  {
    kind: "education",
    title: "AI4ALL Research Cohort",
    mark: "ai4all",
    when: "May – Oct 2026",
    points: [
      "Selected research cohort; produced the EquiBirth AI preterm-birth disparity study with a team of 7.",
    ],
  },
  {
    kind: "education",
    title: "Dean's List",
    mark: "wentworth",
    org: "Wentworth Institute of Technology",
    when: "Spring 2025",
  },

  /* ---- skills ---- */
  {
    kind: "skills",
    title: "Focus",
    tags: [
      "LLM integration & agent design",
      "Systems design",
      "Data visualization & processing",
      "Model evaluation",
    ],
  },
  {
    kind: "skills",
    title: "AI & Engineering",
    tags: [
      "Generative AI (Claude, Ollama)",
      "LLM integration",
      "Agentic systems",
      "RAG",
      "Memory architecture",
      "Model evaluation",
      "ChromaDB",
      "FastAPI",
      "Flask",
      "Docker",
      "Microsoft Azure",
    ],
  },
  {
    kind: "skills",
    title: "Analytics & Data",
    tags: [
      "SQL",
      "Snowflake",
      "scikit-learn",
      "pandas",
      "ETL pipelines",
      "Dashboards",
      "Data governance",
      "Fairness / bias auditing",
      "SQLite",
      "MongoDB",
      "Excel",
    ],
  },
  {
    kind: "skills",
    title: "Languages",
    tags: [
      "Python",
      "TypeScript / JavaScript",
      "C / C++",
      "Java",
      "Rust",
      "SQL",
      "React",
      "Node.js",
      "HTML",
      "MATLAB",
    ],
  },
  {
    kind: "skills",
    title: "Tools",
    tags: [
      "Git",
      "Claude Code",
      "VS Code",
      "pytest",
      "Vercel",
      "Netlify",
      "Render",
      "CodePen",
      "Slack",
      "Microsoft Office",
    ],
  },
  {
    kind: "skills",
    title: "Spoken",
    tags: ["English", "Haitian Creole", "French"],
  },
];

export const LINKS = {
  github: "https://github.com/pierrea5atwit",
  linkedin: "https://linkedin.com/in/andrew-pierre",
  email: "mailto:pierrea5@wit.edu",
};
