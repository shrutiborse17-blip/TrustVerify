import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Phone, 
  PhoneCall, 
  ShieldCheck, 
  AlertTriangle, 
  X, 
  CheckCircle2, 
  MessageSquare,
  Volume2,
  VolumeX,
  User,
  Shield,
  HelpCircle,
  Clock,
  Sparkles,
  Info
} from "lucide-react";
import { 
  RegisteredCompany, 
  OfficialChannel, 
  ScamReport, 
  CommType, 
  TrustBadge, 
  VerificationStatus,
  VerifiedIdentity,
  TrustCategory
} from "../types/trust";
import { evaluateContact, TrustEvaluation } from "../lib/trustEngine";

interface IncomingCallOverlayProps {
  companies: RegisteredCompany[];
  channels: OfficialChannel[];
  reports: ScamReport[];
  verifiedIdentities: VerifiedIdentity[];
  onReportScam: (report: Omit<ScamReport, "id" | "createdAt" | "status">) => void;
  onAddAuditLog: (actor: string, action: string, details: string) => void;
}

interface SimulatedCall {
  phoneNumber: string;
  callerName: string;
  source: "VISIBILITY_CHANGE" | "NATIVE_EVENT" | "MANUAL";
  evaluation: TrustEvaluation;
}

export default function IncomingCallOverlay({
  companies,
  channels,
  reports,
  verifiedIdentities,
  onReportScam,
  onAddAuditLog
}: IncomingCallOverlayProps) {
  const location = useLocation();
  const isSimulatorActive = location.pathname === "/citizen" || location.pathname === "/citizen/call-simulator";

  const [activeCall, setActiveCall] = useState<SimulatedCall | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showNotificationToast, setShowNotificationToast] = useState<string | null>(null);

  // Auto-close active call if simulator becomes inactive
  useEffect(() => {
    if (!isSimulatorActive && activeCall) {
      setActiveCall(null);
      setIsAnswered(false);
    }
  }, [isSimulatorActive, activeCall]);

  // Background ringtone simulator (using Web Audio API to synthesize a subtle telephone ring)
  useEffect(() => {
    if (activeCall && !isAnswered && !isMuted) {
      let audioCtx: AudioContext | null = null;
      let intervalId: any = null;

      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtx = new AudioContextClass();
        
        const playRingSequence = () => {
          if (!audioCtx || audioCtx.state === "closed") return;
          
          // Ring consists of two tones played together (440Hz and 480Hz) to mimic US/India ringback tone
          const osc1 = audioCtx.createOscillator();
          const osc2 = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          
          osc1.frequency.setValueAtTime(440, audioCtx.currentTime);
          osc2.frequency.setValueAtTime(480, audioCtx.currentTime);
          
          // Low volume to be non-intrusive
          gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 0.1);
          gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime + 1.2);
          gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.3);
          
          osc1.connect(gainNode);
          osc2.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          
          osc1.start();
          osc2.start();
          
          osc1.stop(audioCtx.currentTime + 1.5);
          osc2.stop(audioCtx.currentTime + 1.5);
        };

        // Play immediately
        playRingSequence();
        // Repeat every 3 seconds
        intervalId = setInterval(playRingSequence, 3000);
      } catch (err) {
        console.warn("Web Audio API not supported or blocked by user gesture:", err);
      }

      return () => {
        if (intervalId) clearInterval(intervalId);
        if (audioCtx) {
          audioCtx.close().catch(() => {});
        }
      };
    }
  }, [activeCall, isAnswered, isMuted]);

  // Call duration counter once answered
  useEffect(() => {
    let timerId: any = null;
    if (isAnswered) {
      timerId = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isAnswered]);

  // Main generator to build a simulated call object
  const triggerSimulatedCall = (
    phoneNumber: string, 
    source: "VISIBILITY_CHANGE" | "NATIVE_EVENT" | "MANUAL",
    customName?: string
  ) => {
    const evaluation = evaluateContact(
      phoneNumber,
      CommType.Phone,
      companies,
      channels,
      reports,
      verifiedIdentities
    );

    let callerName = customName || "Unknown Caller";
    if (evaluation.category === TrustCategory.VerifiedOrganization && evaluation.company) {
      callerName = evaluation.channel?.employeeName || `${evaluation.company.name} Official`;
    } else if (evaluation.category === TrustCategory.VerifiedIdentity && evaluation.identity) {
      callerName = `${evaluation.identity.firstName} ${evaluation.identity.lastNameInitial}.`;
    } else if (evaluation.category === TrustCategory.HighRisk) {
      callerName = customName || "Suspected Fraud / Spam";
    }

    const newCall: SimulatedCall = {
      phoneNumber,
      callerName,
      source,
      evaluation
    };

    setActiveCall(newCall);
    setIsAnswered(false);

    // Notify user of trigger context
    let toastMsg = "";
    if (source === "VISIBILITY_CHANGE") {
      toastMsg = `🔄 Interception Triggered: Tab Focus Restored (Visibility Change)`;
    } else if (source === "NATIVE_EVENT") {
      toastMsg = `⚡ Interception Triggered: System Native Event Intercepted`;
    } else {
      toastMsg = `📱 Interception Triggered: User Simulator Command`;
    }
    setShowNotificationToast(toastMsg);
    setTimeout(() => setShowNotificationToast(null), 5000);

    onAddAuditLog(
      "TrustVerify Interceptor",
      "INTERCEPT_CALL",
      `Intercepted incoming call from ${phoneNumber}. Classified as: ${evaluation.category}`
    );
  };

  // 1. Subscribe to visibility change
  useEffect(() => {
    if (!isSimulatorActive) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        // Prevent spamming triggers by checking if a call is already active
        if (activeCall) return;

        // Randomly choose a preset scenario to simulate background telemetry
        const scenarios = [
          { num: "+91 8889991111", name: "Job Task Handler" }, // Scammer (High Risk)
          { num: "+91 98765 43210", name: "Aditi Sharma" }, // ABC Recruiter (Verified)
          { num: "+91 2261606161", name: "HDFC Support" }, // HDFC Bank (Verified)
          { num: "+91 90000 00000", name: "Rohan S" }, // Identity Verified
          { num: "+91 91234 56789", name: "Ramesh Kumar" }  // Unregistered (Unknown Personal)
        ];

        // Pick a scenario
        const picked = scenarios[Math.floor(Math.random() * scenarios.length)];
        
        // Trigger with a 1.2s delay for organic UX feel when user returns to tab
        const timeoutId = setTimeout(() => {
          triggerSimulatedCall(picked.num, "VISIBILITY_CHANGE", picked.name);
        }, 1200);

        return () => clearTimeout(timeoutId);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activeCall, companies, channels, reports, verifiedIdentities, isSimulatorActive]);

  // 2. Subscribe to custom window system events (For remote triggering)
  useEffect(() => {
    if (!isSimulatorActive) return;

    const handleNativeEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { phoneNumber, callerName } = customEvent.detail || {};
      if (phoneNumber) {
        triggerSimulatedCall(phoneNumber, "NATIVE_EVENT", callerName);
      }
    };

    window.addEventListener("trustverify-incoming-call", handleNativeEvent);
    return () => {
      window.removeEventListener("trustverify-incoming-call", handleNativeEvent);
    };
  }, [companies, channels, reports, verifiedIdentities, isSimulatorActive]);

  // Helper to trigger manually for playground ease
  const triggerManualCall = (type: "verified" | "scam" | "spoof" | "unknown" | "identity") => {
    if (type === "verified") {
      triggerSimulatedCall("+91 98765 43210", "MANUAL", "Aditi Sharma");
    } else if (type === "scam") {
      triggerSimulatedCall("+91 8889991111", "MANUAL", "Prepaid Task Representative");
    } else if (type === "spoof") {
      triggerSimulatedCall("+91 9900990099", "MANUAL", "Impersonator Aditi");
    } else if (type === "identity") {
      triggerSimulatedCall("+91 90000 00000", "MANUAL", "Rohan S");
    } else {
      const randomPhone = `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`;
      triggerSimulatedCall(randomPhone, "MANUAL", "Unknown Handset");
    }
  };

  const handleDecline = () => {
    if (activeCall) {
      onAddAuditLog(
        "Citizen Phone",
        "DECLINE_CALL",
        `Declined incoming call from ${activeCall.phoneNumber} (${activeCall.callerName}). Category: ${activeCall.evaluation.category}`
      );
    }
    setActiveCall(null);
    setIsAnswered(false);
  };

  const handleAnswer = () => {
    setIsAnswered(true);
    if (activeCall) {
      onAddAuditLog(
        "Citizen Phone",
        "ANSWER_CALL",
        `Answered call from ${activeCall.phoneNumber} (${activeCall.callerName}). Active conversation connection established.`
      );
    }
  };

  const handleQuickReport = () => {
    if (activeCall) {
      onReportScam({
        targetValue: activeCall.phoneNumber,
        type: CommType.Phone,
        scamCategory: activeCall.evaluation.scamReports[0]?.scamCategory || "Vishing Attempt",
        description: `Automated instant blocklist filing from real-time overlay interception. Target claiming to be: ${activeCall.callerName}`,
        reporterName: "Automated Interceptor System",
        reporterContact: "Local Handset Node"
      });
      
      onAddAuditLog(
        "System Guardian",
        "AUTO_FLAG_BLACK",
        `Auto-flagged scam call from ${activeCall.phoneNumber} to community blacklist database.`
      );

      // Mutate current view so that the warning shows blacklisted instantly
      setActiveCall(prev => {
        if (!prev) return null;
        const newReports = [...reports, {
          id: "temp-scam-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
          targetValue: prev.phoneNumber,
          type: CommType.Phone,
          scamCategory: "Vishing Attempt",
          description: "Automated instant blocklist filing from real-time overlay",
          reporterName: "Automated Interceptor System",
          reporterContact: "Local Handset Node",
          createdAt: new Date().toISOString(),
          status: "BLACKLISTED" as any
        }];
        const updatedEvaluation = evaluateContact(
          prev.phoneNumber,
          CommType.Phone,
          companies,
          channels,
          newReports,
          verifiedIdentities
        );
        return {
          ...prev,
          evaluation: updatedEvaluation
        };
      });

      setShowNotificationToast("🚨 Number flagged! Pushed immediately to all National Handset Nodes.");
      setTimeout(() => setShowNotificationToast(null), 5000);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Helper styles based on Trust Category
  const getCategoryStyles = (category: TrustCategory) => {
    switch (category) {
      case TrustCategory.VerifiedOrganization:
        return {
          glow: "bg-emerald-500",
          avatarBg: "bg-emerald-950/40 border-emerald-500 text-emerald-400",
          cardBg: "bg-slate-900/90 border-emerald-500/30",
          textBadge: "text-emerald-400",
          badgeLabel: "🟢 Verified Organization",
        };
      case TrustCategory.VerifiedIdentity:
        return {
          glow: "bg-blue-500",
          avatarBg: "bg-blue-950/40 border-blue-500 text-blue-400",
          cardBg: "bg-slate-900/90 border-blue-500/30",
          textBadge: "text-blue-400",
          badgeLabel: "🔵 Identity Verified",
        };
      case TrustCategory.CommunityReported:
        return {
          glow: "bg-amber-500",
          avatarBg: "bg-amber-950/40 border-amber-500 text-amber-400",
          cardBg: "bg-amber-950/20 border-amber-500/30",
          textBadge: "text-amber-500",
          badgeLabel: "🟡 Community Reported",
        };
      case TrustCategory.HighRisk:
        return {
          glow: "bg-red-500",
          avatarBg: "bg-red-950/40 border-red-500 text-red-500",
          cardBg: "bg-red-950/20 border-red-500/30",
          textBadge: "text-red-500",
          badgeLabel: "🔴 High Risk Scam",
        };
      case TrustCategory.UnknownPersonal:
      default:
        return {
          glow: "bg-slate-500",
          avatarBg: "bg-slate-900 border-slate-700 text-slate-400",
          cardBg: "bg-slate-900/60 border-slate-800",
          textBadge: "text-slate-400",
          badgeLabel: "⚪ Unknown Personal Number",
        };
    }
  };

  const activeStyles = activeCall ? getCategoryStyles(activeCall.evaluation.category) : null;

  const getCategoryStateClass = (category: TrustCategory) => {
    switch (category) {
      case TrustCategory.VerifiedOrganization:
      case TrustCategory.VerifiedIdentity:
        return "verified state-verified";
      case TrustCategory.UnknownPersonal:
        return "unknown state-unknown";
      case TrustCategory.CommunityReported:
        return "community-reported state-community-reported";
      case TrustCategory.HighRisk:
        return "high-risk state-high-risk";
      default:
        return "";
    }
  };

  return (
    <>
      {/* 1. Global Interception Notification Toast */}
      <AnimatePresence>
        {showNotificationToast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-4 pointer-events-none"
          >
            <div className="bg-slate-900/95 backdrop-blur-md border border-indigo-500/30 px-4 py-3 rounded-2xl shadow-xl text-white text-xs font-mono font-bold flex items-center gap-3 relative overflow-hidden">
              <div className="absolute top-0 left-0 h-1 w-full bg-indigo-500"></div>
              <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg animate-pulse shrink-0">
                <Shield className="h-4 w-4" />
              </div>
              <span className="flex-1 text-slate-100">{showNotificationToast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Floating Dev Control Panel (In the bottom-right corner of the viewport) */}
      {isSimulatorActive && (
        <div className="fixed bottom-4 right-4 z-40 hidden sm:block animate-fade-in">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-3 rounded-2xl shadow-2xl space-y-2 max-w-xs text-xs">
            <div className="flex items-center justify-between text-[10px] uppercase font-mono font-bold text-indigo-400 pb-1.5 border-b border-slate-800">
              <span className="flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-indigo-400" />
                <span>Telemetry Intercept controller</span>
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              Test the overlay! It also triggers automatically when you minimize or switch tabs and return.
            </p>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                onClick={() => triggerManualCall("verified")}
                className="py-1 px-1.5 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/20 text-emerald-400 font-bold rounded-lg text-[9px] transition-all"
              >
                🟢 Verified Org
              </button>
              <button
                onClick={() => triggerManualCall("identity")}
                className="py-1 px-1.5 bg-blue-950/40 hover:bg-blue-900/50 border border-blue-500/20 text-blue-400 font-bold rounded-lg text-[9px] transition-all"
              >
                🔵 Verified ID
              </button>
              <button
                onClick={() => triggerManualCall("scam")}
                className="py-1 px-1.5 bg-red-950/40 hover:bg-red-900/50 border border-red-500/20 text-red-400 font-bold rounded-lg text-[9px] transition-all"
              >
                🔴 High Risk
              </button>
              <button
                onClick={() => triggerManualCall("spoof")}
                className="py-1 px-1.5 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/20 text-amber-400 font-bold rounded-lg text-[9px] transition-all"
              >
                ⚠️ Reported
              </button>
              <button
                onClick={() => triggerManualCall("unknown")}
                className="py-1 px-1.5 col-span-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold rounded-lg text-[9px] transition-all"
              >
                ⚪ Unknown Call
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. The Interactive Incoming Call overlay HUD */}
      <AnimatePresence>
        {activeCall && activeStyles && (
          <motion.div
            initial={{ opacity: 0, y: -150, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -100, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`incoming-call-overlay ${getCategoryStateClass(activeCall.evaluation.category)} fixed top-6 left-1/2 -translate-x-1/2 md:top-8 md:right-6 md:left-auto md:-translate-x-0 z-[90] w-full max-w-sm px-4`}
            id="trustverify-call-overlay"
          >
            <div className="bg-slate-950 text-white rounded-3xl border-2 border-slate-800 shadow-2xl p-5 space-y-4 overflow-hidden relative">
              {/* Symmetrical glowing backdrop matching security level */}
              <div className={`absolute top-0 right-0 h-40 w-40 rounded-full blur-3xl opacity-20 pointer-events-none -mr-10 -mt-10 ${activeStyles.glow}`}></div>

              {/* Header: Simulation details & Mute */}
              <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-wider text-slate-500 relative z-10 border-b border-slate-900 pb-2">
                <span className="flex items-center gap-1 text-slate-400 font-bold">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{isAnswered ? "Connected Line" : "Incoming Interception"}</span>
                </span>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
                    title={isMuted ? "Unmute ringtone simulator" : "Mute ringtone simulator"}
                  >
                    {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={handleDecline}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Caller Meta & Avatar */}
              <div className="text-center space-y-1 py-1 relative z-10">
                <div className={`mx-auto h-14 w-14 rounded-full flex items-center justify-center border-2 shadow-inner transition-all duration-300 ${
                  isAnswered ? "animate-pulse" : "animate-bounce"
                } ${activeStyles.avatarBg}`}>
                  <PhoneCall className="h-6 w-6" />
                </div>
                
                {isAnswered ? (
                  <div className="text-emerald-500 text-xs font-mono font-bold flex items-center justify-center gap-1 mt-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>ACTIVE CALL • {formatDuration(callDuration)}</span>
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500 font-mono font-semibold tracking-wide uppercase mt-1">
                    Incoming Telephony Route...
                  </p>
                )}

                <h4 className="text-lg font-bold font-sans tracking-tight text-white mt-1">
                  {activeCall.callerName}
                </h4>
                <p className="text-sm text-slate-400 font-mono font-bold">
                  {activeCall.phoneNumber}
                </p>
              </div>

              {/* CORE FOCUS: TrustVerify Interactive Floating HUD Card */}
              <div className={`p-4 rounded-2xl border relative z-10 space-y-3 shadow-inner ${activeStyles.cardBg}`}>
                {/* Visual Status Indicator Banner */}
                <div className="flex justify-between items-center text-[9px] uppercase tracking-wider font-mono font-extrabold">
                  <span className={`flex items-center gap-1 ${activeStyles.textBadge}`}>
                    {activeStyles.badgeLabel}
                  </span>
                  
                  <span className="text-slate-500">Node V-450</span>
                </div>

                {/* Specific Warning Description Details */}
                <div className="space-y-1">
                  {activeCall.evaluation.category === TrustCategory.VerifiedOrganization && activeCall.evaluation.company && (
                    <div className="space-y-1 text-xs">
                      <div className="text-slate-300 font-medium">
                        Associated Entity: <strong className="text-white font-bold">{activeCall.evaluation.company.name}</strong>
                      </div>
                      <div className="text-[11px] text-slate-400 leading-relaxed font-sans font-medium">
                        This number belongs to the <strong className="text-slate-200">{activeCall.evaluation.channel?.department || "Corporate Relations"}</strong> department ({activeCall.evaluation.channel?.label || "Primary"}). Voluntary registry certificates are valid and authenticated.
                      </div>
                      
                      {/* Trust badges */}
                      <div className="flex items-center gap-2 pt-1.5">
                        <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-500/20 font-bold px-2 py-0.5 rounded font-mono">
                          Score: {activeCall.evaluation.trustScore}/100
                        </span>
                        <span className="text-[10px] bg-slate-850 text-slate-300 border border-slate-700 font-bold px-2 py-0.5 rounded font-mono uppercase">
                          Badge: {activeCall.evaluation.company.badge}
                        </span>
                      </div>
                    </div>
                  )}

                  {activeCall.evaluation.category === TrustCategory.VerifiedIdentity && activeCall.evaluation.identity && (
                    <div className="space-y-1 text-xs">
                      <div className="text-blue-400 font-bold uppercase tracking-tight flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Voluntary KYC Validated</span>
                      </div>
                      <div className="text-slate-300 font-medium">
                        Verified Caller: <strong className="text-white font-bold">{activeCall.callerName}</strong>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                        Handset linked to biometric Aadhaar registry. No current spam or scam complaints. Handset origin signature is verified clean.
                      </p>
                      
                      <div className="flex items-center gap-2 pt-1.5">
                        <span className="text-[10px] bg-blue-950 text-blue-400 border border-blue-500/20 font-bold px-2 py-0.5 rounded font-mono">
                          Aadhaar Linked
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono font-medium">
                          Status: Clean Personal
                        </span>
                      </div>
                    </div>
                  )}

                  {activeCall.evaluation.category === TrustCategory.UnknownPersonal && (
                    <div className="space-y-1 text-xs">
                      <div className="text-slate-400 font-bold uppercase tracking-tight flex items-center gap-1">
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>Unregistered Personal Handset</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                        No corporate registry matches or spam complaints found. Most callers are unregistered individuals. Proceed with normal standard precautions.
                      </p>
                      
                      <div className="flex items-center gap-2 pt-1.5">
                        <span className="text-[10px] text-slate-500 font-mono font-medium">
                          No reports recorded • Neutral
                        </span>
                      </div>
                    </div>
                  )}

                  {activeCall.evaluation.category === TrustCategory.CommunityReported && (
                    <div className="space-y-1 text-xs">
                      <div className="text-amber-500 font-bold uppercase tracking-tight flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 animate-pulse" />
                        <span>Spam / Unsolicited Alerts</span>
                      </div>
                      <p className="text-[11px] text-amber-200/95 font-sans leading-relaxed">
                        Flagged by <strong className="text-white">{activeCall.evaluation.reportCount} community users</strong>. Likely cold telemarketing, robotic surveys, or sales callbacks.
                      </p>
                      
                      <div className="flex items-center gap-2 pt-1.5">
                        <span className="text-[10px] bg-amber-950 text-amber-400 border border-amber-500/20 font-bold px-2 py-0.5 rounded font-mono">
                          Reports: {activeCall.evaluation.reportCount}
                        </span>
                        <span className="text-[10px] text-amber-500 font-mono font-medium">
                          Status: Caution advised
                        </span>
                      </div>
                    </div>
                  )}

                  {activeCall.evaluation.category === TrustCategory.HighRisk && (
                    <div className="space-y-1 text-xs">
                      <div className="text-red-400 font-bold uppercase tracking-tight flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 animate-bounce" />
                        <span>CRITICAL: SUSPECTED FRAUD</span>
                      </div>
                      <p className="text-[11px] text-red-300 font-sans leading-relaxed">
                        Matches confirmed fraud signatures:
                      </p>
                      <ul className="text-[10px] text-red-200 list-disc list-inside space-y-0.5 font-mono">
                        {activeCall.evaluation.riskFindings.map((finding, idx) => (
                          <li key={idx}>{finding}</li>
                        ))}
                      </ul>
                      <p className="text-[10px] text-red-400 font-bold pt-1 uppercase">
                        ⚠️ DO NOT SHARE OTPs, Bank PINs, or PASSWORDS.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Answer / Decline / Report Action Buttons */}
              <div className="grid grid-cols-1 gap-2 pt-1 relative z-10">
                {isAnswered ? (
                  /* Active Call Actions */
                  <div className="space-y-2">
                    <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl text-[11px] text-slate-400 leading-relaxed font-mono">
                      <div className="font-bold text-slate-200 uppercase mb-1 flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Live Transcript Simulation:</span>
                      </div>
                      {activeCall.evaluation.category === TrustCategory.VerifiedOrganization && activeCall.evaluation.company ? (
                        <span>"Hi there! This is {activeCall.callerName} from {activeCall.evaluation.company.name}. We are calling you to schedule your verified internship interview..."</span>
                      ) : activeCall.evaluation.category === TrustCategory.HighRisk ? (
                        <span className="text-red-400">"Sir, we need your bank OTP immediately to deposit your ₹50,000 daily task bonus. Please share now or account blocked..."</span>
                      ) : activeCall.evaluation.category === TrustCategory.CommunityReported ? (
                        <span className="text-amber-400">"Hi, is this Rohan? I'm calling about a premium credit card offer with pre-approved limits, do you have two minutes..."</span>
                      ) : activeCall.evaluation.category === TrustCategory.VerifiedIdentity ? (
                        <span>"Hello! This is {activeCall.callerName}. I saw your posting and was calling to check if the item is still available for sale..."</span>
                      ) : (
                        <span>"Hello, is this Rohit? I'm calling about a premier part-time job opportunity that can earn you steady revenue. Let me send you a Telegram link..."</span>
                      )}
                    </div>

                    <button
                      onClick={handleDecline}
                      className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                    >
                      <X className="h-4 w-4" />
                      <span>Decline & Terminate Line</span>
                    </button>
                  </div>
                ) : (
                  /* Incoming Call Initial Choices */
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleDecline}
                        className="py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                      >
                        <X className="h-4 w-4" />
                        <span>Decline Call</span>
                      </button>
                      <button
                        onClick={handleAnswer}
                        className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                      >
                        <Phone className="h-4 w-4" />
                        <span>Answer Call</span>
                      </button>
                    </div>

                    {/* Quick Community Shield Block action (only relevant if not verified safe) */}
                    {activeCall.evaluation.category !== TrustCategory.VerifiedOrganization && (
                      <button
                        onClick={handleQuickReport}
                        className={`w-full py-2 border font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all ${
                          activeCall.evaluation.category === TrustCategory.HighRisk && activeCall.evaluation.isBlacklisted
                            ? "bg-slate-900 border-red-500/20 text-red-400 cursor-not-allowed" 
                            : "bg-red-950/20 hover:bg-red-950/40 border-red-500/30 text-red-400"
                        }`}
                        disabled={activeCall.evaluation.category === TrustCategory.HighRisk && activeCall.evaluation.isBlacklisted}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>
                          {activeCall.evaluation.category === TrustCategory.HighRisk && activeCall.evaluation.isBlacklisted
                            ? "Confirmed Malicious & Blacklisted" 
                            : "⚠️ Shield Alert: Report & Flag Scammer"}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
