import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldCheck, 
  User, 
  Building2, 
  ShieldAlert, 
  Lock, 
  Mail, 
  Smartphone, 
  Key, 
  ArrowRight, 
  Sparkles, 
  FileText, 
  Globe,
  PlusCircle,
  HelpCircle,
  UserCheck
} from "lucide-react";
import { UserRole, RegisteredCompany, TrustBadge } from "../types/trust";

interface AuthProps {
  onLogin: (role: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN", username: string, emailOrPhone: string, companyId?: string) => void;
  companies: RegisteredCompany[];
  onRegisterCompany: (company: Omit<RegisteredCompany, "id" | "badge" | "status" | "createdAt">) => void;
}

export default function Auth({ onLogin, companies, onRegisterCompany }: AuthProps) {
  const isDev = (import.meta as any).env?.DEV || process.env.NODE_ENV !== "production";
  const [isLogin, setIsLogin] = useState(true);
  const [selectedRole, setSelectedRole] = useState<"CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN">("CITIZEN");
  
  // Form Fields
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  
  // Citizen specific
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSimulated, setOtpSimulated] = useState("");

  // Company specific
  const [companyId, setCompanyId] = useState("co-1"); // Defaults to ABC Tech
  const [newCompanyName, setNewCompanyName] = useState("");
  const [cinNumber, setCinNumber] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [companyDomain, setCompanyDomain] = useState("");
  const [companyTagline, setCompanyTagline] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");

  // Admin specific
  const [adminPasscode, setAdminPasscode] = useState("");

