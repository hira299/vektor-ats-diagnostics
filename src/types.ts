export interface JobRole {
  id: string;
  title: string;
  company: string;
  category: string;
  requirements: string; // The Job description used for comparison
}

export const ROLE_TEMPLATES: JobRole[] = [
  {
    id: "frontend-sr",
    title: "Senior Frontend Engineer",
    company: "SaaSify Platforms",
    category: "Frontend",
    requirements: `As a Senior Frontend Engineer at SaaSify Platforms, you will build responsive, lightning-fast SaaS interfaces. 
Requirements & Skillset:
- Core Technic: React 18+, TypeScript, tailwindcss, modular JSX/TSX.
- Build & Tooling: Vite, ESBuild, npm, high performance bundling.
- Animations & UI: 'motion' or Framer Motion for sleek, purpose-driven micro-interactions.
- UX & State: Clean modular components, atomic state management (Zustand, Redux, or Context), custom hooks.
- Architecture: Desktop-first precision with mobile-first fluidity, WCAG accessibility, fluid responsive units.
- Experience: 5+ years of software development focusing on user-centered SaaS dashboards, charts (recharts/d3), and reusable design systems.`
  },
  {
    id: "backend-staff",
    title: "Staff Backend Engineer (Nodejs & Distributed Systems)",
    company: "NexusAI Logistics",
    category: "Backend",
    requirements: `As a Staff Backend Engineer at NexusAI Logistics, you will scale high-throughput API gateways and orchestrate distributed event-driven systems.
Requirements & Skillset:
- Core Node.js: Advanced backend systems in pure Node.js and TypeScript, using fast and modern frameworks (Express, NestJS).
- Distributed Architecture: Experience with Redis micro-caching, distributed locks, and horizontal scaling.
- Persistence & Queries: Relational/SQL databases (PostgreSQL, Cloud SQL) and high-performance querying, indexing optimization, data normalization.
- Messaging & Streams: Event-driven pipelines, pub-sub systems (Kafka, RabbitMQ, Redis Streams).
- DevOps & Cloud: ESM/CJS bundling alignment, Docker containerization, robust error handling, and lazy-loading client-specific SDK initializers.`
  },
  {
    id: "ai-ds-lead",
    title: "Lead ML/Data Scientist (Generative AI)",
    company: "CognitiveLabs Research",
    category: "AI & Data Science",
    requirements: `As a Lead ML/Data Scientist at CognitiveLabs Research, you will push boundaries in Generative AI, transformer-based neural architectures, and custom deep learning solutions.
Requirements & Skillset:
- Core AI/ML: PyTorch, TensorFlow, Python, Transformer architectures, attention mechanisms.
- LLMs & Generative Tech: Deep understanding of open-source models, instruction tuning, fine-tuning frameworks (LoRA, QLoRA, PEFT), and RLHF alignment.
- Data Science: Scientific data stacks (NumPy, Pandas, SciPy, Scikit-learn), training dataset curation, embedding models, cluster analytics.
- Research Mindset: Reading research literature, creating custom training runs, evaluating loss functions, bias audits, and model compression techniques.`
  },
  {
    id: "ai-eng-sr",
    title: "Senior AI Systems Engineer (LLMOps & RAG)",
    company: "Synthetix AI Systems",
    category: "AI Engineering",
    requirements: `As a Senior AI Systems Engineer at Synthetix AI Systems, you will translate raw AI capabilities into robust enterprise pipelines using advanced semantic orchestrations.
Requirements & Skillset:
- Advanced LLM Tooling: Native integration with modern LLM SDKs (such as '@google/genai' with strict telemetry and named parameter instantiation), LangChain, LlamaIndex.
- RAG Pipelines: Complex Retrieval-Augmented Generation using semantic chunk splitters, dense document retrieval, hybrid dense/sparse search, high-performance re-ranking.
- Vector Infrastructure: Vector databases (Chroma, Pinecone, pgvector) and search indexes.
- Systems & Tracing: Prompt trace logging, evaluating hallucination rates, LLMOps latency optimizations, model serving (vLLM, Ollama), agentic workflows with custom tools.`
  },
  {
    id: "cloud-arch-principal",
    title: "Principal Cloud Solutions Architect",
    company: "Aether Cloud Solutions",
    category: "Cloud Architecture",
    requirements: `As a Principal Cloud Solutions Architect, you will design secure, multi-tenant cloud-native foundations across massive public cloud boundaries.
Requirements & Skillset:
- Cloud Platforms: AWS, GCP, Azure, and private cloud architectures.
- Infrastructure as Code (IaC): Terraform, Terragrunt, CloudFormation, declarative state management.
- Orchestration: Multi-cluster Kubernetes, EKS, GKE, service meshes (Istio/Linkerd), and Cloud Run serverless hosting.
- Networking & IAM: Secure VPC peering, global CDN load balancers, DNS routing, tight IAM compliance, SSO integrations.
- Reliability: 99.999% high availability designs, active-active disaster recovery, and continuous cost optimization models.`
  },
  {
    id: "cyber-soc",
    title: "L2 SOC Security Analyst & Incident Responder",
    company: "Centinel Threat Labs",
    category: "SOC Cybersecurity",
    requirements: `As an L2 SOC Security Analyst & Incident Responder at Centinel Threat Labs, you will guard critical enterprise systems and analyze emerging security incidents.
Requirements & Skillset:
- Detection & SIEM: Security incident monitoring platforms, log analysis, alert triage (Splunk, Microsoft Sentinel, Elastic SIEM).
- Incident Forensics: Packet inspection (Wireshark), log analysis (firewall, web proxy, active directory, endpoints), threat signature hunting.
- Mitigation protocols: Rapid incident containment, system isolating workflows, playbooks for phishing/ransomware.
- Vulnerability Management: CVE threat scanning, endpoint defense (EDR/XDR systems), and regulatory standard frameworks (CIS, SOC2, ISO 27001).`
  }
];

export interface KeywordMatch {
  keyword: string;
  matched: boolean;
  importance: "High" | "Medium" | "Low";
}

export interface SuggestedRewrite {
  original: string;
  suggested: string;
  benefit: string;
}

export interface CategoryScore {
  name: string;
  score: number;
  weight: number;
}

export interface ScanResult {
  matchScore: number;
  categoryScores: CategoryScore[];
  summary: string;
  strengths: string[];
  gaps: string[];
  keywords: KeywordMatch[];
  interviewQuestions: string[];
  actionChecklist: string[];
  suggestedRewrites: SuggestedRewrite[];
  candidateName: string;
  candidateEmail?: string;
  candidatePhone?: string;
  experienceYears?: number;
}
