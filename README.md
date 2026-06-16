# 🛸 Vektor: An Enterprise Dual-Engine Resume Parsing & ATS Alignment Diagnostics System

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black&style=for-the-badge)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white&style=for-the-badge)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind--CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white&style=for-the-badge)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white&style=for-the-badge)](https://expressjs.com/)
[![Google Gemini](https://img.shields.io/badge/API-Gemini%20Core-00F?logo=google-cloud&logoColor=white&style=for-the-badge)](https://ai.google.dev/)

Vektor is an enterprise-grade, high-performance applicant tracking system (ATS) alignment diagnostics platform. Tailored for automated recruiter triage and forensic resume layout parsing, Vektor resolves traditional layout parsing failure points—such as multi-column sidebars, visual coordinate shift, and complex table matrices—by introducing a dual-pipeline diagnostic infrastructure coupled with granular category scoring matrices.

The system is optimized for **high-fidelity schema isolation** using native Google Gemini multimodal document parsing models alongside **sub-second shallow diagnostic queries** using accelerated Groq pathways.

---

## 🔬 Scientific Foundations & Engineering Architecture

Vektor bridges the gap between theoretical Natural Language Processing (NLP) models and practical systems engineering. The system architecture applies principles found in state-of-the-art **Information Retrieval (IR)** and **Document VQA (Visual Question Answering)** research (closely corresponding with topics published in leading IEEE journals like *IEEE Access*):

- **Visual Coordinate Understanding**: Traditional parsing loses structural contexts by flattening layout flows into arbitrary text chunks. Vektor leverages multimodal language pipelines to process document layouts visual-first, preserving the semantic boundaries of asymmetric grids, sidebars, and callouts.
- **Weighted Semantic Alignment vs. Lexical Match**: Rather than simple bag-of-words or regex token frequency counters, Vektor maps raw profile criteria to target skills vectors, computing multi-dimensional compatibility indices.

### Decoupled Full-Stack Architecture

```
+--------------------+        Upload PDF / Input Text       +-------------------------------+
|                    | -----------------------------------> |                               |
|  React Client UI   |                                      |   Vektor Core Express Proxy   |
|                    | <----------------------------------- |                               |
+--------------------+       Return Parsed Diagnostics      +-------------------------------+
                                                                 |                     |
                                                 Forward Payload |                     | Forward Payload
                                                   (with Keys)   v                     v
                                                        +------------------+    +-----------------------+
                                                        | Google Gemini v3 |    |     Groq API Hub      |
                                                        |  (Multimodal AI) |    |  (Llama-3.3-70B Deep) |
                                                        +------------------+    +-----------------------+
```

---

## ⚡ Engineered Technical Capabilities

### 1. Dual-Core Language Model Routing Proxy
- **Native Document Orchestration (Google Gemini v3.5 Flash)**: Leverages multimodal context structures to reconstruct text layout coordinates. It prevents multi-column reading fragmentation and maintains reading order accuracy.
- **Sub-Second Low-Latency Scans (Groq Engine / Llama-3.3-70B)**: Serves swift, low-overhead semantic sanity checks for resume draft variations over standard JSON pipelines using secure upstream developer secrets.

### 2. Analytical Metric Formulation
Grades compatibility indices across four decoupled criteria, preventing candidate scoring inflation:
*   **Technical Stack Maturity** (35% Weight Coefficient)
*   **Domain & Experience Alignment** (30% Weight Coefficient)
*   **Leadership & Functional Velocity** (20% Weight Coefficient)
*   **Educational & Formal Credentials Match** (15% Weight Coefficient)

### 3. Unified Candidate Diagnostics Export Suite
- **Acrobat-Compliant Print CSS Framework**: Utilizes custom CSS printed-media query wrappers to automatically transform a dark, visual UI console into a high-contrast, paper-compatible clean vector resume report card.
- **Markdown Core Documentation (.md)**: Instantly compiles full results into neat, human-readable checklists and matrices, perfect for dropping into engineering notebooks or email portfolios.
- **Structured JSON Serializations**: Exports the complete analyzed schema for rapid ingest into custom-built recruiting databases or personal analytical pipelines.

---

## 💾 Local Environment Blueprint

Ensure Node.js v18.0+ is configured on your development environment.

### 1. Repository Setup & Clone
```bash
git clone https://github.com/hira299/vektor-ats-diagnostics.git
cd vektor-resume-scanner
```

### 2. Node.js Dependency Alignment
Deploy the workspace packages from package.json:
```bash
npm install
```

### 3. Environment Variable Provisioning
Deploy your key configurations by creating a `.env` file at the root:
```bash
cp env.example .env
```
Insert your secure API keys into the `.env` configuration file:
```env
# Google Gemini SDK API Auth Key (Acts as the default model engine)
GEMINI_API_KEY="AIzaSyYourGoogleApiKeyHere..."

# Groq API System Key (Optional)
GROQ_API_KEY="gsk_YourGroqApiKeyHere..."

# Server configuration
APP_URL="http://localhost:3000"
```

### 4. Running the Project Locally
Start the integrated full-stack express/vite server:
```bash
npm run dev
```
Open your browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 📄 Core JSON Diagnostics API Schema

When an analysis is completed, Vektor generates a compliant, structured payload suitable for downstream HR platform integrations:

```json
{
  "candidateName": "Hira",
  "candidateEmail": "candidate@example.com",
  "candidatePhone": "+1 (555) 123-4567",
  "experienceYears": 4.5,
  "matchScore": 87,
  "categoryScores": [
    { "name": "Technical Depth", "score": 90, "weight": 35 },
    { "name": "Experience Alignment", "score": 85, "weight": 30 }
  ],
  "summary": "Candidate displays outstanding command over reactive design paradigms and distributed backend orchestration pathways.",
  "strengths": [
    "Proven engineering history in high-throughput Express.js middleware deployment",
    "Modern React state modularization capabilities"
  ],
  "gaps": [
    "Underweight in production container orchestration frameworks"
  ],
  "keywords": [
    { "keyword": "TypeScript", "matched": true, "importance": "high" },
    { "keyword": "Kubernetes", "matched": false, "importance": "medium" }
  ],
  "suggestedRewrites": [
    {
      "original": "Helped manage web projects.",
      "suggested": "Orchestrated containerized React applications resulting in a 32% increase in deployment reliability.",
      "benefit": "Explicitly emphasizes metric-focused engineering authority."
    }
  ]
}
```

---

## 🎓 Academic Alignment & Scope

This project is curated with rigorous research principles. For professionals interested in how modern NLP paradigms translate from theoretical research papers—like those published in **IEEE Access**, ACM digital directories, or CVPR conferences—to production-ready full-stack softwareystems (such as *Visual Document Parsing Heuristics* and *Feature-Extraction Pipelines*), Vektor offers an end-to-end framework reference.

Developed with a commitment to clean design, high-frequency layout processing, and explicit type boundaries by **[Hira/hira299](https://github.com/hira299)**.
