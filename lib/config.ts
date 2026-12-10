export const site = {
  name: "Dense AI",
  legalName: "Dense AI Technology Private Limited",
  tagline: "Human Data Infrastructure for AI.",
  email: "contact@denseai.in",
  hrEmail: "hr@denseai.in",
  address: "Shankargarh, Bara, Prayagraj - 212108, Uttar Pradesh",
  linkedin: "https://www.linkedin.com/company/densee-ai/",
  contributorWhatsApp: "https://chat.whatsapp.com/EU45uJmAx7lDuQkrGP3pjq",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
};

export const nav = [
  { label: "Services", href: "/services" },
  { label: "Workforce", href: "/workforce" },
  { label: "Quality", href: "/quality" },
  { label: "Solutions", href: "/solutions" },
  { label: "Founders", href: "/about#founders" },
  { label: "FAQ", href: "/#faq" },
];

export const footerLinks = [
  { label: "Services", href: "/services" },
  { label: "Industries", href: "/industries" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Workforce", href: "/workforce" },
  { label: "Quality", href: "/quality" },
  { label: "Solutions", href: "/solutions" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Join as a Freelancer", href: "/join-as-freelancer" },
  { label: "Freelancer Login", href: "/login" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export const raterSkillSuggestions = [
  "Data Annotation",
  "RLHF / Preference Ranking",
  "LLM Evaluation",
  "Coding / Python",
  "TypeScript / JS",
  "Medical Review",
  "Legal Review",
  "Creative & Technical Writing",
  "Translation & Localization",
  "Audio Transcription",
  "Computer Vision / Bounding Box",
  "Fact Verification",
] as const;

export const raterDomainOptions = [
  "Coding",
  "Medical",
  "Legal",
  "Writing",
  "Translation",
  "Data Labeling",
  "LLM Evaluation",
  "Audio & Speech",
  "Computer Vision",
  "Finance & Business",
] as const;

export const raterLanguageSuggestions = [
  "English",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Portuguese",
  "Arabic",
  "Japanese",
  "Korean",
  "Mandarin",
  "Bengali",
  "Tamil",
  "Telugu",
  "Marathi",
] as const;

export const capabilities = [
  "Scalable workforce",
  "Data quality",
  "Multilingual",
  "Human review",
  "Project management",
  "AI-ready data",
];

export const infraSteps = [
  {
    number: "01",
    title: "Client requirements",
    description: "Understand the data, task and quality requirements for the project.",
  },
  {
    number: "02",
    title: "Workflow design",
    description: "Design instructions, tooling and review stages around the task.",
  },
  {
    number: "03",
    title: "Contributor network",
    description: "Qualify and onboard contributors suited to the project.",
  },
  {
    number: "04",
    title: "Quality control",
    description: "Review, correct and validate output against project standards.",
  },
  {
    number: "05",
    title: "Validated dataset",
    description: "Deliver a dataset that has passed the agreed quality checks.",
  },
];

export type ServiceItem = {
  number: string;
  slug: string;
  title: string;
  primaryKeyword: string;
  metaTitle: string;
  metaDescription: string;
  shortDescription: string;
  description: string;
  longOverview: readonly string[];
  details: readonly string[];
  useCases: readonly string[];
  faqs: readonly { question: string; answer: string }[];
};

export const services: ServiceItem[] = [
  {
    number: "01",
    slug: "data-collection",
    title: "AI Data Collection",
    primaryKeyword: "AI data collection",
    metaTitle: "AI Data Collection Services — Custom Datasets | Dense AI",
    metaDescription:
      "Collect structured real-world text, speech, image, and multilingual datasets with vetted human contributors and QA checks. Request a pilot.",
    shortDescription:
      "Structured real-world data across people, languages, environments and use cases.",
    description:
      "Structured real-world AI data collection designed around project-specific demographics, languages, and quality standards.",
    longOverview: [
      "Training reliable machine learning systems starts with representative real-world data rather than scraped or synthetic substitutes alone. Dense AI manages end-to-end AI data collection workflows across text prompts, conversational dialogues, natural speech recordings, and real-environment visual captures.",
      "Every collection campaign begins with clear consent protocols, contributor qualification gates, and demographic or locale targeting across India, the US, and global markets. Project managers monitor coverage continuously so edge cases and underrepresented accents or regions are captured cleanly.",
      "Before any dataset leaves our workflow, dedicated QA reviewers validate metadata completeness, formatting consistency, and rubric compliance—giving ML engineering teams clean, model-ready assets from day one.",
    ],
    details: [
      "Define collection criteria, demographic coverage, instructions, and qualification requirements.",
      "Coordinate vetted contributors and managed operations across target languages and environments.",
      "Apply multi-stage review, deduplication, and schema validation before delivery.",
    ],
    useCases: [
      "Domain-specific prompt and instruction datasets",
      "Multi-accent speech and wake-word recordings",
      "Document, receipt, and real-world OCR captures",
      "Multilingual conversational and regional dialect corpora",
    ],
    faqs: [
      {
        question: "How does Dense AI source contributors for data collection?",
        answer:
          "Contributors are screened by language fluency, location, device or domain criteria, and project-specific qualification checks before starting collection tasks.",
      },
      {
        question: "Can we run a small collection pilot before scaling?",
        answer:
          "Yes. Most AI teams start with a controlled pilot to validate guidelines, metadata schemas, and QA pass rates before expanding volume.",
      },
    ],
  },
  {
    number: "02",
    slug: "data-annotation",
    title: "AI Data Annotation",
    primaryKeyword: "AI data annotation",
    metaTitle: "AI Data Annotation Services — High-Accuracy QA | Dense AI",
    metaDescription:
      "Scale accurate AI data annotation for text, classification, NER, and structured outputs with vetted human raters and multi-layer QA. Get a quote.",
    shortDescription:
      "Human labeling for training datasets, classification, segmentation and structured outputs.",
    description:
      "Human-powered AI data annotation for classification, entity extraction, segmentation, and structured model-training datasets.",
    longOverview: [
      "Accurate AI data annotation is the foundation of supervised fine-tuning, search relevance, classification, and extraction models. Inconsistent labels introduce noise that no hyperparameter tuning can fix downstream.",
      "Dense AI pairs trained annotators with clear taxonomy rubrics, edge-case examples, and calibrated qualification tests. Instead of relying on unverified crowd labor, dedicated project leads manage throughput, track inter-annotator agreement, and update instructions whenever edge cases emerge.",
      "Whether you need 2,000 high-nuance legal entities or 250,000 structured product tags, our pilot-to-production workflow ensures consistent formatting in JSON, JSONL, CSV, or custom client schemas.",
    ],
    details: [
      "Create task instructions, taxonomy definitions, and edge-case examples around your schema.",
      "Qualify domain-matched annotators and track agreement metrics continuously.",
      "Review, adjudicate, and validate annotated outputs against project acceptance thresholds.",
    ],
    useCases: [
      "Named Entity Recognition (NER) & structured JSON extraction",
      "Intent, sentiment, and multi-label text classification",
      "Search relevance and e-commerce catalog tagging",
      "OCR verification and document layout labeling",
    ],
    faqs: [
      {
        question: "How do you maintain label consistency across large datasets?",
        answer:
          "We run calibration batches, inject benchmark checks, and use secondary human QA reviewers to adjudicate disagreements and prevent label drift.",
      },
      {
        question: "Which domains can Dense AI annotate?",
        answer:
          "We support general NLP, coding, medical, legal, finance, e-commerce, and multilingual workflows through domain-screened raters.",
      },
    ],
  },
  {
    number: "03",
    slug: "rlhf",
    title: "RLHF & Human Feedback",
    primaryKeyword: "RLHF services",
    metaTitle: "RLHF & Human Feedback Workflows for LLMs | Dense AI",
    metaDescription:
      "Align LLMs with vetted RLHF services: preference ranking, SFT demonstrations, rubric scoring, and red-teaming by domain raters. Request a pilot.",
    shortDescription:
      "RLHF preference ranking, SFT writing, and structured human feedback for aligning AI models.",
    description:
      "Reinforcement Learning from Human Feedback (RLHF), preference ranking, SFT demonstrations, and red-teaming for safer, sharper AI systems.",
    longOverview: [
      "RLHF (Reinforcement Learning from Human Feedback) bridges the gap between raw next-token prediction and helpful, truthful, policy-aligned AI assistants. Poor preference data teaches models superficial verbosity or factual hallucinations.",
      "Dense AI staffs RLHF workflows with vetted raters—including coding, analytical writing, medical, and legal specialists—who evaluate multi-turn conversations against granular rubrics covering instruction following, factuality, reasoning depth, and safety.",
      "From crafting high-signal Supervised Fine-Tuning (SFT) demonstrations to pairwise preference ranking and adversarial red-teaming, our managed QA layers verify explanations and resolve rater disagreement before delivery.",
    ],
    details: [
      "Design pairwise preference ranking, Likert scoring, and SFT demonstration rubrics.",
      "Qualify domain specialists (coding, STEM, writing, medical, legal) before production.",
      "Audit rater rationales and resolve preference disagreements through senior QA checks.",
    ],
    useCases: [
      "Pairwise LLM preference ranking for reward modeling",
      "Multi-turn SFT prompt and ideal-response authoring",
      "Code generation verification and unit-test validation",
      "Adversarial safety red-teaming and refusal calibration",
    ],
    faqs: [
      {
        question: "Can Dense AI provide specialized raters for coding or STEM RLHF?",
        answer:
          "Yes. Our onboarding pipeline verifies technical skills, education, and work experience so coding and domain tasks are routed only to qualified specialists.",
      },
      {
        question: "Do raters provide written justifications with preference rankings?",
        answer:
          "Yes. Workflows can require structured rationales explaining why one response outperforms another across accuracy, completeness, and safety.",
      },
    ],
  },
  {
    number: "04",
    slug: "llm-evaluation",
    title: "LLM Evaluation",
    primaryKeyword: "LLM evaluation",
    metaTitle: "Human LLM Evaluation & AI Benchmarking Services | Dense AI",
    metaDescription:
      "Benchmark LLM accuracy, hallucination rates, RAG grounding, and instruction following with structured human evaluation teams. Partner with us.",
    shortDescription:
      "Human evaluation of AI responses, instruction following, grounding, relevance and safety.",
    description:
      "Structured human LLM evaluation to benchmark response accuracy, RAG grounding, instruction following, and safety across model versions.",
    longOverview: [
      "Automated LLM-as-a-judge metrics often miss subtle hallucinations, broken tool calls, or tone mismatches in real user prompts. Human LLM evaluation provides ground-truth signal before you ship a new prompt template, RAG retriever, or fine-tuned checkpoint.",
      "Dense AI designs evaluation harnesses tailored to your product rubric—measuring factual grounding against retrieved context, multi-step reasoning integrity, citation accuracy, and policy compliance.",
      "Our evaluators score blind A/B model comparisons and surface recurring failure clusters so engineering teams know exactly what improved and what regressed.",
    ],
    details: [
      "Translate product quality goals into repeatable human evaluation rubrics.",
      "Execute blind A/B model comparisons and RAG hallucination audits.",
      "Deliver scored datasets with error-category breakdowns for rapid iteration.",
    ],
    useCases: [
      "RAG citation and faithfulness verification",
      "Pre-release blind A/B checkpoint benchmarking",
      "Agentic tool-use and multi-step reasoning audits",
      "Multilingual fluency and cultural tone evaluation",
    ],
    faqs: [
      {
        question: "How is human LLM evaluation structured to reduce bias?",
        answer:
          "Responses are anonymized and randomized in blind side-by-side reviews, with clear rubric definitions and secondary QA spot checks.",
      },
      {
        question: "Can evaluations be run regularly on new model releases?",
        answer:
          "Yes. Teams can run recurring weekly or per-release evaluation batches against a consistent golden prompt suite.",
      },
    ],
  },
  {
    number: "05",
    slug: "translation-localization",
    title: "Translation & Localization",
    primaryKeyword: "AI translation and localization",
    metaTitle: "AI Translation, Localization & Multilingual Data | Dense AI",
    metaDescription:
      "Human translation, post-editing, and multilingual AI evaluation across Indian and global languages for culturally accurate AI products.",
    shortDescription:
      "Multilingual translation, MT post-editing, and regional AI data workflows across languages.",
    description:
      "Human translation, machine translation post-editing, and culturally grounded multilingual AI evaluation across Indian and global languages.",
    longOverview: [
      "Global AI products fail when non-English prompts receive literal translations that miss local idioms, script mixing, or formal register. High-performing multilingual models require native speakers who understand cultural context.",
      "Dense AI coordinates verified native-language contributors across English, Hindi, Bengali, Tamil, Telugu, Marathi, Spanish, French, German, Arabic, and additional requested locales.",
      "From parallel corpus creation and MT post-editing to regional LLM evaluation and code-mixed Hinglish review, every deliverable goes through language-specific quality checks.",
    ],
    details: [
      "Screen native speakers by language pair, regional dialect, and domain fluency.",
      "Run translation, MT post-editing (MTPE), and localization QA workflows.",
      "Validate cultural appropriateness, terminology consistency, and script accuracy.",
    ],
    useCases: [
      "Machine Translation Post-Editing (MTPE) and parallel corpora",
      "Code-mixed (e.g., Hinglish) conversational evaluation",
      "Multilingual prompt localization and safety review",
      "Regional customer-support intent classification",
    ],
    faqs: [
      {
        question: "Which languages does Dense AI support?",
        answer:
          "We actively support English, major Indian languages (Hindi, Tamil, Telugu, Bengali, Marathi), and global languages, and can recruit targeted locales on request.",
      },
      {
        question: "Do native speakers review translated AI outputs?",
        answer:
          "Yes. Multilingual workflows are assigned only to verified speakers of the target language and checked by language-aware QA reviewers.",
      },
    ],
  },
  {
    number: "06",
    slug: "content-moderation",
    title: "Content Moderation",
    primaryKeyword: "AI content moderation services",
    metaTitle: "AI Content Moderation & Trust Safety Workflows | Dense AI",
    metaDescription:
      "Human-in-the-loop content moderation, AI safety labeling, and policy enforcement datasets across text, images, and audio. Request a workflow.",
    shortDescription:
      "Policy-aligned human review, toxicity labeling, and AI safety moderation workflows.",
    description:
      "Human-in-the-loop content moderation and safety dataset labeling to train guardrails and keep AI applications policy-compliant.",
    longOverview: [
      "Generative AI apps and user-generated platforms face constant exposure to spam, hate speech, prompt injection, and policy violations. Automated classifiers alone struggle with sarcasm, regional slang, and evolving adversarial patterns.",
      "Dense AI builds structured content moderation and safety-labeling pipelines shaped strictly around your trust-and-safety taxonomy. Trained reviewers classify borderline content, label guardrail training sets, and flag emerging policy edge cases.",
      "Role-based access controls and clear escalation paths ensure sensitive moderation workflows remain auditable and consistent.",
    ],
    details: [
      "Map platform trust-and-safety policies into clear reviewer decision trees.",
      "Label toxicity, PII, spam, and adversarial prompt-injection datasets.",
      "Audit borderline classifications with secondary safety QA reviewers.",
    ],
    useCases: [
      "LLM input/output safety guardrail datasets",
      "User-generated text and comment moderation",
      "Regional slang and hate-speech detection labeling",
      "Policy escalation and appeal review queues",
    ],
    faqs: [
      {
        question: "Can Dense AI label custom safety taxonomies?",
        answer:
          "Yes. Moderation workflows are configured around your exact policy definitions, severity tiers, and escalation criteria.",
      },
      {
        question: "How is reviewer consistency tracked on subjective policy calls?",
        answer:
          "We pair clear edge-case examples with calibration tests and secondary review audits on high-ambiguity items.",
      },
    ],
  },
  {
    number: "07",
    slug: "image-video",
    title: "Image & Video",
    primaryKeyword: "image and video annotation",
    metaTitle: "Image & Video Annotation Services for Computer Vision | Dense AI",
    metaDescription:
      "Precision bounding boxes, polygons, keypoints, and frame-by-frame video tracking for computer vision models. Start a pilot with Dense AI.",
    shortDescription:
      "Computer-vision annotation across images, frames, objects, keypoints and sequences.",
    description:
      "Computer-vision annotation across images, video frames, bounding boxes, polygons, keypoints, and temporal event sequences.",
    longOverview: [
      "Computer vision models in retail, mobility, healthcare, and industrial automation depend on tight geometric boundaries and consistent object IDs across video frames.",
      "Dense AI supports image classification, 2D bounding boxes, polygon segmentation, keypoint/pose annotation, and multi-frame object tracking—reviewed against pixel-tolerance and occlusion guidelines.",
      "Every project uses pilot calibration so edge cases such as overlapping objects, low-light frames, and partial occlusions are labeled uniformly across the entire dataset.",
    ],
    details: [
      "Support bounding boxes, polygons, keypoints, and image-level attributes.",
      "Design frame-accurate object tracking and temporal action labeling for video.",
      "Verify geometric tightness and class consistency before dataset delivery.",
    ],
    useCases: [
      "Retail shelf and product SKU detection",
      "Traffic, pedestrian, and dashcam frame tracking",
      "Pose estimation and activity recognition sequences",
      "Visual defect and document region annotation",
    ],
    faqs: [
      {
        question: "Do you handle temporal object tracking across video clips?",
        answer:
          "Yes. Annotators maintain consistent object IDs, entry/exit timestamps, and action labels across multi-frame sequences.",
      },
    ],
  },
  {
    number: "08",
    slug: "audio-speech",
    title: "Audio & Speech",
    primaryKeyword: "audio and speech data annotation",
    metaTitle: "Audio Transcription & Speech Data Annotation | Dense AI",
    metaDescription:
      "Accurate speech collection, verbatim transcription, speaker diarization, and audio event tagging across accents and languages.",
    shortDescription:
      "Speech collection, transcription, classification and audio labeling workflows.",
    description:
      "Speech data collection, verbatim and clean transcription, speaker diarization, and acoustic event tagging workflows.",
    longOverview: [
      "Automatic Speech Recognition (ASR) and voice AI assistants degrade rapidly when exposed to regional accents, background noise, or domain terminology not represented in training transcripts.",
      "Dense AI manages end-to-end audio and speech workflows: recruiting diverse speakers, transcribing audio with strict punctuation and timestamp rules, and tagging acoustic events or speaker turns.",
      "Native-language QA reviewers spot-check audio-to-text alignment, speaker labels, and noise tags so speech models generalize reliably in production.",
    ],
    details: [
      "Recruit qualified speakers and transcribers for target accents and domains.",
      "Execute verbatim transcription, diarization, and timestamped event labeling.",
      "Audit audio-text alignment and lexicon rules prior to delivery.",
    ],
    useCases: [
      "ASR training transcripts across regional Indian and global accents",
      "Call-center speaker diarization and sentiment tagging",
      "Voice-assistant intent and wake-word verification",
      "Environmental sound and acoustic event classification",
    ],
    faqs: [
      {
        question: "Can you follow custom transcription conventions?",
        answer:
          "Yes. Annotators follow your exact formatting rules for filler words, timestamps, speaker tags, and code-switched speech.",
      },
    ],
  },
  {
    number: "09",
    slug: "quality-validation",
    title: "Quality & Validation",
    primaryKeyword: "AI data quality assurance",
    metaTitle: "AI Data Quality Assurance & Validation Workflows | Dense AI",
    metaDescription:
      "Audit existing training datasets, benchmark label accuracy, and run multi-stage human validation before model training. Partner with Dense AI.",
    shortDescription:
      "Human and automated checks to identify errors and maintain project standards.",
    description:
      "Independent dataset auditing, error correction, and multi-stage human validation to ensure AI training data meets strict acceptance criteria.",
    longOverview: [
      "Even internally labeled or vendor-supplied datasets often carry hidden schema bugs, stale guidelines, or annotator drift that quietly cap model accuracy.",
      "Dense AI provides standalone AI data quality assurance and validation layers: auditing stratified samples, measuring agreement against golden standards, correcting mislabeled records, and documenting root-cause taxonomy gaps.",
      "Whether paired with our annotation pods or run as an independent audit on your existing corpus, quality validation turns noisy datasets into reliable benchmarks.",
    ],
    details: [
      "Define measurable project-specific acceptance thresholds and audit sampling plans.",
      "Combine automated schema validation with multi-layer human review and correction.",
      "Deliver clean corrected datasets alongside clear quality audit summaries.",
    ],
    useCases: [
      "Independent QA audit on legacy or third-party datasets",
      "Golden evaluation set curation and verification",
      "Taxonomy ambiguity diagnostics and rubric refinement",
      "Pre-training schema and completeness validation",
    ],
    faqs: [
      {
        question: "Can Dense AI audit a dataset annotated by another vendor?",
        answer:
          "Yes. We run stratified quality audits, quantify error rates by category, and optionally remediate flagged records.",
      },
    ],
  },
];

export const serviceDetails = services;

export const workforcePillars = [
  {
    title: "Verified",
    description: "Contributors are screened and qualified for appropriate projects.",
  },
  {
    title: "Trained",
    description: "Project-specific instructions and examples are provided before work begins.",
  },
  {
    title: "Managed",
    description: "Project managers monitor progress, quality and delivery.",
  },
];

export const qualitySteps = [
  { number: "01", title: "Clear instructions" },
  { number: "02", title: "Qualification" },
  { number: "03", title: "Task execution" },
  { number: "04", title: "Human review" },
  { number: "05", title: "Final check" },
];

export const qualityCards = [
  {
    title: "Multiple Review Layers",
    description: "Work can pass through more than one review stage before delivery.",
  },
  {
    title: "Project-Specific QA",
    description: "Quality checks are shaped around the requirements of each project.",
  },
  {
    title: "Responsible Operations",
    description: "Workflows are run with clear accountability at every stage.",
  },
];

export const securityCards = [
  {
    key: "access",
    title: "Controlled Access",
    description: "Access to project data can be limited to approved contributors and staff.",
  },
  {
    key: "roles",
    title: "Role-Based Workflows",
    description: "Tasks and permissions can be split by role across the workflow.",
  },
  {
    key: "audits",
    title: "Quality Audits",
    description: "Output can be periodically audited against project standards.",
  },
  {
    key: "delivery",
    title: "Secure Delivery",
    description: "Datasets can be delivered through agreed, project-specific channels.",
  },
  {
    key: "handling",
    title: "Project-Specific Handling",
    description: "Handling requirements can be incorporated into the workflow design.",
  },
  {
    key: "monitoring",
    title: "Access Monitoring",
    description: "Activity within a project's workflow can be monitored and logged.",
  },
] as const;

export const pilotSteps = [
  {
    number: "01",
    title: "Define",
    description: "Understand the task, data and quality requirements.",
  },
  {
    number: "02",
    title: "Pilot",
    description: "Run a controlled initial workflow.",
  },
  {
    number: "03",
    title: "Validate",
    description: "Review quality, instructions and operational requirements.",
  },
  {
    number: "04",
    title: "Scale",
    description: "Expand the workforce and workflow once requirements are validated.",
  },
];

export const whyPillars = [
  {
    title: "Human-Centered",
    description: "Human judgment for tasks where quality and context matter.",
  },
  {
    title: "Operationally Managed",
    description: "Structured workflows, project management and quality control.",
  },
  {
    title: "Flexible",
    description: "Workflows can be designed around project-specific requirements.",
  },
  {
    title: "Quality-Focused",
    description: "Validation and review are incorporated throughout the process.",
  },
];

export type Founder = {
  name: string;
  role: string;
  focus: string;
  image: string;
  linkedin: string;
};

export const founders: Founder[] = [
  {
    name: "Anikesh Aman",
    role: "Co-Founder & CEO",
    focus: "Technology, data & product",
    image: "/founders/anikesh.jpg",
    linkedin: "https://www.linkedin.com/in/anikesh-aman-527404210/",
  },
  {
    name: "Arpita",
    role: "Co-Founder & COO",
    focus: "Operations & workforce",
    image: "/founders/arpita.jpg",
    linkedin: "https://www.linkedin.com/in/arpita-dwivedi-5a21213a5",
  },
];

export const faqs = [
  {
    question: "What kinds of AI data projects can Dense AI support?",
    answer:
      "Data collection, annotation, image and video workflows, audio and speech, multilingual data, LLM evaluation, human feedback and quality validation.",
  },
  {
    question: "How do you qualify contributors?",
    answer:
      "Requirements can be defined around skills, languages, experience and project-specific qualification or training.",
  },
  {
    question: "How is quality managed?",
    answer:
      "Quality can be built into instructions, qualification, task execution, validation, human review, secondary QA, correction and final checks.",
  },
  {
    question: "Can we start with a pilot?",
    answer:
      "Yes. A pilot-to-scale workflow can validate instructions, workforce requirements and quality controls before larger production.",
  },
  {
    question: "What types of data can you work with?",
    answer:
      "Examples include text, images, video, audio, speech and multilingual data, depending on project requirements.",
  },
  {
    question: "How do I start a project?",
    answer:
      "Contact Dense AI with your data type, approximate volume, languages, timeline and quality requirements.",
  },
];

export const roleOptions = ["Client", "Vendor"] as const;

export const projectTypeOptions = [
  "Data Collection",
  "Data Annotation",
  "Image / Video",
  "Audio / Speech",
  "LLM Evaluation",
  "Human Feedback",
  "Other",
] as const;

export const dataTypeOptions = [
  "Text",
  "Image",
  "Video",
  "Audio",
  "Speech",
  "Multilingual",
  "Mixed",
  "Other",
] as const;

export const solutionTypes = [
  {
    title: "Training Data",
    description: "Collection and annotation workflows for datasets used in model development.",
  },
  {
    title: "Evaluation Data",
    description: "Human evaluation and feedback workflows for testing AI systems.",
  },
  {
    title: "Multimodal Data",
    description: "Human workflows across text, image, video, audio and speech.",
  },
  {
    title: "Language Data",
    description: "Project-specific multilingual collection, review and evaluation workflows.",
  },
];
