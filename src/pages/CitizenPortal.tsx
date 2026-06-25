import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Phone, 
  Mail, 
  Globe, 
  UserCheck, 
  ArrowRight, 
  Send, 
  History, 
  CheckCircle2, 
  Sparkles,
  Info,
  ChevronRight,
  PlusCircle,
  FileText,
  Bookmark,
  Smartphone,
  PhoneCall,
  Volume2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  RegisteredCompany, 
  OfficialChannel, 
  ScamReport, 
  CommType, 
  TrustBadge, 
  VerificationStatus,
  SearchRecord,
  AIAnalysisResult,
  VerifiedIdentity,
  TrustCategory
} from "../types/trust";
import TrustScoreBadge from "../components/TrustScoreBadge";
import { evaluateContact, TrustEvaluation } from "../lib/trustEngine";

interface CitizenPortalProps {
  companies: RegisteredCompany[];
  channels: OfficialChannel[];
  reports: ScamReport[];
  onReportScam: (report: Omit<ScamReport, "id" | "createdAt" | "status">) => void;
  searchHistory: SearchRecord[];
  onAddSearchHistory: (record: SearchRecord) => void;
  onClearSearchHistory: () => void;
  verifiedIdentities: VerifiedIdentity[];
  onRegisterIdentity: (firstName: string, lastNameInitial: string, phoneNumber: string) => void;
}

