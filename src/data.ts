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
    tag: "Local AI agent",
    featured: true,
    blurb:
      "A local voice agent project designed to keep inference on device. My own LLM system named Apollo, currently on v5!",
    stack: ["Python", "Ollama", "whisper.cpp", "SQLite / FTS5", "FastAPI"],
    privateNote: "Private while in progress, happy to walk through the architecture.",
    caseStudy: {
      problem:
        "Voice assistants are most useful where you can least afford to trust an external source. Telling information about your calendar, your notes or your health means sending all of it to somebody else's servers.",
      built:
        "So I ran that whole loop on one laptop: speech to text through whisper, a local 8B Ollama model owning the machine, tools for memory and file storage, reading PDFs, and server management. The architecture includes perception, a \'cognitive\' core, and a system call inspired interface that allows me to execute actions on my server from my phone.",
      role:
        "Built the entire project from scratch, Claude Assisted",
      result:
        "It runs end to end with no cloud inference anywhere in the path, which was the whole point. Still in progress: what I am working on now is reliable inference and memory that survives a restart without accumulating junk.",
      metric: { value: "4", label: "independent memory lanes that spawn subagents" },
    },
  },
  {
    name: "EquiBirth AI",
    tag: "ML research",
    featured: true,
    blurb:
      "A study of who is most vulnerable when it comes to maternal care in the U.S. across 25M rows of data.",
    stack: ["Python", "scikit-learn", "Streamlit", "Colab"],
    repo: "https://github.com/ParshvCrafts/EquiBirth_AI",
    caseStudy: {
      problem:
        "Black mothers in the United States deliver preterm at roughly 12.3% against 7.5% for white mothers. Whether that gap is predictable from routine birth records, and whether a model that tried would be fair, are two different questions and both of them matter.",
      built:
        "A pipeline pulls and cleans 25 million CDC natality records from 2018 to 2024, and trains a series of classifiers on nativity data in order to predict, without label, whether the conditions of a birth produce a miscarriage or not.",
      role:
        "Designed the flow of the models: did system design, which classifiers to use, and how data moved between them.",
      result:
        "Data leakage was the big lesson. The model turned out more sensitive for high-risk groups, and the real cost showed up in a 2.74x likelihood for Black mothers to deliver preterm babies, which may identify a gap in medical treatment, yet also greatly exaggerates our data's findings.",
      metric: { value: "0.92 to 0.66", label: "AUC, once the leak was closed" },
    },
  },
  {
    name: "Pokémon AI Agent",
    tag: "Hybrid AI",
    blurb:
      "AI Models learn to play Pokemon! Designed a system of models each trained to win in unique parts of the game.",
    stack: ["Python", "scikit-learn", "pandas", "PokeAPI"],
    repo: "https://github.com/pierrea5atwit/nuzlockeSystem2",
    caseStudy: {
      problem:
        "A language model asked to play a battle will guess at math it could easily compute, and it guesses wrong when the numbers are close.",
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
    name: "InterviewAI Coach",
    tag: "Web app",
    blurb:
      "Record an interview answer in the browser and watch it be transcribed and scored! Session is run locally and goes away after use.",
    stack: ["JavaScript", "faster-whisper", "Docker"],
    repo: "https://github.com/pierrea5atwit/Interview_Web_App",
    caseStudy: {
      problem:
        "STAR answers only get better with reps, and responses need feedback. Mentoring peers gave me plenty of people to practise against and no way at all to practice alone, so I built a virtual training dummy.",
      built:
        "Record an answer in the browser and get it transcribed + scored, with recording system that stops itself after five seconds of silence so you don't have to touch the keyboard. Transcription runs server-side instead of going to an API.",
      role:
        "All of it, built out with Claude & what I had learned about what makes an answer stick.",
      result:
        "A working prototype, which I presented to representatives from the co-op office. Nobody used it after that, and the honest version of this entry says so: it proved the flow, not the product.",
    },
  },
  {
    name: "vGPU Under Load",
    tag: "Systems research",
    blurb:
      "An investigation into why rented NVIDIA vGPU instances that advertise identical capacity can vary by as much as 30% in runtime, simulating training over a virtual connection and measuring it with NVML and CuPy.",
    stack: ["Python", "CuPy", "NVML", "pytest"],
    repo: "https://github.com/pierrea5atwit/CloudResearchProject",
    caseStudy: {
      problem:
        "Is a rented, virtual GPUs fast enough to justify payment, or should you just purchase the hardware? The first step to test if buying compute is worth it is measuring a difference in performance.",
      built:
        "Simulated a heavy machine-learning workload, run on a virtual GPU connection. Instrumented with NVML and CuPy, run against instances that were sold as having identical capacity to NVIDIA Hardware.",
      role:
        "Solo research project for Cloud Computing course.",
      result:
        "Runtimes varied by as much as 30% between physical and virtual instances, where the physical compute beat virtual. This is a measured direction rather than a settled answer, but the next experiment would be testing how to push physical hardware.",
      metric: { value: "30%", label: "runtime spread across supposedly identical instances" },
    },
  },
  {
    name: "Water Quality Classifier",
    tag: "Machine Learning",
    blurb:
      "A random-forest model that scores water quality based off of the local environment, outputting a confidence score and recommendations on ways to improve performance.",
    stack: ["Python", "scikit-learn"],
    repo: "https://github.com/pierrea5atwit/waterQuality",
    caseStudy: {
      problem:
        "2025 Cornell University's Digital Agriculture Hackathon: Water Quality solutions for farmers that think ahead.",
      built:
        "A random-forest classifier trained on water quality and filter statistics. Designed a system that can pull data from a water source, and deliver a confidence score along with recommendations aimed at producing safer water for irrigating crops.",
      role:
        "Served as the team's \"lead tech specialist\"; Decided what our model should output, the basic system design, and implementation of confidence scoring engine w/o LLM tools.",
      result:
        "This was my first Python project and my first machine learning of any kind. It is on this list because it is where all of the above started, not because the model is good.",
    },
  },
  {
    name: "FSH",
    tag: "Systems",
    blurb:
      "A shell script re-written in C, mimicing process execution through the fork() and execvp() functions, status monitoring with waitpid().",
    stack: ["C"],
    repo: "https://github.com/pierrea5atwit/ShellPrgm",
    caseStudy: {
      problem:
        "A shell is the tool you use all the time, and so I wanted to explore the box that turns text into processes.",
      built:
        "A mock powershell in C.",
      role:
        "Coursework for Operating Systems.",
      result:
        "Got to practice OS vocabulary and got an A on this unit's test.",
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
 * 404ing in front of a visitor. Shape and size come from galleryDims.ts,
 * generated from the files, so the only thing written by hand is the title
 * and the note.
 */
export type Piece = {
  /** File name inside src/assets/gallery, e.g. "roof.jpg". */
  file: string;
  title: string;
  /** Why it is hanging here. One or two sentences, in his voice. */
  why: string;
};

export const GALLERY: Piece[] = [
  { file: "lake.jpeg", title: "New Hampshire Lake Scenes", why: "One of the nicest views I've seen! Wish I had pictures of the top." },
  { file: "dc_pic.jpeg", title: "The White House, Washington D.C.", why: "When it was cool." },
  { file: "portgal1.jpeg", title: "D.C. Portrait Gallery", why: "This picture inspired me to learn Muay Thai" },
  { file: "lightchurch.jpeg", title: "Freshman Year", why: "\'Yo did you get the lighting?\'" },
  { file: "friends.jpeg", title: "My Friends", why: "Everybody here has been friends since they were twelve!" },
  { file: "billboard.jpeg", title: "What do YOUth need?", why: "Hey, it's me!" }, // this might need to be zoomed in on
  { file: "deerpic.jpeg", title: "Me, in Nature", why: "I think the deer wished me good luck; This was my birthday." },
  { file: "bospic1.jpeg", title: "My City", why: "Born & Raised" }, //might be low quality
  { file: "r1_eboard.jpeg", title: "Region 1, June '26", why: "We cousins" }

];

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
