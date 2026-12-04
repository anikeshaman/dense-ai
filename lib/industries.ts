export type IndustryDetail = {
  slug: string;
  name: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  summary: string;
  answerFirst: string;
  deliverables: string[];
  raterProfile: string;
  qaProtocol: string[];
  relatedServiceSlugs: string[];
  faqs: { question: string; answer: string }[];
};

export const MIN_PROGRAMMATIC_WORDS = 120;

/**
 * Anti-doorway quality gate: ensures every programmatic industry page contains
 * substantial unique copy, deliverables, and FAQs before allowing indexation
 * or inclusion in XML sitemaps.
 */
export function isIndustryIndexable(item: IndustryDetail): boolean {
  const combinedText = [
    item.summary,
    item.answerFirst,
    item.raterProfile,
    ...item.deliverables,
    ...item.qaProtocol,
    ...item.faqs.flatMap((f) => [f.question, f.answer]),
  ].join(" ");
  const wordCount = combinedText.trim().split(/\s+/).length;
  return (
    wordCount >= MIN_PROGRAMMATIC_WORDS &&
    item.deliverables.length >= 3 &&
    item.qaProtocol.length >= 3 &&
    item.faqs.length >= 2
  );
}

export const industryDetails: IndustryDetail[] = [
  {
    slug: "foundation-models-generative-ai",
    name: "Foundation Models & Generative AI",
    metaTitle: "Generative AI & LLM Training Data Services | Dense AI",
    metaDescription:
      "Scale SFT demonstrations, RLHF pairwise preference ranking, and red-teaming evaluations for foundation models with vetted human raters.",
    primaryKeyword: "generative AI training data",
    summary:
      "Pre-training curation, Supervised Fine-Tuning (SFT) writing, RLHF preference ranking, and adversarial safety red-teaming for LLM labs.",
    answerFirst:
      "Foundation model teams rely on calibrated human raters to write multi-step SFT demonstrations, rank candidate completions in RLHF workflows, and probe refusal boundaries during safety red-teaming. Dense AI aligns rater credentials and grading rubrics directly to each model release target.",
    deliverables: [
      "Pairwise preference ranking with structured rubric rationales",
      "Multi-turn reasoning, instruction-following, and tool-use SFT traces",
      "Adversarial red-teaming prompts and hallucination audits",
      "RAG faithfulness and citation accuracy benchmarking",
    ],
    raterProfile:
      "Evaluators vetted for analytical writing, logic verification, and rubric calibration before production access.",
    qaProtocol: [
      "Calibration pilot on 500–1,000 golden prompts to lock inter-annotator agreement",
      "Blind secondary review on disputed pairwise rankings",
      "Schema-validated JSONL preference exports compatible with RLHF/DPO pipelines",
    ],
    relatedServiceSlugs: ["rlhf", "llm-evaluation", "content-moderation"],
    faqs: [
      {
        question: "What post-training formats does Dense AI support for LLM labs?",
        answer:
          "Dense AI delivers SFT prompt-response pairs, chosen/rejected RLHF/DPO preference datasets, and rubric-scored evaluation reports exported in JSONL or custom schemas.",
      },
      {
        question: "Can Dense AI supply domain specialists for frontier evals?",
        answer:
          "Yes. Raters are filtered by verified education, coding, STEM, legal, medical, and multilingual profiles inside our admin vetting pipeline.",
      },
    ],
  },
  {
    slug: "software-engineering-coding-ai",
    name: "Software Engineering & Coding AI",
    metaTitle: "Coding AI Evaluation & Code Annotation Services | Dense AI",
    metaDescription:
      "Vetted software engineers evaluate code generation, debug repositories, write unit tests, and score technical RLHF prompts for coding assistants.",
    primaryKeyword: "AI coding evaluation",
    summary:
      "Code generation evaluation, unit-test verification, repository-level debugging traces, and multi-language syntax review by software specialists.",
    answerFirst:
      "Coding assistants fail in production when training datasets lack executable verification. Dense AI assigns Python, TypeScript, Java, SQL, Go, and C++ evaluation tasks exclusively to software developers who execute snippets, catch subtle logic regressions, and verify edge-case handling.",
    deliverables: [
      "Python, TypeScript, Java, Go, and SQL debugging and code review traces",
      "Executable unit test authoring and edge-case assertion datasets",
      "Pairwise preference scoring of IDE autocomplete and agent patches",
      "Technical documentation, API usage, and architecture explanation grading",
    ],
    raterProfile:
      "Verified software engineers with GitHub/portfolio history and technical domain approval.",
    qaProtocol: [
      "Reproducible test-case checks before accepting SFT coding completions",
      "Senior engineer adjudication for multi-file refactoring tasks",
      "Checks against unsafe patterns, deprecated APIs, and hallucinated packages",
    ],
    relatedServiceSlugs: ["rlhf", "llm-evaluation", "data-annotation"],
    faqs: [
      {
        question: "Which programming languages do Dense AI coding raters cover?",
        answer:
          "Core coverage includes Python, JavaScript, TypeScript, SQL, Java, C++, Go, and shell scripting, matched to each project's stack requirements.",
      },
      {
        question: "Can developers apply to work remotely on coding AI tasks?",
        answer:
          "Yes. Software engineers can apply through Join as a Freelancer, list their technical stack and GitHub URL, and qualify for coding evaluation projects.",
      },
    ],
  },
  {
    slug: "healthcare-life-sciences-ai",
    name: "Healthcare & Life Sciences AI",
    metaTitle: "Healthcare & Medical AI Data Annotation Services | Dense AI",
    metaDescription:
      "Clinical terminology extraction, medical note structuring, and domain-verified LLM evaluation routed to screened healthcare contributors.",
    primaryKeyword: "healthcare AI data annotation",
    summary:
      "Clinical terminology extraction, medical note structuring, and domain-verified prompt evaluation routed to screened healthcare professionals.",
    answerFirst:
      "Healthcare AI requires strict terminology fidelity across diagnoses, medications, and clinical disclaimers. Dense AI routes medical text annotation and clinical LLM evaluation tasks only to verified life-sciences and medical specialists operating under controlled access guidelines.",
    deliverables: [
      "Medical Named Entity Recognition (symptoms, dosages, procedures)",
      "De-identified clinical summary quality and hallucination audits",
      "Patient-facing chatbot tone, safety, and escalation boundary evaluation",
      "Medical imaging region-of-interest tagging under project-specific SOPs",
    ],
    raterProfile:
      "Medical graduates, clinical researchers, and life-sciences domain specialists vetted during onboarding.",
    qaProtocol: [
      "Explicit taxonomy rules for medical abbreviations and dosage spans",
      "Multi-stage specialist adjudication for high-stakes clinical prompts",
      "Role-scoped workspace controls aligned with client de-identification rules",
    ],
    relatedServiceSlugs: ["data-annotation", "llm-evaluation", "quality-validation"],
    faqs: [
      {
        question: "Who reviews healthcare AI prompts on Dense AI?",
        answer:
          "Medical and life-sciences projects are restricted to raters whose education and domain credentials pass verification in the admin review queue.",
      },
      {
        question: "How does Dense AI handle sensitive clinical data?",
        answer:
          "Projects use role-based task assignments, explicit confidentiality guidelines, and client-supplied de-identified text or approved sandboxed workflows.",
      },
    ],
  },
  {
    slug: "legal-risk-compliance-ai",
    name: "Legal, Risk & Compliance AI",
    metaTitle: "Legal AI Data Annotation & Compliance Evaluation | Dense AI",
    metaDescription:
      "Contract clause classification, citation verification, and policy compliance labeling by vetted legal reviewers for legal-tech AI teams.",
    primaryKeyword: "legal AI data annotation",
    summary:
      "Clause classification, contract review ground-truth labeling, and policy adherence verification handled under role-based access controls.",
    answerFirst:
      "Legal AI systems cannot tolerate fabricated citations or misclassified liability clauses. Dense AI staffs legal annotation and LLM evaluation pods with trained legal reviewers who verify statutory references, map contract clause hierarchies, and flag unsupported reasoning.",
    deliverables: [
      "Contract clause extraction (indemnity, termination, confidentiality, jurisdiction)",
      "Case-law citation and statutory grounding verification for RAG tools",
      "Regulatory policy compliance and risk-tier classification",
      "Pairwise RLHF evaluation on legal memo drafting and summarization",
    ],
    raterProfile:
      "Law graduates, paralegals, and compliance specialists verified for domain literacy.",
    qaProtocol: [
      "Exact span-boundary checks for multi-clause legal definitions",
      "Citation-checking rubrics verifying source presence vs. hallucination",
      "Auditable reviewer logs and multi-pass QA sign-off",
    ],
    relatedServiceSlugs: ["data-annotation", "llm-evaluation", "quality-validation"],
    faqs: [
      {
        question: "Can Dense AI audit RAG hallucinations in legal assistants?",
        answer:
          "Yes. Legal reviewers compare generated legal answers line-by-line against retrieved source statutes or contracts to score faithfulness and missing caveats.",
      },
      {
        question: "What deliverables are exported for contract NLP pipelines?",
        answer:
          "Exports include character-offset entity spans, clause classification JSON/JSONL, and edge-case discrepancy logs.",
      },
    ],
  },
  {
    slug: "ecommerce-search-retail-ai",
    name: "E-Commerce, Search & Retail AI",
    metaTitle: "E-Commerce Search Relevance & Catalog AI Labeling | Dense AI",
    metaDescription:
      "Improve product search ranking, catalog attribute tagging, review moderation, and retail computer vision datasets with managed human raters.",
    primaryKeyword: "ecommerce AI data annotation",
    summary:
      "Search relevance grading, catalog attribute normalization, multilingual product localization, and visual shelf/SKU object labeling.",
    answerFirst:
      "E-commerce search and recommendation models depend on nuanced buyer intent judgments. Dense AI teams grade query-to-product relevance, normalize noisy merchant catalog attributes, moderate user reviews, and label retail SKUs across Indian and global storefronts.",
    deliverables: [
      "Search query-product relevance grading (Exact, Substitute, Complement, Irrelevant)",
      "Product taxonomy & attribute normalization across marketplaces",
      "Multilingual catalog localization and review sentiment moderation",
      "Retail shelf SKU bounding boxes and visual defect tagging",
    ],
    raterProfile:
      "Multilingual commerce analysts and precision image annotators trained on marketplace rubrics.",
    qaProtocol: [
      "Golden relevance sets calibrated per category (apparel, electronics, grocery)",
      "Weekly drift audits tracking seasonal query intent shifts",
      "Fast batch turnaround tuned for large SKU catalog refreshes",
    ],
    relatedServiceSlugs: ["data-annotation", "image-video", "content-moderation"],
    faqs: [
      {
        question: "How does search relevance grading improve conversion?",
        answer:
          "Structured human relevance judgments train ranking models to surface true matches over keyword-stuffed listings, reducing zero-result or irrelevant clicks.",
      },
      {
        question: "Can Dense AI localize catalogs for regional Indian languages?",
        answer:
          "Yes. Native bilingual raters localize product titles, attributes, and search synonyms across Hindi, Tamil, Telugu, Bengali, Marathi, and global languages.",
      },
    ],
  },
  {
    slug: "voice-speech-multilingual-ai",
    name: "Voice, Speech & Multilingual Platforms",
    metaTitle: "Multilingual & Regional Speech AI Data Services | Dense AI",
    metaDescription:
      "Build accurate ASR and conversational AI across Indian and global accents with native transcription, speaker diarization, and code-mixed Hinglish evals.",
    primaryKeyword: "multilingual speech AI data",
    summary:
      "Regional accent ASR transcription, speaker diarization, code-mixed Hinglish evaluation, and localized conversational AI QA across India and global markets.",
    answerFirst:
      "Voice assistants routinely underperform on regional Indian accents and code-mixed speech such as Hinglish or Tanglish. Dense AI pairs native linguists across Uttar Pradesh, Maharashtra, Tamil Nadu, Telangana, West Bengal, and global regions with verbatim transcription and conversational QA workflows.",
    deliverables: [
      "Verbatim ASR transcription with timestamped speaker diarization",
      "Code-mixed Hinglish, Tanglish, and regional colloquial evaluation",
      "Machine Translation Post-Editing (MTPE) and cultural fluency scoring",
      "Intent classification and voice-agent latency/naturalness rubrics",
    ],
    raterProfile:
      "Native bilingual speakers screened for listening accuracy, orthography consistency, and regional dialect fluency.",
    qaProtocol: [
      "Character/Word Error Rate (CER/WER) sampling against gold transcripts",
      "Standardized orthographic conventions for loanwords and code-switching",
      "Native-speaker adjudication on tonal, idiomatic, and polite-register edge cases",
    ],
    relatedServiceSlugs: ["audio-speech", "translation-localization", "data-collection"],
    faqs: [
      {
        question: "Why does code-mixed Hinglish evaluation need human linguists?",
        answer:
          "Automated translation metrics fail when speakers switch seamlessly between Hindi grammar and English technical terms; native raters judge naturalness and intent accurately.",
      },
      {
        question: "How can bilingual speakers join Dense AI voice projects?",
        answer:
          "Apply via Join as a Freelancer, list all spoken and written languages, and complete verification to unlock open audio and translation projects.",
      },
    ],
  },
];