export default function CitizenPortal({
  companies,
  channels,
  reports,
  onReportScam,
  searchHistory,
  onAddSearchHistory,
  onClearSearchHistory,
  verifiedIdentities,
  onRegisterIdentity
}: CitizenPortalProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab based on router pathname
  let activeTab: "search" | "analyzer" | "report" | "history" | "simulator" = "search";
  if (location.pathname === "/citizen/ai-analyzer") {
    activeTab = "analyzer";
  } else if (location.pathname === "/citizen/reports") {
    activeTab = "report";
  } else if (location.pathname === "/citizen/call-simulator") {
    activeTab = "simulator";
  } else if (location.pathname === "/citizen/profile") {
    activeTab = "history";
  }

  const setActiveTab = (tab: "search" | "analyzer" | "report" | "history" | "simulator") => {
    switch (tab) {
      case "search":
        navigate("/citizen");
        break;
      case "analyzer":
        navigate("/citizen/ai-analyzer");
        break;
      case "report":
        navigate("/citizen/reports");
        break;
      case "simulator":
        navigate("/citizen/call-simulator");
        break;
      case "history":
        navigate("/citizen/profile");
        break;
    }
  };

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<CommType>(CommType.Phone);
  const [searchResult, setSearchResult] = useState<{
    searched: boolean;
    evaluation: TrustEvaluation;
  } | null>(null);

  // AI Analyzer States
  const [analyzerText, setAnalyzerText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);

  // Scam Reporting States
  const [reportTarget, setReportTarget] = useState("");
  const [reportType, setReportType] = useState<CommType>(CommType.Phone);
  const [reportCategory, setReportCategory] = useState("Fake Internship Offer");
  const [reportDesc, setReportDesc] = useState("");
  const [reportName, setReportName] = useState("");
  const [reportContact, setReportContact] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Voluntary Aadhaar KYC Registration States
  const [aadhaarFirst, setAadhaarFirst] = useState("");
  const [aadhaarLastInitial, setAadhaarLastInitial] = useState("");
  const [aadhaarPhone, setAadhaarPhone] = useState("");
  const [aadhaarNum, setAadhaarNum] = useState("");
  const [aadhaarSuccess, setAadhaarSuccess] = useState(false);

  // Perform Lookup
  const handleLookup = (e?: React.FormEvent, customQuery?: string, customType?: CommType) => {
    if (e) e.preventDefault();
    const query = (customQuery || searchQuery).trim();
    const type = customType || searchType;

    if (!query) return;

    const evaluation = evaluateContact(
      query,
      type,
      companies,
      channels,
      reports,
      verifiedIdentities
    );

    const result = {
      searched: true,
      evaluation
    };

    setSearchResult(result);

    // Save to search history
    onAddSearchHistory({
      id: "sh-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
      query,
      type,
      timestamp: new Date().toISOString(),
      trustScore: evaluation.trustScore,
      isVerified: evaluation.category === TrustCategory.VerifiedOrganization,
      companyName: evaluation.company?.name
    });
  };

  // Run AI Analysis
  const handleAIAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!analyzerText.trim()) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);

    // Simulate AI Processing time
    setTimeout(() => {
      const text = analyzerText.toLowerCase();
      let isScam = false;
      let confidence = 10;
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
      const findings: string[] = [];
      let recommendation = "This message seems relatively standard. However, never click unverified links or share login details.";

      // Keyword scanning
      if (text.includes("security deposit") || text.includes("processing fee") || text.includes("payment required") || text.includes("registration fee")) {
        isScam = true;
        confidence = 94;
        riskLevel = "HIGH";
        findings.push("Requests upfront financial payment / 'security deposit' which is a 100% scam signature for internships and recruiters.");
        findings.push("Legitimate companies NEVER ask for money to hire or onboard candidates.");
        recommendation = "IMMEDIATE ACTION: Do not send any money. Cease contact immediately and report this recruiter.";
      }
      
      if (text.includes("telegram") && (text.includes("task") || text.includes("like youtube") || text.includes("part-time"))) {
        isScam = true;
        confidence = 98;
        riskLevel = "HIGH";
        findings.push("Recommends moving to Telegram for 'prepaid tasks' or 'social media liking' jobs.");
        findings.push("Matches the infamous 'Liking scam' network where initial small payouts lead to massive losses.");
        recommendation = "Do not join the Telegram group. This is a financial pyramid fraud network.";
      }

      if (text.includes("otp") || text.includes("one time password") || text.includes("netbanking") || text.includes("suspicious activity") || text.includes("cloned")) {
        isScam = true;
        confidence = 95;
        riskLevel = "HIGH";
        findings.push("Urgent emotional pressure warning about account suspension.");
        findings.push("Implies or directly asks to share an OTP or verify credentials on a third party form.");
        recommendation = "Banks will NEVER ask you to share your OTP or click non-official domains to restore accounts.";
      }

      if (text.includes("whatsapp job") || text.includes("dear candidate") && text.includes("daily salary")) {
        isScam = true;
        confidence = 88;
        riskLevel = "MEDIUM";
        findings.push("Unsolicited job offering with highly inflated daily salary estimates.");
        findings.push("Vague requirements and missing company branding.");
        recommendation = "Verify the HR representative's phone number on the TrustVerify homepage before proceeding.";
      }

      if (findings.length === 0) {
        // Generic unknown warning
        findings.push("No explicit known scam keyword patterns matched.");
        findings.push("Language is generic or lacks specific high-risk trigger tokens.");
        recommendation = "Always copy the sender's phone number or email and run a Lookup check on our homepage to verify corporate alignment.";
      }

      setAnalysisResult({
        isScam,
        confidenceScore: isScam ? confidence : 20,
        riskLevel,
        findings,
        recommendation,
        rawText: analyzerText
      });
      setIsAnalyzing(false);
    }, 1500);
  };

  // Submit Scam Report
  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget.trim() || !reportDesc.trim()) return;

    onReportScam({
      targetValue: reportTarget,
      type: reportType,
      scamCategory: reportCategory,
      description: reportDesc,
      reporterName: reportName || "Anonymous Citizen",
      reporterContact: reportContact || "Not provided"
    });

    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setReportTarget("");
      setReportDesc("");
      setReportName("");
      setReportContact("");
    }, 3000);
  };

  return (
    <div className="space-y-8" id="citizen-portal-view">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
          <ShieldCheck className="h-96 w-96 -mr-16 -mb-16" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-700/50 rounded-full text-xs font-bold border border-emerald-500/30 mb-4">
            <Sparkles className="h-3 w-3 text-emerald-300" />
            <span>Protecting Indian Students & Citizens</span>
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Stop Scam Communications. Check Before You Trust.
          </h2>
          <p className="mt-3 text-emerald-100 text-base sm:text-lg leading-relaxed">
            Verify official recruiters, HR personnel, customer support desks, bank notification channels, and domains in India's volunteer verified national communication directory.
          </p>

          {/* Sub Navbar buttons */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("search")}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "search" ? "bg-white text-emerald-900 shadow-md" : "bg-emerald-700/40 text-emerald-50 hover:bg-emerald-700/60"}`}
            >
              <Search className="h-4 w-4" />
              <span>Verified Lookup</span>
            </button>
            <button
              onClick={() => setActiveTab("analyzer")}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "analyzer" ? "bg-white text-emerald-900 shadow-md" : "bg-emerald-700/40 text-emerald-50 hover:bg-emerald-700/60"}`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Scam AI Analyzer</span>
            </button>
            <button
              onClick={() => setActiveTab("report")}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "report" ? "bg-white text-emerald-900 shadow-md" : "bg-emerald-700/40 text-emerald-50 hover:bg-emerald-700/60"}`}
            >
              <AlertTriangle className="h-4 w-4" />
              <span>Report scam</span>
            </button>
            <button
              onClick={() => setActiveTab("simulator")}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "simulator" ? "bg-white text-emerald-900 shadow-md" : "bg-emerald-700/40 text-emerald-50 hover:bg-emerald-700/60"}`}
            >
              <PhoneCall className="h-4 w-4" />
              <span>Call Trust Simulator</span>
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === "history" ? "bg-white text-emerald-900 shadow-md" : "bg-emerald-700/40 text-emerald-50 hover:bg-emerald-700/60"}`}
            >
              <History className="h-4 w-4" />
              <span>History & Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle Content Area (2 Columns) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* TAB 1: LIVE TRUST LOOKUP */}
          {activeTab === "search" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">National Verified Lookup Engine</h3>
                <p className="text-slate-500 text-sm mt-1">
                  Check if a phone number, email, or web domain is officially listed as verified.
                </p>
              </div>

              {/* Input Form */}
              <form onSubmit={handleLookup} className="space-y-4">
                {/* Channel Type Selector */}
                <div className="grid grid-cols-4 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {[
                    { type: CommType.Phone, label: "Phone", icon: Phone },
                    { type: CommType.Email, label: "Email", icon: Mail },
                    { type: CommType.Domain, label: "Domain", icon: Globe },
                    { type: CommType.Recruiter, label: "Recruiter Name", icon: UserCheck },
                  ].map((btn) => (
                    <button
                      key={btn.type}
                      type="button"
                      onClick={() => { setSearchType(btn.type); setSearchResult(null); }}
                      className={`py-2 rounded-lg text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all ${searchType === btn.type ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                    >
                      <btn.icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{btn.label}</span>
                    </button>
                  ))}
                </div>

                {/* Query Input */}
                <div className="relative">
                  <input
                    type="text"
                    id="lookup-query-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      searchType === CommType.Phone ? "e.g. +919876543210" :
                      searchType === CommType.Email ? "e.g. careers@abctech.com" :
                      searchType === CommType.Domain ? "e.g. hdfcbank.com" :
                      "e.g. Aditi Sharma (recruiter name)"
                    }
                    className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                  <button
                    type="submit"
                    id="lookup-search-btn"
                    className="absolute right-2 top-2 p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                  >
                    <Search className="h-5 w-5" />
                  </button>
                </div>
              </form>

              {/* Lookup Result Box */}
              <AnimatePresence mode="wait">
                {searchResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4 pt-2"
                    id="lookup-result-section"
                  >
                    <div className="border-t border-slate-200 pt-4">
                      <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">Verification Integrity Report</h4>
                      
                      <TrustScoreBadge 
                        score={searchResult.evaluation.trustScore}
                        badge={searchResult.evaluation.company?.badge || TrustBadge.None}
                        status={searchResult.evaluation.company ? VerificationStatus.Approved : VerificationStatus.Rejected}
                        isBlacklisted={searchResult.evaluation.category === TrustCategory.HighRisk || searchResult.evaluation.isBlacklisted}
                        communityReportCount={searchResult.evaluation.reportCount}
                        lastVerifiedDate={searchResult.evaluation.company?.verifiedAt || searchResult.evaluation.channel?.verifiedAt}
                      />
                    </div>

                    {/* Category 1: Verified Organization */}
                    {searchResult.evaluation.category === TrustCategory.VerifiedOrganization && searchResult.evaluation.company && (
                      <div className="bg-emerald-50/40 rounded-xl p-4 border border-emerald-100 flex gap-4">
                        <div className="bg-emerald-100 text-emerald-700 p-2.5 rounded-lg h-fit">
                          <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-slate-900 text-base">Verified Corporate Entity Alignment</h5>
                          <p className="text-slate-600 text-sm mt-0.5 font-medium">
                            This communication route is officially associated with:
                          </p>
                          <div className="mt-2.5 p-3 bg-white rounded-lg border border-slate-200 text-xs font-mono space-y-1">
                            <div>🏢 <strong className="text-slate-800">{searchResult.evaluation.company.name}</strong></div>
                            <div>📝 Registration Code (CIN): <strong>{searchResult.evaluation.company.cin}</strong></div>
                            <div>🌐 Primary Web Domain: <strong>{searchResult.evaluation.company.domain}</strong></div>
                            {searchResult.evaluation.channel?.employeeName && (
                              <div className="mt-1.5 pt-1.5 border-t border-slate-100">
                                🧑‍💼 Representative Name: <strong>{searchResult.evaluation.channel.employeeName}</strong>
                                <br />
                                💼 Department: <strong>{searchResult.evaluation.channel.department}</strong>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Category 2: Verified Identity */}
                    {searchResult.evaluation.category === TrustCategory.VerifiedIdentity && searchResult.evaluation.identity && (
                      <div className="bg-blue-50/40 rounded-xl p-4 border border-blue-100 flex gap-4 animate-fade-in">
                        <div className="bg-blue-100 text-blue-700 p-2.5 rounded-lg h-fit">
                          <UserCheck className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-slate-900 text-base">Aadhaar Verified Personal Identity</h5>
                          <p className="text-slate-600 text-sm mt-0.5 font-medium">
                            This handset is associated with a verified individual's biometric Aadhaar linkage:
                          </p>
                          <div className="mt-2.5 p-3 bg-white rounded-lg border border-slate-200 text-xs font-mono space-y-1">
                            <div>👤 Verified Name: <strong className="text-slate-800">{searchResult.evaluation.identity.firstName} {searchResult.evaluation.identity.lastNameInitial}.</strong></div>
                            <div>🔒 Aadhaar Linkage Status: <strong className="text-blue-600 font-bold">ACTIVE & VALID</strong></div>
                            <div>📅 Registry Onboarding: <strong>{new Date(searchResult.evaluation.identity.createdAt).toLocaleDateString()}</strong></div>
                          </div>
                          <p className="text-slate-500 text-[11px] leading-relaxed mt-2 font-medium">
                            No spam reports or cold-calling complaints have been registered against this handset. It is classified as neutral-positive.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Category 3: Unknown Personal Number */}
                    {searchResult.evaluation.category === TrustCategory.UnknownPersonal && (
                      <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200 flex gap-4 animate-fade-in">
                        <div className="bg-slate-100 text-slate-600 p-2.5 rounded-lg h-fit">
                          <Info className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-slate-800 text-base">Unregistered Personal Handset</h5>
                          <p className="text-slate-600 text-sm mt-0.5 leading-relaxed font-medium">
                            No corporate connection or voluntary KYC records exist in the National Database for this contact.
                          </p>
                          <p className="text-slate-500 text-[11px] leading-relaxed mt-1.5 font-medium">
                            "Unknown is NOT fraudulent." Most daily phone calls are from delivery agents, family, or unregistered businesses. Treat this caller as neutral and proceed with normal personal precautions.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Category 4: Community Reported Number */}
                    {searchResult.evaluation.category === TrustCategory.CommunityReported && (
                      <div className="bg-amber-50/40 rounded-xl p-4 border border-amber-200 flex gap-4 animate-fade-in">
                        <div className="bg-amber-100 text-amber-700 p-2.5 rounded-lg h-fit">
                          <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-amber-800 text-base">Caution: Community Spam Alerts</h5>
                          <p className="text-amber-700 text-sm mt-0.5 leading-relaxed font-semibold">
                            Flagged by {searchResult.evaluation.reportCount} community members for cold telemarketing, robotic surveys, or sales campaigns.
                          </p>
                          <div className="mt-2.5 p-3 bg-white rounded-lg border border-amber-100 text-xs font-mono space-y-1">
                            {searchResult.evaluation.scamReports.map((r, idx) => (
                              <div key={idx} className="border-b border-slate-100 last:border-0 pb-1 mb-1 last:pb-0 last:mb-0">
                                ⚠️ <span className="text-amber-700 font-bold">[{r.scamCategory}]</span> "{r.description}"
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Category 5: High Risk Number */}
                    {searchResult.evaluation.category === TrustCategory.HighRisk && (
                      <div className="bg-red-50/40 rounded-xl p-4 border border-red-200 flex gap-4 animate-fade-in">
                        <div className="bg-red-100 text-red-700 p-2.5 rounded-lg h-fit animate-pulse">
                          <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-red-900 text-base">CRITICAL WARNING: HIGH RISK SCAM</h5>
                          <p className="text-red-700 text-sm mt-0.5 leading-relaxed font-semibold">
                            Matches confirmed fraudulent intent signature or known blocklisted entity. Do NOT engage!
                          </p>
                          <div className="mt-2.5 p-3 bg-red-950/10 rounded-lg border border-red-200/50 text-xs font-mono space-y-1.5 text-red-950 font-bold">
                            <div className="text-xs uppercase text-red-700">Identified Security Risks:</div>
                            <ul className="list-disc list-inside space-y-0.5 font-sans font-semibold text-red-800">
                              {searchResult.evaluation.riskFindings.map((finding, idx) => (
                                <li key={idx}>{finding}</li>
                              ))}
                            </ul>
                          </div>
                          <p className="text-red-600 text-xs font-bold font-mono uppercase tracking-wider mt-2 bg-red-50 border border-red-200/50 p-2 rounded text-center">
                            ⚠️ DO NOT SHARE OTPs, Bank Passwords, or Upfront Payments!
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono flex items-start gap-2">
                      <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span className="text-slate-500">
                        {searchResult.evaluation.explanation}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick Links / Common Queries */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-2">Example Verifications to try:</h4>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => { setSearchType(CommType.Phone); setSearchQuery("+919876543210"); handleLookup(undefined, "+919876543210", CommType.Phone); }}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-mono text-slate-600 transition-colors"
                  >
                    📞 +91 98765 43210 (ABC HR)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSearchType(CommType.Email); setSearchQuery("careers@abctech.com"); handleLookup(undefined, "careers@abctech.com", CommType.Email); }}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-mono text-slate-600 transition-colors"
                  >
                    ✉️ careers@abctech.com
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSearchType(CommType.Phone); setSearchQuery("+918889991111"); handleLookup(undefined, "+918889991111", CommType.Phone); }}
                    className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg font-mono border border-red-100 transition-colors"
                  >
                    🚨 +91 88899 91111 (Reported Scam)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSearchType(CommType.Email); setSearchQuery("careers@fakeabctech.com"); handleLookup(undefined, "careers@fakeabctech.com", CommType.Email); }}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-mono text-slate-600 transition-colors"
                  >
                    🚨 hr@abctech.com (Unregistered Address)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SCAM AI ANALYZER */}
          {activeTab === "analyzer" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Scam Language AI Scanner</h3>
                </div>
                <p className="text-slate-500 text-sm mt-1">
                  Paste emails, WhatsApp job offer invitations, SMS notifications, or Telegram task chats to check for fraud markers.
                </p>
              </div>

              <form onSubmit={handleAIAnalysis} className="space-y-4">
                <textarea
                  id="ai-analyzer-textarea"
                  value={analyzerText}
                  onChange={(e) => setAnalyzerText(e.target.value)}
                  placeholder="Paste candidate message invitation or SMS alert here... (e.g. 'We offer part-time salary Rs. 5000/day. No skills required, just like YouTube videos. Secure your seat, pay registration fee Rs. 1000')"
                  rows={6}
                  className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                ></textarea>

                <div className="flex justify-between items-center">
                  <div className="text-xs text-slate-400 font-mono">
                    Character Count: {analyzerText.length}
                  </div>
                  <button
                    type="submit"
                    id="ai-analyze-submit-btn"
                    disabled={isAnalyzing || !analyzerText.trim()}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isAnalyzing ? "Scanning Patterns..." : "Run Cyber Security Check"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              {/* Dynamic Analysis Report */}
              <AnimatePresence>
                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-5 rounded-xl border ${analysisResult.isScam ? "bg-red-50/40 border-red-200" : "bg-emerald-50/40 border-emerald-200"}`}
                  >
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
                      <span className="text-xs font-mono font-bold tracking-wider uppercase text-slate-400">Risk Assessment Report</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${analysisResult.isScam ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800"}`}>
                        {analysisResult.isScam ? "FLAGGED: HIGH SCAM PROBABILITY" : "SAFE / PASS"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center md:border-r border-slate-200 pr-4 flex flex-col justify-center items-center">
                        <span className="text-xs text-slate-500 font-bold uppercase tracking-wider font-mono">Simulated confidence score</span>
                        <span className={`text-4xl font-extrabold font-mono mt-1 ${analysisResult.isScam ? "text-red-600" : "text-emerald-600"}`}>
                          {analysisResult.confidenceScore}%
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-1">Weighted fraud signature hit</span>
                      </div>

                      <div className="md:col-span-2 space-y-3">
                        <div>
                          <strong className="text-xs uppercase font-mono text-slate-400">Heuristic Findings:</strong>
                          <ul className="mt-1.5 space-y-1.5 text-xs text-slate-700 font-semibold list-disc list-inside">
                            {analysisResult.findings.map((finding, idx) => (
                              <li key={idx} className="leading-relaxed">{finding}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                          <strong className="text-xs uppercase font-mono text-slate-400">Safety Recommendation:</strong>
                          <p className="mt-1 text-sm text-slate-900 font-bold leading-relaxed">
                            {analysisResult.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Sample Prompts */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-2">Try pasting these scam formats:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setAnalyzerText("Congratulations! You are selected for HDFC Part-time job. Earn Rs.3000 to Rs.8000 daily. Just like videos on youtube. Join Telegram link: t.me/hdfcjobtasknow")}
                    className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left text-slate-600 transition-all font-medium font-mono"
                  >
                    YouTube Likes / Telegram task scam
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnalyzerText("Dear Candidate, we checked your profile on Naukri. ABC Technologies is offering Rs. 45,000/month stipend internship. Pay Rs. 2,500 laptop delivery security deposit (refundable) to start.")}
                    className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left text-slate-600 transition-all font-medium font-mono"
                  >
                    Fake Internship deposit scam
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REPORT SCAM */}
          {activeTab === "report" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Submit Scam or Phishing Indicator</h3>
                <p className="text-slate-500 text-sm mt-1">
                  Contribute to the National Verified Communication Registry. Reporting helps flag spoofers globally.
                </p>
              </div>

              {reportSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-xl text-center space-y-3">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                  <h4 className="text-lg font-bold text-slate-900">Report Successfully Filed</h4>
                  <p className="text-slate-600 text-sm">
                    Thank you! Our automated validation parser will ingest this record and alert our administrative queue for cross-verification.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReport} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Fraud Value (Phone, Email, URL)</label>
                      <input
                        type="text"
                        value={reportTarget}
                        onChange={(e) => setReportTarget(e.target.value)}
                        placeholder="e.g. +91 99009 90099"
                        required
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Communication Channel Type</label>
                      <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value as CommType)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
                      >
                        <option value={CommType.Phone}>Phone Call / WhatsApp</option>
                        <option value={CommType.Email}>Email Sender</option>
                        <option value={CommType.Domain}>Domain URL / Link</option>
                        <option value={CommType.Recruiter}>Fake Recruiter Name</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Scam Category</label>
                      <select
                        value={reportCategory}
                        onChange={(e) => setReportCategory(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
                      >
                        <option value="Fake Internship Offer">Fake Internship Offer</option>
                        <option value="Fake Job / Recruiting Scam">Fake Job / Recruiting Scam</option>
                        <option value="OTP & Phishing SMS">OTP & Phishing SMS</option>
                        <option value="Support Impersonation">Support Impersonation</option>
                        <option value="Vishing Attack">Vishing Attack</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Your Name (Optional)</label>
                      <input
                        type="text"
                        value={reportName}
                        onChange={(e) => setReportName(e.target.value)}
                        placeholder="e.g. Aman Varma"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Fraud Call Details / pasted message transcript</label>
                    <textarea
                      value={reportDesc}
                      onChange={(e) => setReportDesc(e.target.value)}
                      placeholder="Please details how they contacted you, what company they claimed to represent, and why it is fake..."
                      rows={4}
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800 text-sm"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit to National Verification Database</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 4: HISTORY & PROFILE */}
          {activeTab === "history" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Your Local Lookup History</h3>
                  <p className="text-slate-500 text-sm mt-1">
                    Your searches are stored locally in your current device profile sandbox.
                  </p>
                </div>
                {searchHistory.length > 0 && (
                  <button
                    onClick={onClearSearchHistory}
                    className="text-xs text-red-600 hover:text-red-700 font-bold border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Clear History
                  </button>
                )}
              </div>

              {searchHistory.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-slate-150 rounded-xl text-slate-400">
                  <History className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-semibold">No recent lookups recorded.</p>
                  <p className="text-xs mt-1">Use the search box above to verify contacts.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {searchHistory.map((rec) => (
                    <div
                      key={rec.id}
                      onClick={() => { setSearchQuery(rec.query); setSearchType(rec.type); setActiveTab("search"); handleLookup(undefined, rec.query, rec.type); }}
                      className="flex justify-between items-center p-3 hover:bg-slate-50 border border-slate-200 rounded-xl cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${rec.isVerified ? "bg-emerald-100 text-emerald-700" : rec.trustScore === 0 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>
                          {rec.type === CommType.Phone ? <Phone className="h-4 w-4" /> : rec.type === CommType.Email ? <Mail className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-800 font-mono">{rec.query}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {new Date(rec.timestamp).toLocaleTimeString()} • {rec.companyName ? `Associated with ${rec.companyName}` : "Unregistered Channel"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${rec.isVerified ? "bg-emerald-100 text-emerald-800" : rec.trustScore === 0 ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-800"}`}>
                          Score: {rec.trustScore}
                        </span>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Voluntary Aadhaar Verification Panel */}
              <div className="border-t border-slate-200 pt-6 space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-blue-600" />
                    <span>Voluntary Aadhaar KYC Identity Registry</span>
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">
                    Link your mobile number voluntarily to biometric Aadhaar KYC. Verified personal callers receive Category 2: Verified Identity status, boosting trust instantly for family, relatives, and callers without corporate affiliation.
                  </p>
                </div>

                {aadhaarSuccess ? (
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 text-blue-600 mx-auto animate-bounce" />
                    <h4 className="text-base font-bold text-slate-900">Voluntary Aadhaar KYC Linked Successfully</h4>
                    <p className="text-slate-600 text-xs font-medium">
                      Your phone number <strong>{aadhaarPhone}</strong> is now linked to verified identity: <strong>{aadhaarFirst} {aadhaarLastInitial}.</strong>
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium">
                      Incoming call overlays and trust lookups will now classify this phone number under Category 2: Verified Identity.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (aadhaarFirst && aadhaarLastInitial && aadhaarPhone && aadhaarNum) {
                      onRegisterIdentity(aadhaarFirst, aadhaarLastInitial, aadhaarPhone);
                      setAadhaarSuccess(true);
                    }
                  }} className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">First Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Aditi"
                          value={aadhaarFirst}
                          onChange={(e) => setAadhaarFirst(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Last Name Initial</label>
                        <input
                          type="text"
                          maxLength={1}
                          required
                          placeholder="e.g. S"
                          value={aadhaarLastInitial}
                          onChange={(e) => setAadhaarLastInitial(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">Mobile Handset Number</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. +919876500000"
                          value={aadhaarPhone}
                          onChange={(e) => setAadhaarPhone(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 text-xs font-semibold font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">12-Digit Aadhaar UIDAI Number</label>
                        <input
                          type="text"
                          required
                          pattern="\d{12}"
                          placeholder="e.g. 542136987412"
                          value={aadhaarNum}
                          onChange={(e) => setAadhaarNum(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 text-xs font-semibold font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-2"
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>Complete Voluntary KYC Registry Verification</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: CALL TRUST SIMULATOR */}
          {activeTab === "simulator" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Call Trust Simulator</h3>
                </div>
                <p className="text-slate-500 text-sm mt-1">
                  Simulate incoming calls to experience how the TrustVerify Shield overlay displays caller identities on a citizen's mobile handset lockscreen.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900 text-white rounded-2xl p-6 relative overflow-hidden border border-slate-800">
                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-indigo-400">Simulation Scenarios</h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    Choose one of the presets below to trigger a real-time volunteer registry lookup on the simulated lockscreen:
                  </p>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => { setSearchQuery("+919876543210"); setSearchType(CommType.Phone); handleLookup(undefined, "+919876543210", CommType.Phone); }}
                      className="w-full p-3 bg-slate-800 hover:bg-slate-755 text-left rounded-xl text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                      <span>Verified ABC Recruiter (+919876543210)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSearchQuery("+912261606161"); setSearchType(CommType.Phone); handleLookup(undefined, "+912261606161", CommType.Phone); }}
                      className="w-full p-3 bg-slate-800 hover:bg-slate-755 text-left rounded-xl text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-500 shrink-0"></span>
                      <span>HDFC Support Desk (+912261606161)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSearchQuery("+918889991111"); setSearchType(CommType.Phone); handleLookup(undefined, "+918889991111", CommType.Phone); }}
                      className="w-full p-3 bg-slate-800 hover:bg-slate-755 text-left rounded-xl text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-red-500 shrink-0"></span>
                      <span>Blacklisted Scammer (+918889991111)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSearchQuery("+919900990099"); setSearchType(CommType.Phone); handleLookup(undefined, "+919900990099", CommType.Phone); }}
                      className="w-full p-3 bg-slate-800 hover:bg-slate-755 text-left rounded-xl text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shrink-0"></span>
                      <span>Pending Incident (+919900990099)</span>
                    </button>
                  </div>

                  <div className="pt-2">
                    <div className="p-3 bg-slate-850 border border-slate-750 rounded-xl text-xs font-mono flex items-start gap-2 text-slate-400">
                      <Info className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                      <span>
                        Selecting a scenario updates the current lookup query and feeds real-time heuristic evaluations directly into the lockscreen shield display.
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulated lock screen device representation */}
                <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 relative text-center overflow-hidden min-h-[320px] flex flex-col justify-between">
                  {/* Lock Screen Header */}
                  <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                    <span>10:30 AM</span>
                    <div className="flex items-center gap-1">
                      <span>5G LTE</span>
                      <div className="h-3.5 w-6 bg-slate-800 rounded-sm p-0.5">
                        <div className="bg-emerald-500 h-full w-4 rounded-xs"></div>
                      </div>
                    </div>
                  </div>

                  {/* Caller info */}
                  <div className="my-3 text-center space-y-1">
                    <div className="mx-auto h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                      <PhoneCall className="h-5 w-5 animate-bounce text-indigo-400" />
                    </div>
                    <h5 className="text-sm font-bold font-mono tracking-tight text-slate-300">
                      Incoming Call...
                    </h5>
                    <p className="text-xs text-slate-400 font-mono">
                      {searchQuery && searchType === CommType.Phone ? searchQuery : "+91 98765 43210"}
                    </p>
                  </div>

                  {/* Overlay Window */}
                  <div className="mt-2 bg-slate-900 border border-slate-850 rounded-xl p-3 text-left space-y-2 text-xs relative shadow-2xl">
                    <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-mono">
                      <span className="text-indigo-400 font-bold flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" />
                        TrustVerify Shield
                      </span>
                      <span className="text-slate-500">Live lookup</span>
                    </div>

                    {searchResult && searchResult.searched ? (
                      <div>
                        {searchResult.evaluation.category === TrustCategory.VerifiedOrganization ? (
                          <div className="space-y-1 bg-emerald-950/30 p-2.5 rounded-lg border border-emerald-800/50">
                            <div className="flex items-center gap-1 text-emerald-400 font-bold">
                              <span>🟢</span>
                              <span className="uppercase text-[9px] tracking-wider font-mono">Verified Organization</span>
                            </div>
                            <div className="font-extrabold text-sm text-slate-100">{searchResult.evaluation.company?.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {searchResult.evaluation.channel?.label} • {searchResult.evaluation.channel?.department || "Official Route"}
                            </div>
                            {searchResult.evaluation.channel?.employeeName && (
                              <div className="text-[10px] text-slate-300 font-medium">Rep: {searchResult.evaluation.channel.employeeName}</div>
                            )}
                            <div className="flex justify-between items-center pt-1.5 border-t border-emerald-950/80 text-[10px] font-mono">
                              <span className="text-slate-400">Score: <strong className="text-emerald-400">{searchResult.evaluation.trustScore}</strong></span>
                              <span className="text-emerald-400 text-[9px] font-bold">★ Certified</span>
                            </div>
                          </div>
                        ) : searchResult.evaluation.category === TrustCategory.VerifiedIdentity ? (
                          <div className="space-y-1 bg-blue-950/30 p-2.5 rounded-lg border border-blue-800/50">
                            <div className="flex items-center gap-1 text-blue-400 font-bold">
                              <span>🔵</span>
                              <span className="uppercase text-[9px] tracking-wider font-mono">Verified Identity</span>
                            </div>
                            <div className="font-extrabold text-sm text-slate-100">
                              {searchResult.evaluation.identity?.firstName} {searchResult.evaluation.identity?.lastNameInitial}.
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Voluntary Aadhaar Linked Handset
                            </div>
                            <div className="flex justify-between items-center pt-1.5 border-t border-blue-950/80 text-[10px] font-mono">
                              <span className="text-slate-400">Score: <strong className="text-blue-400">{searchResult.evaluation.trustScore}</strong></span>
                              <span className="text-blue-400 text-[9px] font-bold">ID Verified</span>
                            </div>
                          </div>
                        ) : searchResult.evaluation.category === TrustCategory.UnknownPersonal ? (
                          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                            <div className="flex items-center gap-1 text-slate-400 font-bold">
                              <span>⚪</span>
                              <span className="uppercase text-[9px] tracking-wider font-mono">Unknown Personal</span>
                            </div>
                            <div className="font-bold text-xs text-slate-300">Unregistered Handset</div>
                            <p className="text-[9px] text-slate-500">
                              No spam reports or public listings. Neutral personal device.
                            </p>
                            <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-[10px] font-mono">
                              <span className="text-slate-400">Score: <strong className="text-slate-400">{searchResult.evaluation.trustScore}</strong></span>
                              <span className="text-slate-500 text-[9px]">Neutral</span>
                            </div>
                          </div>
                        ) : searchResult.evaluation.category === TrustCategory.CommunityReported ? (
                          <div className="space-y-1 bg-amber-950/30 p-2.5 rounded-lg border border-amber-800/50">
                            <div className="flex items-center gap-1 text-amber-500 font-bold">
                              <span>⚠️</span>
                              <span className="uppercase text-[9px] tracking-wider font-mono">Community Caution</span>
                            </div>
                            <div className="font-extrabold text-xs text-slate-200">SUSPECTED SPAM</div>
                            <div className="text-[9px] text-amber-400 font-medium">
                              Flagged {searchResult.evaluation.reportCount} times by community
                            </div>
                            <div className="flex justify-between items-center pt-1.5 border-t border-amber-950/80 text-[10px] font-mono">
                              <span className="text-slate-400">Score: <strong className="text-amber-500">{searchResult.evaluation.trustScore}</strong></span>
                              <span className="text-amber-400 font-bold text-[9px]">Warning</span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1 bg-red-950/40 p-2.5 rounded-lg border border-red-900/50">
                            <div className="flex items-center gap-1 text-red-500 font-bold">
                              <span>🔴</span>
                              <span className="uppercase text-[9px] tracking-wider font-mono">High Risk Warning</span>
                            </div>
                            <div className="font-extrabold text-xs text-slate-200 uppercase">Confirmed Fraud</div>
                            <div className="text-[9px] text-red-400 font-medium">
                              Do not disclose OTP or payment details
                            </div>
                            <div className="flex justify-between items-center pt-1.5 border-t border-red-950 text-[10px] font-mono">
                              <span className="text-slate-400">Score: <strong className="text-red-500">0</strong></span>
                              <span className="text-red-400 font-bold text-[9px]">SCAM</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1 text-center py-2 text-slate-500">
                        <Volume2 className="h-4 w-4 mx-auto animate-pulse mb-1" />
                        <p className="text-[10px] font-mono">Select a scenario to trigger live trust overlay.</p>
                      </div>
                    )}
                  </div>

                  {/* Accept/Decline */}
                  <div className="flex justify-around items-center pt-2">
                    <button className="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-white rotate-[135deg]" />
                    </button>
                    <button className="h-10 w-10 rounded-full bg-emerald-600 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Sidebar Section (1 Column) - In-App Smartphone Incoming Call Trust Simulator */}
        <div className="space-y-8">
          
          {/* Smartphone Simulator Card */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden border border-slate-800">
            <div className="absolute right-0 top-0 h-40 w-40 bg-indigo-500/10 rounded-full blur-3xl"></div>
            
            <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4 mb-4">
              <Smartphone className="h-5 w-5 text-indigo-400" />
              <div>
                <h4 className="font-bold text-sm tracking-tight text-white">Interactive Popup Simulator</h4>
                <p className="text-[10px] text-slate-400">Experience TrustVerify on your lockscreen</p>
              </div>
            </div>

            {/* Quick simulation controls */}
            <div className="space-y-3.5">
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                When a call arrives, TrustVerify queries the voluntaries registry instantly to display credentials:
              </p>

              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-mono font-bold mb-1">Select Incoming Simulator Scenario:</label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => { setSearchQuery("+919876543210"); setSearchType(CommType.Phone); handleLookup(undefined, "+919876543210", CommType.Phone); }}
                    className="p-2 bg-slate-800 hover:bg-slate-750 text-left rounded-lg text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
                    <span>Verified ABC Recruiter (+919876543210)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSearchQuery("+912261606161"); setSearchType(CommType.Phone); handleLookup(undefined, "+912261606161", CommType.Phone); }}
                    className="p-2 bg-slate-800 hover:bg-slate-750 text-left rounded-lg text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-cyan-500 shrink-0"></span>
                    <span>HDFC support Desk (+912261606161)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSearchQuery("+918889991111"); setSearchType(CommType.Phone); handleLookup(undefined, "+918889991111", CommType.Phone); }}
                    className="p-2 bg-slate-800 hover:bg-slate-750 text-left rounded-lg text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-red-500 shrink-0"></span>
                    <span>Blacklisted Scammer (+918889991111)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSearchQuery("+919900990099"); setSearchType(CommType.Phone); handleLookup(undefined, "+919900990099", CommType.Phone); }}
                    className="p-2 bg-slate-800 hover:bg-slate-750 text-left rounded-lg text-xs font-mono font-medium border border-slate-700 transition-all flex items-center gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0"></span>
                    <span>Pending Incident (+919900990099)</span>
                  </button>
                </div>
              </div>

              {/* Live phone viewport mock */}
              <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 relative text-center overflow-hidden min-h-[300px] flex flex-col justify-between">
                
                {/* Simulated lock screen headers */}
                <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                  <span>10:30 AM</span>
                  <div className="flex items-center gap-1">
                    <span>5G LTE</span>
                    <div className="h-3.5 w-6 bg-slate-800 rounded-sm p-0.5"><div className="bg-emerald-500 h-full w-4 rounded-xs"></div></div>
                  </div>
                </div>

                {/* Smartphone caller metadata */}
                <div className="my-3 text-center space-y-1">
                  <div className="mx-auto h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                    <PhoneCall className="h-5 w-5 animate-bounce text-indigo-400" />
                  </div>
                  <h5 className="text-sm font-bold font-mono tracking-tight text-slate-300">
                    Incoming Call...
                  </h5>
                  <p className="text-xs text-slate-400 font-mono">
                    {searchQuery && searchType === CommType.Phone ? searchQuery : "+91 98765 43210"}
                  </p>
                </div>

                {/* FLOATING CALL TRUST POPUP WINDOW (OUR CORE SPECIALTY!) */}
                <div className="mt-2 bg-slate-900 border border-slate-850 rounded-xl p-3 text-left space-y-2 text-xs relative shadow-2xl">
                  
                  {/* Realtime Lookup Status Banner */}
                  <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-mono">
                    <span className="text-indigo-400 font-bold flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      TrustVerify Shield
                    </span>
                    <span className="text-slate-500">Live lookup</span>
                  </div>

                  {searchResult && searchResult.searched ? (
                    <div>
                      {searchResult.evaluation.category === TrustCategory.VerifiedOrganization ? (
                        <div className="space-y-1 bg-emerald-950/30 p-2.5 rounded-lg border border-emerald-800/50">
                          <div className="flex items-center gap-1 text-emerald-400 font-bold">
                            <span>🟢</span>
                            <span className="uppercase text-[9px] tracking-wider font-mono">Verified Organization</span>
                          </div>
                          <div className="font-extrabold text-sm text-slate-100">{searchResult.evaluation.company?.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {searchResult.evaluation.channel?.label} • {searchResult.evaluation.channel?.department || "Official Route"}
                          </div>
                          {searchResult.evaluation.channel?.employeeName && (
                            <div className="text-[10px] text-slate-300 font-medium">Rep: {searchResult.evaluation.channel.employeeName}</div>
                          )}
                          <div className="flex justify-between items-center pt-1.5 border-t border-emerald-950/80 text-[10px] font-mono">
                            <span className="text-slate-400">Score: <strong className="text-emerald-400">{searchResult.evaluation.trustScore}</strong></span>
                            <span className="text-emerald-400 text-[9px] font-bold">★ Certified</span>
                          </div>
                        </div>
                      ) : searchResult.evaluation.category === TrustCategory.VerifiedIdentity ? (
                        <div className="space-y-1 bg-blue-950/30 p-2.5 rounded-lg border border-blue-800/50">
                          <div className="flex items-center gap-1 text-blue-400 font-bold">
                            <span>🔵</span>
                            <span className="uppercase text-[9px] tracking-wider font-mono">Verified Identity</span>
                          </div>
                          <div className="font-extrabold text-sm text-slate-100">
                            {searchResult.evaluation.identity?.firstName} {searchResult.evaluation.identity?.lastNameInitial}.
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Voluntary Aadhaar Linked Handset
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-blue-950/80 text-[10px] font-mono">
                            <span className="text-slate-400">Score: <strong className="text-blue-400">{searchResult.evaluation.trustScore}</strong></span>
                            <span className="text-blue-400 text-[9px] font-bold">ID Verified</span>
                          </div>
                        </div>
                      ) : searchResult.evaluation.category === TrustCategory.UnknownPersonal ? (
                        <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                          <div className="flex items-center gap-1 text-slate-400 font-bold">
                            <span>⚪</span>
                            <span className="uppercase text-[9px] tracking-wider font-mono">Unknown Personal Number</span>
                          </div>
                          <div className="font-bold text-xs text-slate-300">Unregistered Handset</div>
                          <p className="text-[9px] text-slate-500">
                            No spam reports or public listings found. Likely a normal citizen or delivery.
                          </p>
                          <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-[10px] font-mono">
                            <span className="text-slate-400">Score: <strong className="text-slate-400">{searchResult.evaluation.trustScore}</strong></span>
                            <span className="text-slate-500 text-[9px]">Neutral Caller</span>
                          </div>
                        </div>
                      ) : searchResult.evaluation.category === TrustCategory.CommunityReported ? (
                        <div className="space-y-1 bg-amber-950/30 p-2.5 rounded-lg border border-amber-800/50">
                          <div className="flex items-center gap-1 text-amber-500 font-bold">
                            <span>⚠️</span>
                            <span className="uppercase text-[9px] tracking-wider font-mono">Community Caution</span>
                          </div>
                          <div className="font-extrabold text-xs text-slate-200">SUSPECTED SPAM OR COLD CALL</div>
                          <div className="text-[9px] text-amber-400 font-medium">
                            Flagged {searchResult.evaluation.reportCount} times by community
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-amber-950/80 text-[10px] font-mono">
                            <span className="text-slate-400">Score: <strong className="text-amber-500">{searchResult.evaluation.trustScore}</strong></span>
                            <span className="text-amber-400 font-bold text-[9px]">Warning</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1 bg-red-950/40 p-2.5 rounded-lg border border-red-900/50">
                          <div className="flex items-center gap-1 text-red-500 font-bold">
                            <span>🔴</span>
                            <span className="uppercase text-[9px] tracking-wider font-mono">High Risk Warning</span>
                          </div>
                          <div className="font-extrabold text-xs text-slate-200 uppercase">Confirmed Fraud Signature</div>
                          <div className="text-[9px] text-red-400 font-medium">
                            Critical Alert: Do not disclose credentials
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-red-950 text-[10px] font-mono">
                            <span className="text-slate-400">Score: <strong className="text-red-500">0</strong></span>
                            <span className="text-red-400 font-bold text-[9px]">HIGH RISK SCAM</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1 text-center py-2 text-slate-500">
                      <Volume2 className="h-4 w-4 mx-auto animate-pulse mb-1" />
                      <p className="text-[10px] font-mono">Enter scenario number above to trigger live trust card display.</p>
                    </div>
                  )}
                </div>

                {/* Call buttons */}
                <div className="flex justify-around items-center pt-2">
                  <div className="flex flex-col items-center">
                    <button className="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center"><Phone className="h-4 w-4 text-white rotate-[135deg]" /></button>
                    <span className="text-[9px] text-slate-500 mt-1">Decline</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <button className="h-10 w-10 rounded-full bg-emerald-600 flex items-center justify-center"><Phone className="h-4 w-4 text-white" /></button>
                    <span className="text-[9px] text-slate-500 mt-1">Accept</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Guidelines info card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Info className="h-4.5 w-4.5 text-indigo-500" />
              <span>Trust Engine Heuristics</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Organizations voluntarily list their staff rosters, HR managers, and corporate domains to prevent vishing spoof attempts. When an official claims to be from a registered company, but utilizes an unlisted contact, TrustVerify warns you instantly.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
