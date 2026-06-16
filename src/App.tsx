import React, { useState } from "react";
import { 
  Briefcase, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Search, 
  Code, 
  Copy, 
  RefreshCw, 
  Terminal, 
  User, 
  Mail, 
  Phone, 
  Award, 
  ArrowRight, 
  Trash2, 
  Cpu, 
  Sparkles, 
  CheckSquare, 
  ArrowUpRight,
  Plus,
  HelpCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Printer,
  Download
} from "lucide-react";
import { ROLE_TEMPLATES, JobRole, ScanResult, KeywordMatch, SuggestedRewrite } from "./types";
import { SAMPLE_RESUME_TEXT } from "./sample";

export default function App() {
  // Current Selected Role Template
  const [selectedRole, setSelectedRole] = useState<JobRole>(ROLE_TEMPLATES[0]);
  
  // Custom Role inputs (starts with selected template details)
  const [jobTitle, setJobTitle] = useState(ROLE_TEMPLATES[0].title);
  const [jobCompany, setJobCompany] = useState(ROLE_TEMPLATES[0].company);
  const [jobRequirements, setJobRequirements] = useState(ROLE_TEMPLATES[0].requirements);
  
  // Custom job mode state to monitor if custom inputs are in sync with standard templates
  const [isEditingJob, setIsEditingJob] = useState(false);

  // Resume Type selection - PDF upload vs Pasted Text
  const [resumeType, setResumeType] = useState<"pdf" | "text">("pdf");
  
  // PDF state values
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("");
  
  // Text state values
  const [resumeText, setResumeText] = useState<string>("");
  
  // Application Scanning states
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<string>("");
  const [scanStepIndex, setScanStepIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // The ultimate Scan Result
  const [result, setResult] = useState<ScanResult | null>(null);
  const [lastScannedProvider, setLastScannedProvider] = useState<string>("");
  
  // Copy to clipboard helper flash indicators
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedResume, setCopiedResume] = useState(false);

  // Keyword explorer active category filter
  const [keywordFilter, setKeywordFilter] = useState<"all" | "matched" | "missing">("all");

  // AI Diagnostic Model / Provider Settings
  const [provider, setProvider] = useState<"gemini" | "groq">("gemini");
  const [groqModel, setGroqModel] = useState<string>("llama-3.3-70b-versatile");
  const [customGroqApiKey, setCustomGroqApiKey] = useState<string>("");

  // Handle template selection change
  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateId = e.target.value;
    if (templateId === "custom") {
      setIsEditingJob(true);
      setJobTitle("My Custom Role");
      setJobCompany("My Organization");
      setJobRequirements("Enter custom job details and technical requirements here...");
    } else {
      const template = ROLE_TEMPLATES.find(r => r.id === templateId);
      if (template) {
        setSelectedRole(template);
        setJobTitle(template.title);
        setJobCompany(template.company);
        setJobRequirements(template.requirements);
        setIsEditingJob(false);
      }
    }
    setErrorMsg(null);
  };

  // Pre-fill fields with Alexander Rivera's Frontend Engineering demo values
  const handleLoadDemo = () => {
    // Force frontend template selection
    const feTemplate = ROLE_TEMPLATES.find(r => r.id === "frontend-sr") || ROLE_TEMPLATES[0];
    setSelectedRole(feTemplate);
    setJobTitle(feTemplate.title);
    setJobCompany(feTemplate.company);
    setJobRequirements(feTemplate.requirements);
    setIsEditingJob(false);
    
    // Fill text area
    setResumeText(SAMPLE_RESUME_TEXT);
    setResumeType("text");
    
    // Clear pdf states
    setPdfFile(null);
    setFileBase64("");
    setMimeType("");
    
    // Dismiss pre-existing states & errors
    setErrorMsg(null);
  };

  // Convert PDF selection into base64 payload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setErrorMsg("Please upload a PDF file. Direct alignment diagnostics require clean PDF structures or plain text inputs.");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setErrorMsg("PDF exceeds size limit (20MB allowed). Try plain text pasting instead.");
        return;
      }
      
      setPdfFile(file);
      setErrorMsg(null);
      
      const reader = new FileReader();
      reader.onload = () => {
        const base64Content = (reader.result as string).split(",")[1];
        setFileBase64(base64Content);
        setMimeType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle drag and drop for PDFs
  const [isDragging, setIsDragging] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setErrorMsg("Please drop a valid document (PDF) to proceed.");
        return;
      }
      setPdfFile(file);
      setErrorMsg(null);
      
      const reader = new FileReader();
      reader.onload = () => {
        const base64Content = (reader.result as string).split(",")[1];
        setFileBase64(base64Content);
        setMimeType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger Resume Analysis Scan
  const triggerScan = async () => {
    setErrorMsg(null);

    // Validate inputs
    if (resumeType === "pdf" && !fileBase64) {
      setErrorMsg("Please upload your resume in PDF format or paste the text content below.");
      return;
    }
    if (resumeType === "text" && !resumeText.trim()) {
      setErrorMsg("Please paste your resume text content to begin analysis.");
      return;
    }
    if (!jobTitle.trim() || !jobRequirements.trim()) {
      setErrorMsg("The Job Role Title and Requirements cannot be empty.");
      return;
    }

    setIsScanning(true);
    setResult(null);

    // Dynamic animation feedback loop tracker
    const steps = [
      "Establishing link with Vektor Recruiter Core...",
      "Reading resume metadata & file serialization payload...",
      "Executing layout-aware visual text parsing algorithms...",
      "Extracting critical contact structures & employment dates...",
      "Cross-referencing technical skills against Vektor semantic matrix...",
      "Simulating professional technical screening queries...",
      "Synthesizing customized resume alignment suggestions..."
    ];

    let currentStep = 0;
    setScanStepIndex(0);
    setScanProgress(steps[0]);

    const stepInterval = setInterval(() => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        setScanStepIndex(currentStep);
        setScanProgress(steps[currentStep]);
      }
    }, 300);

    try {
      const payload = {
        fileBase64: resumeType === "pdf" ? fileBase64 : "",
        mimeType: resumeType === "pdf" ? mimeType : "",
        textContent: resumeType === "text" ? resumeText : "",
        jobRoleTitle: jobTitle,
        jobRoleCompany: jobCompany,
        jobRoleRequirements: jobRequirements,
        provider,
        groqModel,
        customGroqApiKey,
      };

      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP scanning feedback error status: ${response.status}`);
      }

      const scanResult: ScanResult = await response.json();
      setResult(scanResult);
      setLastScannedProvider(provider === "gemini" ? "GEMINI Core" : `GROQ (${groqModel})`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred while communicating with the AI service. Please verify your GEMINI_API_KEY is configured.");
    } finally {
      clearInterval(stepInterval);
      setIsScanning(false);
    }
  };

  // Export to Markdown format
  const downloadMarkdownReport = () => {
    if (!result) return;
    
    const timestamp = new Date().toISOString().split('T')[0];
    const scoreEmoji = result.matchScore >= 80 ? "🟢" : result.matchScore >= 55 ? "🟡" : "🔴";
    
    let content = `# VEKTOR AI DIAGNOSTIC REPORT\n`;
    content += `**Date**: ${new Date().toLocaleDateString()}\n`;
    content += `**Target Position**: ${jobTitle} at ${jobCompany}\n`;
    content += `**Candidate**: ${result.candidateName || "Unknown"}\n`;
    content += `**Email**: ${result.candidateEmail || "Not Extracted"}\n`;
    content += `**Phone**: ${result.candidatePhone || "Not Extracted"}\n`;
    content += `**Estimated Experience**: ${result.experienceYears !== undefined && result.experienceYears > 0 ? `${result.experienceYears} Years` : "Not discernible"}\n`;
    content += `**Diagnostic Engine**: ${lastScannedProvider || "Vektor Recruiter Heuristics"}\n\n`;
    
    content += `## ${scoreEmoji} OVERALL ALIGNMENT: ${result.matchScore}%\n`;
    content += `### Executive Summary\n${result.summary || "No summary provided."}\n\n`;
    
    content += `## CATEGORY RATINGS\n`;
    if (result.categoryScores && result.categoryScores.length > 0) {
      result.categoryScores.forEach(cat => {
        content += `- **${cat.name}**: ${cat.score}/100 (Weight: ${cat.weight}%)\n`;
      });
    } else {
      content += `No categories graded.\n`;
    }
    content += `\n`;

    content += `## CORE STRENGTHS & ALIGNMENTS\n`;
    if (result.strengths && result.strengths.length > 0) {
      result.strengths.forEach(str => {
        content += `- [✓] ${str}\n`;
      });
    } else {
      content += `None selected.\n`;
    }
    content += `\n`;

    content += `## GAPS & MISALIGNMENTS\n`;
    if (result.gaps && result.gaps.length > 0) {
      result.gaps.forEach(gap => {
        content += `- [✗] ${gap}\n`;
      });
    } else {
      content += `No critical gaps detected.\n`;
    }
    content += `\n`;

    content += `## KEYWORDS MATRICES\n`;
    const matchedKws = result.keywords?.filter(k => k.matched) || [];
    const missingKws = result.keywords?.filter(k => !k.matched) || [];
    
    content += `### Matched Keywords (${matchedKws.length})\n`;
    if (matchedKws.length > 0) {
      matchedKws.forEach(k => {
        content += `- ${k.keyword} [importance: ${k.importance}]\n`;
      });
    } else {
      content += `No key matches.\n`;
    }
    content += `\n`;

    content += `### Missing Keywords (${missingKws.length})\n`;
    if (missingKws.length > 0) {
      missingKws.forEach(k => {
        content += `- ${k.keyword} [importance: ${k.importance}]\n`;
      });
    } else {
      content += `No critical missing key words!\n`;
    }
    content += `\n`;

    content += `## SUGGESTED ACTION CHECKLIST\n`;
    if (result.actionChecklist && result.actionChecklist.length > 0) {
      result.actionChecklist.forEach((item, index) => {
        content += `${index + 1}. ${item}\n`;
      });
    } else {
      content += `None detected.\n`;
    }
    content += `\n`;

    content += `## SUGGESTED COGNITIVE REWRITES\n`;
    if (result.suggestedRewrites && result.suggestedRewrites.length > 0) {
      result.suggestedRewrites.forEach((rw, index) => {
        content += `### Suggestion #${index + 1}\n`;
        content += `* **Original**: "${rw.original}"\n`;
        content += `* **Suggested**: "${rw.suggested}"\n`;
        content += `* **Strategic Benefit**: *${rw.benefit}*\n\n`;
      });
    } else {
      content += `No suggestions required.\n`;
    }
    
    content += `\n---\n*Report generated offline by VEKTOR AI Resume Scan Diagnostic.*`;

    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const cleanFileName = `${jobTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_vektor_report_${timestamp}.md`;
    link.setAttribute("download", cleanFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to JSON format
  const downloadJsonReport = () => {
    if (!result) return;
    const timestamp = new Date().toISOString().split('T')[0];
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    const cleanFileName = `${jobTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_vektor_report_${timestamp}.json`;
    link.setAttribute("download", cleanFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger browser Print modal
  const triggerPrint = () => {
    window.print();
  };

  // Copy Suggested Rewrite line helper
  const handleCopyRewrite = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  // Clean active states for files or texts
  const clearFile = () => {
    setPdfFile(null);
    setFileBase64("");
    setMimeType("");
    setErrorMsg(null);
  };

  // Helper colors based on scoring metrics
  const getScoreColor = (score: number) => {
    if (score >= 80) return { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30", stroke: "stroke-emerald-400" };
    if (score >= 55) return { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30", stroke: "stroke-amber-400" };
    return { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/30", stroke: "stroke-rose-400" };
  };

  const getVerdict = (score: number) => {
    if (score >= 80) return { title: "🎯 HIGH ALIGNMENT", desc: "Minimal gaps detected. Excellent candidate fit." };
    if (score >= 55) return { title: "⚡ STRATEGIC REWRITE NEEDED", desc: "Viable fit but key architectural skills need clearer highlighting." };
    return { title: "⚠️ SUBSTANTIAL GAP EXPOSURE", desc: "Significant misalignments in tooling or seniority levels detected." };
  };

  return (
    <div id="vektor-app-root" className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-cyan-500 selection:text-neutral-950">
      
      {/* Visual cybernetic mesh background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Top Professional Tech Banner */}
      <header id="app-header" className="relative border-b border-neutral-800 bg-neutral-900/60 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-600 shadow-[0_0_15px_rgba(6,182,212,0.35)]">
              <span className="font-mono text-xl font-black text-white tracking-widest">V</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight font-mono text-white">
                  VEKTOR <span className="text-cyan-400">AI RESUME SCANNER</span>
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300">
                  V3.5 FLASH
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-sans">
                Precision alignment verification and strategic ATS diagnostics powered by server-side Gemini
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 self-end md:self-auto">
            <button 
              id="try-demo-btn"
              onClick={handleLoadDemo}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 transition flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Load Alexander's Resume (Demo)</span>
            </button>
            
            <div className="hidden lg:flex items-center gap-2 text-[11px] text-neutral-500 font-mono bg-neutral-950 px-3 py-1.5 rounded-md border border-neutral-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>VEKTOR CLOUD API INTEGRATED</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Controls Panel (5 Columns) */}
          <section id="panel-controls" className="lg:col-span-5 flex flex-col gap-6">
            
            {/* STAGE 1: Job Target Specifier */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500" />
              
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <div className="w-5 h-5 rounded-md bg-neutral-800 text-cyan-400 flex items-center justify-center font-mono text-xs">1</div>
                  <h2 className="text-sm font-bold tracking-wide font-mono uppercase">Target Profile Configuration</h2>
                </div>
                {!isEditingJob ? (
                  <button 
                    onClick={() => setIsEditingJob(true)}
                    className="text-xs font-mono text-cyan-400 hover:underline"
                  >
                    Custom Edit
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      setIsEditingJob(false);
                      setJobTitle(selectedRole.title);
                      setJobCompany(selectedRole.company);
                      setJobRequirements(selectedRole.requirements);
                    }}
                    className="text-xs font-mono text-neutral-400 hover:underline"
                  >
                    Reset Template
                  </button>
                )}
              </div>

              {/* Template Dropdown Selector */}
              <div className="mb-4">
                <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-400 mb-1.5">
                  Select Role Template
                </label>
                <div className="relative">
                  <select 
                    id="role-template-select"
                    className="w-full text-xs bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-neutral-200 outline-none focus:border-cyan-500 transition cursor-pointer appearance-none"
                    value={isEditingJob && !ROLE_TEMPLATES.some(r => r.title === jobTitle) ? "custom" : selectedRole.id}
                    onChange={handleTemplateChange}
                  >
                    {ROLE_TEMPLATES.map((role) => (
                      <option key={role.id} value={role.id}>
                        [{role.category}] {role.title} — {role.company}
                      </option>
                    ))}
                    <option value="custom">⚙️ [Custom] Provide Custom Job Details</option>
                  </select>
                  <div className="absolute right-3 top-2.5 pointer-events-none text-neutral-500 text-[10px] font-mono">
                    ▼
                  </div>
                </div>
                <p className="text-[10px] text-neutral-500 mt-1">
                  Choosing templates automatically populates the specialized technical ATS matrix.
                </p>
              </div>

              {/* Dynamic Inputs when Custom Editing */}
              <div className="space-y-3 pt-2 border-t border-neutral-800/60">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1 uppercase">Job Role Title</label>
                    <input 
                      type="text"
                      className="w-full text-xs bg-neutral-950 border border-neutral-800 rounded px-2.5 py-2 text-white outline-none focus:border-cyan-500/60 transition"
                      value={jobTitle}
                      onChange={(e) => {
                        setJobTitle(e.target.value);
                        setIsEditingJob(true);
                      }}
                      placeholder="e.g. Senior Frontend Engineer"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 mb-1 uppercase">Company Name</label>
                    <input 
                      type="text"
                      className="w-full text-xs bg-neutral-950 border border-neutral-800 rounded px-2.5 py-2 text-white outline-none focus:border-cyan-500/60 transition"
                      value={jobCompany}
                      onChange={(e) => {
                        setJobCompany(e.target.value);
                        setIsEditingJob(true);
                      }}
                      placeholder="e.g. SaaSify Platforms"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 mb-1 uppercase">Expectations & Core Requirements</label>
                  <textarea 
                    className="w-full text-xs bg-neutral-950 border border-neutral-800 rounded px-2.5 py-2 text-neutral-300 outline-none focus:border-cyan-500/60 transition h-28 font-mono leading-relaxed resize-none"
                    value={jobRequirements}
                    onChange={(e) => {
                      setJobRequirements(e.target.value);
                      setIsEditingJob(true);
                    }}
                    placeholder="Provide specific stack requirements, years of experience, and methodology criteria..."
                  />
                  <div className="text-right text-[9px] text-neutral-500 font-mono">
                    Character Count: {jobRequirements.length}
                  </div>
                </div>
              </div>
            </div>

            {/* STAGE 2: Resume Input Mechanism */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500" />

              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <div className="w-5 h-5 rounded-md bg-neutral-800 text-blue-400 flex items-center justify-center font-mono text-xs">2</div>
                  <h2 className="text-sm font-bold tracking-wide font-mono uppercase">Provide Resume Artifact</h2>
                </div>
                
                {/* PDF vs Text Switcher Tabs */}
                <div className="flex bg-neutral-950 p-0.5 rounded border border-neutral-800">
                  <button 
                    onClick={() => {
                      setResumeType("pdf");
                      setErrorMsg(null);
                    }}
                    className={`px-2.5 py-1 text-[10px] font-mono rounded transition-all ${resumeType === "pdf" ? "bg-blue-600 text-white font-bold" : "text-neutral-400 hover:text-white"}`}
                  >
                    PDF FILE
                  </button>
                  <button 
                    onClick={() => {
                      setResumeType("text");
                      setErrorMsg(null);
                    }}
                    className={`px-2.5 py-1 text-[10px] font-mono rounded transition-all ${resumeType === "text" ? "bg-blue-600 text-white font-bold" : "text-neutral-400 hover:text-white"}`}
                  >
                    PLAIN TEXT
                  </button>
                </div>
              </div>

              {resumeType === "pdf" ? (
                /* PDF FILE UPLOAD DROPZONE */
                <div className="space-y-4">
                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-6 py-8 text-center transition cursor-pointer flex flex-col items-center justify-center min-h-[160px] ${
                      isDragging 
                        ? "border-cyan-400 bg-cyan-950/10" 
                        : pdfFile 
                          ? "border-emerald-500/30 bg-emerald-950/5 hover:border-emerald-500/50" 
                          : "border-neutral-800 bg-neutral-950 hover:border-neutral-700"
                    }`}
                  >
                    <input 
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="upload-file-picker"
                    />
                    
                    {pdfFile ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 shadow-md">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="max-w-[280px]">
                          <p className="text-xs font-semibold text-white truncate text-center">{pdfFile.name}</p>
                          <p className="text-[10px] text-neutral-400 font-mono mt-0.5">{(pdfFile.size / 1024).toFixed(1)} KB | application/pdf</p>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <label 
                            htmlFor="upload-file-picker"
                            className="text-[10px] font-mono px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded border border-neutral-700 cursor-pointer"
                          >
                            Replace File
                          </label>
                          <button 
                            onClick={clearFile}
                            className="text-[10px] font-mono px-3 py-1 bg-rose-950/30 hover:bg-rose-950/80 text-rose-300 rounded border border-rose-900/40"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label htmlFor="upload-file-picker" className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                        <FileText className="w-10 h-10 text-neutral-500 mb-2 group-hover:text-cyan-400" />
                        <p className="text-xs text-neutral-300 font-semibold mb-1">
                          Drag and drop your PDF resume here
                        </p>
                        <p className="text-[10px] text-neutral-500 font-mono">
                          or click to browse local files (Max 20MB)
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1.5 text-[9px] font-mono px-2 py-1 rounded bg-neutral-900 text-cyan-400 border border-neutral-800/80">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>Layout-aware direct document parsing</span>
                        </div>
                      </label>
                    )}
                  </div>
                  
                  <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-[11px] leading-relaxed text-neutral-400">
                    💡 <span className="text-neutral-200">System Capability:</span> Uploading a native layout PDF is recommended. Gemini parses formatting columns, font priorities, and styling boundaries to simulate strict professional ATS scanners.
                  </div>
                </div>
              ) : (
                /* PASTE TEXT COMPONENT */
                <div className="space-y-3">
                  <div className="relative">
                    <textarea 
                      id="resume-text-area"
                      className="w-full text-xs bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-3 text-neutral-200 outline-none focus:border-cyan-500 transition h-40 font-mono leading-relaxed resize-none"
                      placeholder="Paste your plain text resume or clean markdown CV logs here..."
                      value={resumeText}
                      onChange={(e) => {
                        setResumeText(e.target.value);
                        setErrorMsg(null);
                      }}
                    />
                    {resumeText && (
                      <button 
                        onClick={() => setResumeText("")}
                        className="absolute right-3.5 bottom-3 text-[10px] font-mono tracking-wide text-neutral-500 hover:text-rose-400"
                      >
                        [Clear All]
                      </button>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500">
                    <span>Formatting tags will auto-strip.</span>
                    <span>Length: {resumeText.length} characters</span>
                  </div>
                </div>
              )}

              {/* ACTION TRIGGER BUTTON */}
              <div className="mt-6 pt-4 border-t border-neutral-800/60">
                {errorMsg && (
                  <div className="mb-4 p-3 rounded-lg bg-rose-950/20 border border-rose-900/30 flex items-start gap-2 text-xs text-rose-300 leading-relaxed font-sans">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span className="flex-1">{errorMsg}</span>
                  </div>
                )}

                <button 
                  id="scan-trigger-btn"
                  onClick={triggerScan}
                  disabled={isScanning}
                  className={`w-full py-3.5 px-4 rounded-lg font-mono font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                    isScanning 
                      ? "bg-neutral-800 text-neutral-500 cursor-not-allowed border-neutral-700" 
                      : "bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white hover:opacity-95 shadow-[0_0_20px_rgba(6,182,212,0.15)] active:scale-[0.98]"
                  }`}
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                      <span>PERFORMING FORENSIC ALIGNMENT SCAN...</span>
                    </>
                  ) : (
                    <>
                      <Cpu className="w-4 h-4 text-cyan-300" />
                      <span>ANALYZE RESUME FOR TARGET ROLE</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Diagnostic Engine Settings */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-violet-600" />
              
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <div className="w-5 h-5 rounded-md bg-neutral-800 text-violet-400 flex items-center justify-center font-mono text-xs">3</div>
                  <h2 className="text-sm font-bold tracking-wide font-mono uppercase">AI Diagnostic Engine</h2>
                </div>
              </div>

              {/* Provider Config Tabs */}
              <div className="mb-3">
                <div className="grid grid-cols-2 gap-2 p-0.5 bg-neutral-950 rounded border border-neutral-800">
                  <button 
                    onClick={() => setProvider("gemini")}
                    className={`py-2 text-[11px] font-mono font-semibold rounded cursor-pointer transition flex items-center justify-center gap-1.5 ${provider === "gemini" ? "bg-cyan-600/90 text-white font-bold" : "text-neutral-400 hover:text-white"}`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gemini Core</span>
                  </button>
                  <button 
                    onClick={() => setProvider("groq")}
                    className={`py-2 text-[11px] font-mono font-semibold rounded cursor-pointer transition flex items-center justify-center gap-1.5 ${provider === "groq" ? "bg-violet-600/90 text-white font-bold" : "text-neutral-400 hover:text-white"}`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Groq Models</span>
                  </button>
                </div>
              </div>

              {/* Conditional Description only - NO model inputs or API key fields to prevent clutter */}
              {provider === "gemini" ? (
                <div className="space-y-2">
                  <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed font-sans">
                    ✨ <strong className="text-cyan-400">Google Gemini v3.5 Flash:</strong> Native document orchestration. Perfectly interprets visual columns, layout formats, and styling boundaries.
                  </div>
                </div>
              ) : (
                <div className="space-y-2 animate-fade-in">
                  <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed font-sans">
                    ⚡ <strong className="text-violet-400">Groq Llama-3.3-70b:</strong> Ultra-fast deep semantic scan. Processes parsed CV text to grade technical depth at hyper-speed using workspace secret keys.
                  </div>
                </div>
              )}
            </div>

          </section>

          {/* RIGHT COLUMN: Diagnostic Terminal / Results View (7 Columns) */}
          <section id="panel-diagnostics" className="lg:col-span-7">
            
            {/* INITIAL BLANK / IDLE WORKSPACE */}
            {!isScanning && !result && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-8 py-16 text-center shadow-lg min-h-[500px] flex flex-col justify-center items-center">
                <div className="w-16 h-16 rounded-full bg-neutral-950 flex items-center justify-center border border-neutral-800 mb-6 relative">
                  <div className="absolute inset-0 rounded-full border border-dashed border-cyan-500/20 animate-spin" />
                  <Cpu className="w-7 h-7 text-neutral-500" />
                </div>
                
                <h3 className="text-lg font-bold font-mono tracking-wide text-white mb-2">
                  Vektor Diagnostic Output Idle
                </h3>
                <p className="text-xs text-neutral-400 max-w-sm leading-relaxed mb-6 font-sans">
                  Select a resume layout profile, choose your alignment template option, and click the analysis scan to generate live structured recruiter metrics.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md w-full text-left">
                  <div className="bg-neutral-950 p-3.5 rounded-lg border border-neutral-800/80">
                    <h4 className="text-[11px] font-bold font-mono text-cyan-400 mb-1 uppercase">✓ Core Skill Matrix</h4>
                    <p className="text-[10px] text-neutral-500 leading-normal">
                      Maps detected candidate skills directly against high-priority expectations, tagging critical omissions.
                    </p>
                  </div>
                  <div className="bg-neutral-950 p-3.5 rounded-lg border border-neutral-800/80">
                    <h4 className="text-[11px] font-bold font-mono text-blue-400 mb-1 uppercase">✦ AI Suggested Rewrites</h4>
                    <p className="text-[10px] text-neutral-500 leading-normal">
                      Extracts exact weak phrases from documents and provides optimized technical alternatives.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SCANNING ACTIVE SKELETON / LOADING STATUS */}
            {isScanning && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 shadow-lg min-h-[500px] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
                      <span className="font-mono text-xs font-bold tracking-wider text-white uppercase">ANALYST ENGINE PULSING</span>
                    </div>
                    <span className="font-mono text-xs text-cyan-400 bg-cyan-950/40 px-3 py-1 rounded border border-cyan-800/20">
                      STEP {scanStepIndex + 1} OF 7
                    </span>
                  </div>

                  {/* Bullet progress steps */}
                  <div className="space-y-4 mb-8">
                    {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                      const isComplete = idx < scanStepIndex;
                      const isActive = idx === scanStepIndex;
                      
                      return (
                        <div key={idx} className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${isComplete ? "bg-cyan-500" : isActive ? "bg-blue-400 animate-ping" : "bg-neutral-800"}`} />
                          <span className={`text-xs font-mono tracking-wide ${isComplete ? "text-neutral-400 line-through" : isActive ? "text-white font-bold" : "text-neutral-600"}`}>
                            {idx === 0 && "Establshing API pipeline context"}
                            {idx === 1 && "Ingesting target job criteria specs"}
                            {idx === 2 && "Performing raw lexical normalization"}
                            {idx === 3 && "Filtering irrelevant noise structures"}
                            {idx === 4 && "Cross-comparing technical keywords matrix"}
                            {idx === 5 && "Auditing experience levels & gap points"}
                            {idx === 6 && "Drafting dynamic resume alignment strategy"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cyber terminal simulator progress message log */}
                <div className="bg-neutral-950 p-4 rounded-lg border border-neutral-800 font-mono">
                  <div className="flex items-center gap-2 text-cyan-400 text-xs mb-1">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>vektor_diagnostic_log :: stdout</span>
                  </div>
                  <p className="text-[11px] text-neutral-300 animate-pulse font-mono tracking-wide">
                    &gt; {scanProgress}
                  </p>
                  <div className="h-1 w-full bg-neutral-900 rounded-full overflow-hidden mt-3">
                    <div 
                      className="bg-gradient-to-r from-cyan-400 to-indigo-500 h-full transition-all duration-500"
                      style={{ width: `${((scanStepIndex + 1) / 7) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* RESULTS DIAGNOSTIC CONSOLE */}
            {result && !isScanning && (
              <div className="flex flex-col gap-6 animate-fade-in print-container">
                
                {/* EXPORTS / UTILITIES ACTION BAR */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-neutral-900 border border-neutral-800 p-4 rounded-xl shadow-lg no-print">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-300">
                      Vektor Diagnostics Export Suite
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={triggerPrint}
                      className="flex-1 sm:flex-none py-1.5 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-mono rounded cursor-pointer transition flex items-center justify-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Print / PDF Document</span>
                    </button>
                    <button
                      onClick={downloadMarkdownReport}
                      className="flex-1 sm:flex-none py-1.5 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-mono rounded cursor-pointer transition flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Download Markdown (.md)</span>
                    </button>
                    <button
                      onClick={downloadJsonReport}
                      className="flex-1 sm:flex-none py-1.5 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-mono rounded cursor-pointer transition flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-violet-400" />
                      <span>Export JSON Payload</span>
                    </button>
                  </div>
                </div>

                {/* MATCH CARD: Score and Profile Verdict */}
                <div className={`bg-neutral-900 border ${getScoreColor(result.matchScore).border} rounded-xl p-5 md:p-6 shadow-xl relative overflow-hidden`}>
                  
                  {/* Glowing core indicator */}
                  <div className={`absolute top-0 right-0 w-32 h-32 rounded-full filter blur-3xl opacity-15 pointer-events-none -mr-10 -mt-10 ${result.matchScore >= 80 ? "bg-emerald-500" : result.matchScore >= 55 ? "bg-amber-500" : "bg-rose-500"}`} />

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    
                    {/* Ring score meter */}
                    <div className="md:col-span-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-neutral-800/80 pb-6 md:pb-0 md:pr-6">
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        {/* Circle path SVG */}
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="42" 
                            className="stroke-neutral-800 fill-none"
                            strokeWidth="8"
                          />
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="42" 
                            className={`${getScoreColor(result.matchScore).stroke} fill-none`} 
                            strokeWidth="8"
                            strokeDasharray="263.89"
                            strokeDashoffset={263.89 - (263.89 * result.matchScore) / 100}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center">
                          <span className="text-3xl font-black font-mono tracking-tighter text-white">
                            {result.matchScore}%
                          </span>
                          <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400">
                            Fit Index
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Verdict Descriptor */}
                    <div className="md:col-span-8 space-y-3">
                      <div>
                        <span className={`text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full border ${getScoreColor(result.matchScore).border} ${getScoreColor(result.matchScore).bg} ${getScoreColor(result.matchScore).text}`}>
                          {getVerdict(result.matchScore).title}
                        </span>
                        
                        <h3 className="text-lg font-bold font-sans text-white mt-2">
                          {getVerdict(result.matchScore).desc}
                        </h3>
                      </div>

                      {/* Professional Candidate Metrics Bar */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2 text-xs">
                        <div className="bg-neutral-950/70 p-2 rounded border border-neutral-800">
                          <span className="block text-[9px] font-mono text-neutral-500 uppercase">Analytic Target</span>
                          <span className="font-semibold text-white font-sans truncate block">{jobTitle}</span>
                        </div>
                        <div className="bg-neutral-950/70 p-2 rounded border border-neutral-800">
                          <span className="block text-[9px] font-mono text-neutral-500 uppercase">Est. Experience</span>
                          <span className="font-semibold text-white font-sans block">
                            {result.experienceYears !== undefined && result.experienceYears > 0 
                              ? `${result.experienceYears} Years` 
                              : "Not discernible"}
                          </span>
                        </div>
                        <div className="bg-neutral-950/70 p-2 rounded border border-neutral-800 col-span-2 md:col-span-1">
                          <span className="block text-[9px] font-mono text-neutral-500 uppercase">Engine Model</span>
                          <span className="font-semibold text-cyan-400 font-mono block truncate">{lastScannedProvider || "VERIFIED API"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CANDIDATE SNAPSHOT */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white mb-4 flex items-center gap-2">
                    <User className="w-4 h-4 text-cyan-400" />
                    Parsed Metadata Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-neutral-950 p-3 rounded border border-neutral-800 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-cyan-950/40 text-cyan-400 border border-cyan-900/40 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[9px] font-mono text-neutral-500 uppercase">Candidate Name</span>
                        <p className="text-xs font-semibold text-white truncate">{result.candidateName || "Not Extracted"}</p>
                      </div>
                    </div>

                    <div className="bg-neutral-950 p-3 rounded border border-neutral-800 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-950/40 text-blue-400 border border-blue-900/40 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[9px] font-mono text-neutral-500 uppercase">Email Address</span>
                        <p className="text-xs font-semibold text-white truncate">
                          {result.candidateEmail ? (
                            <a href={`mailto:${result.candidateEmail}`} className="hover:underline text-cyan-300">
                              {result.candidateEmail}
                            </a>
                          ) : (
                            <span className="text-neutral-500 italic">None found</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="bg-neutral-950 p-3 rounded border border-neutral-800 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-950/40 text-violet-400 border border-violet-900/40 flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[9px] font-mono text-neutral-500 uppercase">Phone Contact</span>
                        <p className="text-xs font-semibold text-white truncate">{result.candidatePhone || <span className="text-neutral-500 italic">None found</span>}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* EXECUTIVE SUMMARY */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg font-sans">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    Executive Recruiter Summary
                  </h4>
                  <p className="text-xs leading-relaxed text-neutral-300">
                    {result.summary}
                  </p>
                </div>

                {/* CATEGORY SCORES & BREAKDOWN METRIC */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4 text-cyan-400" />
                    Category Diagnostic Scores
                  </h4>
                  <div className="space-y-4">
                    {result.categoryScores.map((cat, idx) => {
                      const color = getScoreColor(cat.score);
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-neutral-200">{cat.name}</span>
                            <div className="flex items-center gap-2">
                              <span className={`font-bold font-mono ${color.text}`}>{cat.score}%</span>
                              <span id={`cat-weight-${idx}`} className="text-[10px] text-neutral-500 font-mono">
                                (Weight {cat.weight}%)
                              </span>
                            </div>
                          </div>
                          <div className="h-2 w-full bg-neutral-950 rounded-full overflow-hidden border border-neutral-800/60">
                            <div 
                              className={`h-full rounded-full transition-all duration-1000 ${
                                cat.score >= 80 
                                  ? "bg-emerald-500" 
                                  : cat.score >= 55 
                                    ? "bg-amber-500" 
                                    : "bg-rose-500"
                              }`}
                              style={{ width: `${cat.score}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* DETAILED STRENGTHS VS GAPS (Double Grid) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Strengths Card */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                    <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 mb-3 text-emerald-400 font-semibold text-xs font-mono uppercase">
                      <CheckCircle className="w-4 h-4" />
                      <span>Identified Strengths & Highlights</span>
                    </div>
                    {result.strengths && result.strengths.length > 0 ? (
                      <ul className="space-y-3 font-sans">
                        {result.strengths.map((str, idx) => (
                          <li key={idx} className="text-xs text-neutral-300 flex items-start gap-2.5 leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-neutral-500 italic">No concrete evidence-based strengths parsed.</p>
                    )}
                  </div>

                  {/* Gaps Card */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                    <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 mb-3 text-rose-400 font-semibold text-xs font-mono uppercase">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Requirements Gaps & Warnings</span>
                    </div>
                    {result.gaps && result.gaps.length > 0 ? (
                      <ul className="space-y-3 font-sans">
                        {result.gaps.map((gp, idx) => (
                          <li key={idx} className="text-xs text-neutral-300 flex items-start gap-2.5 leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 mt-1.5" />
                            <span>{gp}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-emerald-400 font-semibold italic">Perfect alignment! No strategic gaps noted.</p>
                    )}
                  </div>

                </div>

                {/* KEYWORD TAXONOMY EXPLORER */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4 mb-4">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white flex items-center gap-2">
                        <Code className="w-4 h-4 text-cyan-400" />
                        Skills Keyword Alignment Matrix
                      </h4>
                      <p className="text-[10px] text-neutral-400">
                        Scanned technical criteria found versus critical missing expectations.
                      </p>
                    </div>

                    {/* Filter Segment */}
                    <div className="flex bg-neutral-950 p-0.5 rounded border border-neutral-800 text-[10px] font-mono self-start sm:self-auto">
                      <button 
                        onClick={() => setKeywordFilter("all")}
                        className={`px-2 py-1 rounded transition-all ${keywordFilter === "all" ? "bg-cyan-950 text-cyan-300 font-bold" : "text-neutral-400 hover:text-white"}`}
                      >
                        All ({result.keywords.length})
                      </button>
                      <button 
                        onClick={() => setKeywordFilter("matched")}
                        className={`px-2 py-1 rounded transition-all ${keywordFilter === "matched" ? "bg-emerald-950 text-emerald-300 font-bold" : "text-neutral-400 hover:text-white"}`}
                      >
                        Matched ({result.keywords.filter(k => k.matched).length})
                      </button>
                      <button 
                        onClick={() => setKeywordFilter("missing")}
                        className={`px-2 py-1 rounded transition-all ${keywordFilter === "missing" ? "bg-rose-950 text-rose-300 font-bold" : "text-neutral-400 hover:text-white"}`}
                      >
                        Missing ({result.keywords.filter(k => !k.matched).length})
                      </button>
                    </div>
                  </div>

                  {/* Dynamic tags cloud */}
                  <div className="flex flex-wrap gap-2">
                    {result.keywords
                      .filter(k => {
                        if (keywordFilter === "matched") return k.matched;
                        if (keywordFilter === "missing") return !k.matched;
                        return true;
                      })
                      .map((kw, idx) => {
                        const styleClass = kw.matched
                          ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
                          : "bg-rose-950/20 border-rose-950/40 text-rose-300/80 decoration-rose-500/40";
                        return (
                          <div 
                            key={idx} 
                            id={`keyword-tag-${idx}`}
                            className={`px-2.5 py-1 text-xs font-mono rounded border flex items-center gap-1.5 ${styleClass}`}
                          >
                            <span>{kw.matched ? "✔" : "✘"}</span>
                            <span className={kw.matched ? "" : "line-through"}>{kw.keyword}</span>
                            <span className="text-[9px] opacity-60 px-1 rounded bg-neutral-900">
                              {kw.importance}
                            </span>
                          </div>
                        );
                      })}
                    {result.keywords.filter(k => {
                      if (keywordFilter === "matched") return k.matched;
                      if (keywordFilter === "missing") return !k.matched;
                      return true;
                    }).length === 0 && (
                      <p className="text-xs text-neutral-500 italic py-2">No matching tags with selected category criteria filter.</p>
                    )}
                  </div>
                </div>

                {/* HIGH IMPACT RESUME REWRITE ASSIST */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                  <div className="space-y-1 mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white">
                        Vektor Copy-Paste Rewrite Assist
                      </h4>
                    </div>
                    <p className="text-[10px] text-neutral-400">
                      Optimize these specific highlights natively in your CV source files to bypass modern Recruiter parsers.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {result.suggestedRewrites && result.suggestedRewrites.length > 0 ? (
                      result.suggestedRewrites.map((rw, idx) => (
                        <div key={idx} className="bg-neutral-950 rounded-lg border border-neutral-800 overflow-hidden">
                          {/* Top Segment: Weak version */}
                          <div className="p-3 bg-neutral-900/30 border-b border-neutral-800/80">
                            <span className="text-[9px] font-mono tracking-wider uppercase text-rose-400 font-bold block mb-1">
                              [⚠️ ORIGINAL WEAK PHRASED VALUE]
                            </span>
                            <p className="text-xs text-neutral-400 italic">
                              "{rw.original}"
                            </p>
                          </div>

                          {/* Dynamic Optimized version */}
                          <div className="p-3 bg-neutral-950">
                            <span className="text-[9px] font-mono tracking-wider uppercase text-emerald-400 font-bold block mb-1">
                              [✔ OPTIMIZED VEKTOR RECOMMENDED]
                            </span>
                            <p className="text-xs font-semibold text-neutral-100 font-mono select-all bg-neutral-900/50 p-2 rounded border border-neutral-800 mb-2 relative group leading-relaxed">
                              {rw.suggested}
                            </p>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-2 pt-2 border-t border-neutral-800/40 text-[10px]">
                              <p className="text-[10px] text-neutral-400">
                                <strong className="text-cyan-400">Strategy Benefit:</strong> {rw.benefit}
                              </p>

                              <button 
                                onClick={() => handleCopyRewrite(rw.suggested, idx)}
                                className="px-2.5 py-1 text-[10px] bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded transition flex items-center gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer"
                              >
                                {copiedIndex === idx ? (
                                  <>
                                    <span className="text-xs text-emerald-400">✔</span>
                                    <span className="text-emerald-300 font-semibold font-mono">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 text-cyan-400" />
                                    <span>Copy rewrite</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-neutral-500 italic p-3 text-center">No inline rewrites found.</p>
                    )}
                  </div>
                </div>

                {/* THE CHALLENGE: Guided Interview Strategy Prompts */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white mb-3 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    Targeted Interview Training Prompts
                  </h4>
                  <p className="text-[11px] text-neutral-400 mb-4 leading-relaxed font-sans">
                    Recruiters will evaluate security vulnerabilities and skill gaps with the following probes. Prepare bulletproof answers for these:
                  </p>

                  <div className="space-y-3">
                    {result.interviewQuestions && result.interviewQuestions.length > 0 ? (
                      result.interviewQuestions.map((q, idx) => (
                        <div key={idx} className="flex gap-2.5 bg-neutral-950 p-3 rounded border border-neutral-800/80">
                          <span className="font-mono text-cyan-400 text-xs font-semibold">Q{idx + 1}.</span>
                          <p className="text-xs text-neutral-200 font-sans leading-relaxed">
                            {q}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-neutral-500 italic text-center py-2 h-12">No targeted questions parsed.</p>
                    )}
                  </div>
                </div>

                {/* CANDIDATE CHECKLIST FOR ATS BYPASS */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-white mb-3 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-cyan-400" />
                    High-Priority Profile Action Checklist
                  </h4>
                  <p className="text-[10px] text-neutral-400 mb-4">
                    Fulfill this checklist in order of priority to maximize ATS score.
                  </p>
                  <div className="space-y-2.5">
                    {result.actionChecklist && result.actionChecklist.length > 0 ? (
                      result.actionChecklist.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 bg-neutral-950/40 px-3 py-2 rounded-md border border-neutral-800/50">
                          <input 
                            type="checkbox" 
                            id={`action-item-check-${idx}`}
                            className="w-4 h-4 accent-cyan-400 rounded border-neutral-800 bg-neutral-950 pointer-events-auto shrink-0 mt-0.5" 
                          />
                          <label htmlFor={`action-item-check-${idx}`} className="text-xs text-neutral-300 font-sans leading-relaxed cursor-pointer select-none">
                            {item}
                          </label>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-neutral-500 italic text-center">No action required!</p>
                    )}
                  </div>
                </div>

                {/* Interactive reset analyzer button at the bottom */}
                <div className="text-center py-4">
                  <button 
                    onClick={() => {
                      setResult(null);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-mono tracking-wide mt-2"
                  >
                    ← Perform Another Resume Scan Analysis
                  </button>
                </div>

              </div>
            )}

          </section>

        </div>
      </main>

      <footer className="border-t border-neutral-800 bg-neutral-900/40 py-6 text-center text-xs mt-12 text-neutral-500 font-mono">
        <p>VEKTOR AI RESUME SCANNER &copy; 2026. All analysis structures optimized natively.</p>
      </footer>
    </div>
  );
}
