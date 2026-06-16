import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up express body parsers are generous limits to support PDF base64 payloads
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ limit: "25mb", extended: true }));

// Initialize Google GenAI configuration client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.post("/api/scan", async (req, res) => {
  try {
    const { 
      fileBase64, 
      mimeType, 
      textContent, 
      jobRoleTitle, 
      jobRoleCompany, 
      jobRoleRequirements,
      provider = "gemini",
      groqModel = "llama-3.3-70b-versatile",
      customGroqApiKey = ""
    } = req.body;

    if (!fileBase64 && !textContent) {
      return res.status(400).json({ error: "Missing resume data. Provide text content or a PDF upload." });
    }

    if (provider === "groq") {
      const apiKey = customGroqApiKey.trim() || process.env.GROQ_API_KEY || "";
      if (!apiKey) {
        return res.status(400).json({ 
          error: "To run the scan using Groq AI, please provide a Groq API Key in the Vektor engine selector panel or configure GROQ_API_KEY in the environment secrets." 
        });
      }

      let resumeTextPrompt = textContent || "";

      // If document is a base64 PDF and user selected Groq, extract text with Gemini first
      if (fileBase64 && mimeType) {
        try {
          const docGen = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: fileBase64,
                },
              },
              {
                text: "Extract and return the entire layout text and structured info of this resume. Keep all contact details, names, dates, title descriptions, and technical keywords fully intact. Do NOT summarize; output the full text content nicely in Markdown."
              }
            ]
          });
          resumeTextPrompt = docGen.text || "";
          if (!resumeTextPrompt) {
            throw new Error("Gemini text extraction returned empty content.");
          }
        } catch (extractErr: any) {
          console.error("Gemini text extraction failed for Groq:", extractErr);
          throw new Error(`Failed to extract text from PDF using Gemini before Groq processing: ${extractErr.message}`);
        }
      }

      // Call Groq API with Chat Completions and JSON format
      const promptText = `Analyze the provided resume and measure its alignment with the following job role:

JOB ROLE TITLE: ${jobRoleTitle}
COMPANY: ${jobRoleCompany}
JOB EXPECTATIONS & REQUIREMENTS:
${jobRoleRequirements}

--- RESUME CONTENT ---
${resumeTextPrompt}
--- END RESUME CONTENT ---

INSTRUCTIONS:
You are VEKTOR, a rigorous and forensic AI recruiter and professional resume scanner.
Evaluate the resume with absolute precision, without inflating scores or sugarcoating gaps. You must scan for:
- Core technical skills: Verify matches and identify crucial missing keywords based on the requirements.
- Experience depth: Determine if their past roles, projects, or achievements match the level expected (Staff/Senior/Lead/etc.).
- Gaps and weaknesses: Spot missing methodologies, unquantified results, or skill misalignments.
- Strengths: Find evidence-based metrics, highlights, and matching architectures.
- Contact Details: Extract candidateName (default to 'Unknown' if missing/not found), candidateEmail (if present), candidatePhone (if present), and estimate experienceYears as an integer if discernible.
- Rewrite assistance: Provide 3-4 actual lines/bullet-points from their resume (or general content if PDF text wasn't readable) and suggest high-impact, tailored, professional rewrites that directly reference key technologies or architectural benefits requested in the job requirements. Include the underlying strategic benefit.
- Category ratings: Score Technical Skills, Experience alignment, Communication/Leadership, and Education. Give each appropriate weights (e.g. Technical: 40, Experience: 30, Leadership/Comms: 20, Education: 10). Make sure the overall matchScore aligns rationally with category scores.

Provide a comprehensive, high-integrity assessment in JSON format. The response must be a single valid JSON object matching this schema exactly:
{
  "matchScore": number, // An integer from 0 to 100
  "candidateName": string, // Parse candidate name, default to 'Unknown' if not found
  "candidateEmail": string, // Parse email, empty if not found
  "candidatePhone": string, // Parse phone, empty if not found
  "experienceYears": number, // Estimated integer of years of professional experience
  "summary": string, // Professional bulletproof executive summary of alignment and findings (around 2-3 sentences)
  "categoryScores": [
    { "name": string, "score": number, "weight": number }
  ],
  "strengths": [ "string" ], // 3-4 strengths
  "gaps": [ "string" ], // 3-4 specific misalignments or noticeable gaps
  "keywords": [
    { "keyword": string, "matched": boolean, "importance": "High" | "Medium" | "Low" }
  ],
  "interviewQuestions": [ "string" ], // 3 questions
  "actionChecklist": [ "string" ], // step-by-step checklist
  "suggestedRewrites": [
    { "original": string, "suggested": string, "benefit": string }
  ]
}

Ensure the output is strictly valid JSON only. Do not wrap the JSON in markdown code blocks like \`\`\`json. Output pure JSON.`;

      const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: groqModel,
          messages: [
            {
              role: "user",
              content: promptText
            }
          ],
          response_format: { type: "json_object" },
          temperature: 0.1
        })
      });

      if (!groqResponse.ok) {
        const errText = await groqResponse.text();
        throw new Error(`Groq API returned error status ${groqResponse.status}: ${errText}`);
      }

      const groqData = await groqResponse.json();
      const completionText = groqData.choices?.[0]?.message?.content;
      if (!completionText) {
        throw new Error("Empty response returned from Groq model.");
      }

      const result = JSON.parse(completionText.trim());
      // Handle missing optional parameters safely
      if (!result.candidateName) result.candidateName = "Unknown";
      if (!result.strengths) result.strengths = [];
      if (!result.gaps) result.gaps = [];
      if (!result.keywords) result.keywords = [];
      if (!result.categoryScores) result.categoryScores = [];
      if (!result.suggestedRewrites) result.suggestedRewrites = [];
      if (!result.interviewQuestions) result.interviewQuestions = [];
      if (!result.actionChecklist) result.actionChecklist = [];

      return res.json(result);
    }

    // Default: Gemini API provider
    // Build the parts of the prompt
    const parts: any[] = [];

    // 1. Add the document data if provided directly
    if (fileBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: fileBase64,
        },
      });
    } else if (textContent) {
      parts.push({
        text: `--- RESUME CONTENT ---\n${textContent}\n--- END RESUME CONTENT ---`,
      });
    }

    // 2. Add the job description and analysis instruction
    parts.push({
      text: `Analyze the provided resume and measure its alignment with the following job role:

JOB ROLE TITLE: ${jobRoleTitle}
COMPANY: ${jobRoleCompany}
JOB EXPECTATIONS & REQUIREMENTS:
${jobRoleRequirements}

INSTRUCTIONS:
You are VEKTOR, a rigorous and forensic AI recruiter and professional resume scanner.
Evaluate the resume with absolute precision, without inflating scores or sugarcoating gaps. You must scan for:
- Core technical skills: Verify matches and identify crucial missing keywords based on the requirements.
- Experience depth: Determine if their past roles, projects, or achievements match the level expected (Staff/Senior/Lead/etc.).
- Gaps and weaknesses: Spot missing methodologies, unquantified results, or skill misalignments.
- Strengths: Find evidence-based metrics, highlights, and matching architectures.
- Contact Details: Extract candidateName, candidateEmail (if present), candidatePhone (if present), and estimate experienceYears if discernible.
- Rewrite assistance: Provide 3-4 actual lines/bullet-points from their resume (or general content if PDF text wasn't readable) and suggest high-impact, tailored, professional rewrites that directly reference key technologies or architectural benefits requested in the job requirements. Include the underlying strategic benefit.
- Category ratings: Score Technical Skills, Experience alignment, Communication/Leadership, and Education. Give each an appropriate weights (e.g. Technical: 40, Experience: 30, Leadership/Comms: 20, Education: 10). Make sure the overall matchScore aligns rationally with category scores.

Provide a comprehensive, high-integrity assessment in the requested JSON structure. Keep formatting clean, using direct and professional terminology.`,
    });

    // Execute the Gemini content generator using gemini-3.5-flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: parts,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: {
              type: Type.INTEGER,
              description: "An integer representing the percentage fit from 0 to 100.",
            },
            candidateName: {
              type: Type.STRING,
              description: "The name of the candidate, default to 'Unknown' if not found.",
            },
            candidateEmail: {
              type: Type.STRING,
              description: "The parsed email address, empty if not found.",
            },
            candidatePhone: {
              type: Type.STRING,
              description: "The parsed telephone number/contact, empty if not found.",
            },
            experienceYears: {
              type: Type.INTEGER,
              description: "An estimated integer of years of professional experience.",
            },
            summary: {
              type: Type.STRING,
              description: "A bulletproof, professional executive summary of the alignment and main findings.",
            },
            categoryScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Category name like 'Technical Skills', 'Experience & Seniority', 'Communication & Impact', or 'Education & Certs'." },
                  score: { type: Type.INTEGER, description: "Category score from 0 to 100" },
                  weight: { type: Type.INTEGER, description: "Percentage weight of this category in the overall match calculation" },
                },
                required: ["name", "score", "weight"],
              },
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 high-impact positive highlights where they excel for this role.",
            },
            gaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 specific misalignments or noticeable gaps (e.g. 'Lack of explicit Kubernetes orchestration experience').",
            },
            keywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING, description: "Key skill, language, tool, or methodology relevant to the job." },
                  matched: { type: Type.BOOLEAN, description: "Whether it was clearly found/implied in the resume." },
                  importance: { type: Type.STRING, description: "Importance degree: High, Medium, or Low" },
                },
                required: ["keyword", "matched", "importance"],
              },
              description: "A comprehensive keyword breakdown matrix of relevant technical and soft skills.",
            },
            interviewQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 tailored interview questions targeting gaps or probing deep architectural familiarity.",
            },
            actionChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A step-by-step checklist of concrete items/skills they must add or clarify to maximize their fit.",
            },
            suggestedRewrites: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING, description: "The original weak or general line found in the resume, or a generalized placeholder representing the gap." },
                  suggested: { type: Type.STRING, description: "The optimized, highly professional rewrite incorporating high-impact action verbs and technical keywords." },
                  benefit: { type: Type.STRING, description: "Brief justification focusing on alignment optimization." },
                },
                required: ["original", "suggested", "benefit"],
              },
              description: "Actionable inline text improvements that can raise their interview conversion rate.",
            },
          },
          required: [
            "matchScore",
            "candidateName",
            "summary",
            "categoryScores",
            "strengths",
            "gaps",
            "keywords",
            "interviewQuestions",
            "actionChecklist",
            "suggestedRewrites",
          ],
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty response from AI engine.");
    }

    const result = JSON.parse(textOutput.trim());
    return res.json(result);
  } catch (error: any) {
    console.error("Scan processing error:", error);
    return res.status(500).json({ error: error.message || "Failed to process resume scanner analytics." });
  }
});

// Vite Middleware for development
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