  // Error/Success state feedback
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSendOtp = () => {
    if (!emailOrPhone.trim()) {
      setErrorMsg("Please enter a valid phone number or email.");
      return;
    }
    setErrorMsg("");
    const randomOtp = Math.floor(100000 + Math.random() * 90000).toString();
    setOtpSimulated(randomOtp);
    setOtpSent(true);
    setSuccessMsg(`Simulated OTP Sent: ${randomOtp}`);
    setTimeout(() => setSuccessMsg(""), 6000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (selectedRole === "CITIZEN") {
      if (!emailOrPhone) {
        setErrorMsg("Please fill in your contact identifier.");
        return;
      }
      if (isLogin && !otpSent) {
        handleSendOtp();
        return;
      }
      if (isLogin && otpCode !== otpSimulated && (!isDev || otpCode !== "123456")) {
        setErrorMsg("Invalid OTP verification code. Try the simulated code above!");
        return;
      }

      const displayUsername = name || emailOrPhone.split("@")[0] || "Citizen User";
      onLogin("CITIZEN", displayUsername, emailOrPhone);
    } 

    else if (selectedRole === "COMPANY_ADMIN") {
      if (isLogin) {
        // Authenticating into an existing company
        const selectedCo = companies.find(c => c.id === companyId);
        if (!emailOrPhone || !password) {
          setErrorMsg("Please fill in all email and password credentials.");
          return;
        }
        onLogin("COMPANY_ADMIN", "Company Representative", emailOrPhone, companyId);
      } else {
        // Registering a new Company + Admin User
        if (!newCompanyName || !cinNumber || !gstNumber || !companyDomain || !emailOrPhone || !password) {
          setErrorMsg("Please complete all corporate registration fields.");
          return;
        }
        
        // Register the company in App.tsx memory
        onRegisterCompany({
          name: newCompanyName,
          cin: cinNumber,
          gst: gstNumber,
          domain: companyDomain,
          tagline: companyTagline || "Verified Enterprise Sourced Partner",
          description: companyDescription || "Voluntary corporate registry participant."
        });

        setSuccessMsg("Corporate credentials submitted successfully! You can now log in.");
        setIsLogin(true);
      }
    } 

    else if (selectedRole === "SYSTEM_ADMIN") {
      if (!emailOrPhone || !password) {
        setErrorMsg("Administrator node authentication credentials are required.");
        return;
      }
      if (adminPasscode !== "ADMIN123" && adminPasscode !== "") {
        setErrorMsg("Invalid Government Security Clearance Key.");
        return;
      }

      onLogin("SYSTEM_ADMIN", "Lead Security Auditor", emailOrPhone);
    }
  };

  const roleConfigs = {
    CITIZEN: {
      color: "emerald",
      title: "Citizen Shield",
      desc: "Instant telecom, recruiter, and web domain lookups to screen spam and fraud",
      bgColor: "bg-emerald-50 text-emerald-800 border-emerald-200",
      accentBg: "bg-emerald-600 hover:bg-emerald-700",
      icon: User
    },
    COMPANY_ADMIN: {
      color: "blue",
      title: "Company Portal",
      desc: "Voluntarily register corporate domains, official support lines, and HR reps",
      bgColor: "bg-blue-50 text-blue-800 border-blue-200",
      accentBg: "bg-blue-600 hover:bg-blue-700",
      icon: Building2
    },
    SYSTEM_ADMIN: {
      color: "amber",
      title: "Admin System",
      desc: "Triage incident alerts, blacklist confirmed fraudsters, and audit applications",
      bgColor: "bg-amber-50 text-amber-800 border-amber-200",
      accentBg: "bg-amber-600 hover:bg-amber-700",
      icon: ShieldAlert
    }
  };

  return (
    <>
      {/* Sandbox Warning Banner */}
      {isDev && (
        <div className="bg-amber-500 text-slate-950 font-sans font-bold text-xs text-center py-2 px-4 shadow-md flex items-center justify-center gap-2 relative z-50 w-full">
          <ShieldAlert className="h-4 w-4 shrink-0 animate-pulse text-slate-950" />
          <span>DEVELOPMENT MODE: Sandbox Environment Active</span>
        </div>
      )}
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans" id="auth-flow-container">
      
      {/* Decorative Background Glows */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl relative z-10">
        {/* Main Logo & Title */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl mb-4">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            National Verified Registry
          </h2>
          <p className="mt-1.5 text-slate-400 text-sm font-medium tracking-wide uppercase">
            TrustVerify Central Gatekeeper Node
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="bg-slate-800/80 backdrop-blur-md py-8 px-6 sm:px-10 border border-slate-700/60 rounded-3xl shadow-2xl space-y-6">
          
          {/* Tabs: Login / Sign Up */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => { setIsLogin(true); setErrorMsg(""); setSuccessMsg(""); }}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${isLogin ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              Sign In to Active Profile
            </button>
            <button
              onClick={() => { setIsLogin(false); setErrorMsg(""); setSuccessMsg(""); }}
              disabled={selectedRole === "SYSTEM_ADMIN"}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all disabled:opacity-30 ${!isLogin ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              Request Registry Entry
            </button>
          </div>

          {/* Role selection Cards */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
              1. Choose Access Clearance Role:
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(Object.keys(roleConfigs) as Array<keyof typeof roleConfigs>).map((role) => {
                const config = roleConfigs[role];
                const Icon = config.icon;
                const isSelected = selectedRole === role;
                
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role);
                      setErrorMsg("");
                      setSuccessMsg("");
                      if (role === "SYSTEM_ADMIN") setIsLogin(true);
                    }}
                    className={`p-3 rounded-xl border transition-all text-left flex flex-col items-center justify-center text-center gap-1.5 ${
                      isSelected 
                        ? role === "CITIZEN" 
                          ? "bg-emerald-950/40 border-emerald-500 text-emerald-400" 
                          : role === "COMPANY_ADMIN"
                            ? "bg-blue-950/40 border-blue-500 text-blue-400"
                            : "bg-amber-950/40 border-amber-500 text-amber-400"
                        : "bg-slate-900/60 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="text-xs font-bold font-sans tracking-tight leading-none">{config.title}</span>
                  </button>
                );
              })}
            </div>
            {/* Selected Role Subtitle */}
            <p className="text-[11px] text-slate-400 mt-2 font-medium italic text-center">
              "{roleConfigs[selectedRole].desc}"
            </p>
          </div>

          <hr className="border-slate-700/50" />

          {/* Active Info / Success / Error Messages */}
          {errorMsg && (
            <div className="p-3 bg-red-950/30 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold leading-relaxed">
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold leading-relaxed font-mono">
              🟢 {successMsg}
            </div>
          )}

          {/* Main Credentials Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            
            {/* REGISTER: Corporate Info (Company Admin Only) */}
            {!isLogin && selectedRole === "COMPANY_ADMIN" && (
              <div className="space-y-4 bg-slate-900/40 p-3.5 border border-slate-700 rounded-xl">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-blue-400" />
                  <span>Company Incorporation Details</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 font-mono mb-1">Company legal Name</label>
                    <input
                      type="text"
                      required
                      value={newCompanyName}
                      onChange={(e) => setNewCompanyName(e.target.value)}
                      placeholder="e.g. Jio Infocomm Ltd"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 font-mono mb-1">Corporate Web Domain</label>
                    <input
                      type="text"
                      required
                      value={companyDomain}
                      onChange={(e) => setCompanyDomain(e.target.value)}
                      placeholder="e.g. jio.com"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-white placeholder-slate-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 font-mono mb-1">CIN (Incorp Number)</label>
                    <input
                      type="text"
                      required
                      value={cinNumber}
                      onChange={(e) => setCinNumber(e.target.value)}
                      placeholder="e.g. U72200MH2015PTC265142"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-white placeholder-slate-500 focus:outline-none font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 font-mono mb-1">GST Registration</label>
                    <input
                      type="text"
                      required
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      placeholder="e.g. 27AAACA1234A1Z5"
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-white placeholder-slate-500 focus:outline-none font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono mb-1">Company Tagline (Optional)</label>
                  <input
                    type="text"
                    value={companyTagline}
                    onChange={(e) => setCompanyTagline(e.target.value)}
                    placeholder="e.g. India's digital gateway partner"
                    className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Standard User / Admin Fields */}
            <div className="space-y-3">
              {/* Name field (for Citizen register or Admin profile labeling) */}
              {!isLogin && selectedRole === "CITIZEN" && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Full Citizen Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rohit Deshmukh"
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none"
                    />
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  </div>
                </div>
              )}

              {/* Company Selection (For Company Admin Login only) */}
              {isLogin && selectedRole === "COMPANY_ADMIN" && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Select Registered Company</label>
                  <div className="relative">
                    <select
                      value={companyId}
                      onChange={(e) => setCompanyId(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white focus:outline-none appearance-none cursor-pointer"
                    >
                      {companies.map(co => (
                        <option key={co.id} value={co.id}>
                          {co.name} ({co.domain})
                        </option>
                      ))}
                    </select>
                    <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  </div>
                </div>
              )}

              {/* Login identifier: Email or Phone */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">
                  {selectedRole === "CITIZEN" ? "Mobile Number or Email Address" : "Staff Email Address"}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder={
                      selectedRole === "CITIZEN" ? "e.g. +91 99887 76655 or rohit@gmail.com" :
                      selectedRole === "COMPANY_ADMIN" ? "e.g. careers@abctech.com" :
                      "e.g. admin@gov.in"
                    }
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none font-mono"
                  />
                  {selectedRole === "CITIZEN" && !emailOrPhone.includes("@") ? (
                    <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  ) : (
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  )}
                </div>
              </div>

              {/* Password or OTP */}
              {selectedRole !== "CITIZEN" ? (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1">Account Secure Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none"
                    />
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  </div>
                </div>
              ) : (
                isLogin && otpSent && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Simulated OTP Verification Code</label>
                      {isDev && (
                        <button
                          type="button"
                          onClick={() => setOtpCode("123456")}
                          className="text-[10px] font-bold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 font-mono cursor-pointer"
                          id="mock-otp-button"
                        >
                          <Sparkles className="h-3 w-3 animate-pulse" />
                          <span>Mock OTP (123456)</span>
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="e.g. 159385"
                        className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none font-mono tracking-widest text-center text-sm"
                      />
                      <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    </div>
                  </motion.div>
                )
              )}

              {/* SYSTEM ADMIN: Government security clearance code */}
              {selectedRole === "SYSTEM_ADMIN" && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Lock className="h-3 w-3 text-amber-500" />
                    <span>Government Audit Passcode</span>
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      placeholder="Leave blank or type 'ADMIN123'"
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none font-mono"
                    />
                    <Key className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono mt-1 block">Audit access bypass key: <strong>ADMIN123</strong></span>
                </div>
              )}
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              className={`w-full py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 text-white shadow-md ${
                selectedRole === "CITIZEN" 
                  ? "bg-emerald-600 hover:bg-emerald-700" 
                  : selectedRole === "COMPANY_ADMIN"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              <span>
                {selectedRole === "CITIZEN" && isLogin && !otpSent 
                  ? "Send Simulated One-Time PIN" 
                  : isLogin 
                    ? `Sign In as ${roleConfigs[selectedRole].title}` 
                    : `Submit ${roleConfigs[selectedRole].title} Application`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Bypass / Context Switch instructions */}
          <div className="bg-slate-900/40 p-3.5 border border-slate-700/80 rounded-2xl text-[10px] text-slate-400 leading-relaxed font-mono">
            <div className="font-bold text-slate-300 uppercase mb-1 flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-yellow-400" />
              <span>Sandbox Developer Quick Access:</span>
            </div>
            <span>You can log in to preloaded mock accounts immediately:</span>
            <ul className="mt-1 space-y-0.5 list-disc list-inside text-slate-500">
              <li>Citizen: Any mobile, e.g. <strong className="text-slate-400">+919988776655</strong></li>
              <li>Company Admin: <strong className="text-slate-400">careers@abctech.com</strong> (ABC Tech)</li>
              <li>System Admin: <strong className="text-slate-400">admin@gov.in</strong> (passcode: <strong className="text-slate-400">ADMIN123</strong>)</li>
            </ul>
          </div>

        </div>
      </div>
    </div>
    </>
  );
}
