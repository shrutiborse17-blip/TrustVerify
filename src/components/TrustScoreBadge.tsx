import React from "react";
import { TrustBadge, VerificationStatus } from "../types/trust";
import { ShieldCheck, Award, AlertTriangle, HelpCircle, Shield, FileCheck } from "lucide-react";

interface TrustScoreBadgeProps {
  score: number;
  badge: TrustBadge;
  status: VerificationStatus;
  isBlacklisted?: boolean;
  communityReportCount?: number;
  lastVerifiedDate?: string;
}

export default function TrustScoreBadge({
  score,
  badge,
  status,
  isBlacklisted = false,
  communityReportCount = 0,
  lastVerifiedDate
}: TrustScoreBadgeProps) {
  
  // Decide overall status colors & text
  let ringColor = "border-slate-200";
  let scoreColor = "text-slate-500";
  let bannerColor = "bg-slate-100 text-slate-700 border-slate-200";
  let badgeName = "Unregistered / Unknown";
  let ratingLabel = "Unknown Trust Level";
  let desc = "This channel or entity is not voluntarily registered in the National Communication Registry. Proceed with caution.";
  let badgeIcon = <HelpCircle className="h-5 w-5" />;

  if (isBlacklisted) {
    ringColor = "border-red-500 bg-red-50";
    scoreColor = "text-red-600";
    bannerColor = "bg-red-100 text-red-800 border-red-300";
    badgeName = "High Risk / Fraud Blacklisted";
    ratingLabel = "DANGER / SCAM ALERT";
    desc = `WARNING: This number/email has been blacklisted due to verified fraud reports. DO NOT share OTPs, pay fees, or click links.`;
    badgeIcon = <AlertTriangle className="h-5 w-5 text-red-600" />;
  } else if (status === VerificationStatus.Pending) {
    ringColor = "border-amber-400 bg-amber-50";
    scoreColor = "text-amber-700";
    bannerColor = "bg-amber-100 text-amber-800 border-amber-300";
    badgeName = "Verification Pending";
    ratingLabel = "Under Active Review";
    desc = "This organization has applied for the communication registry. Records are awaiting administrator approval.";
    badgeIcon = <Shield className="h-5 w-5 text-amber-600 animate-pulse" />;
  } else if (status === VerificationStatus.Approved) {
    if (badge === TrustBadge.Silver) {
      ringColor = "border-slate-400 bg-slate-50";
      scoreColor = "text-slate-700";
      bannerColor = "bg-slate-100 text-slate-700 border-slate-300";
      badgeName = "Silver Verified Channel";
      ratingLabel = "Verified Organization";
      desc = "Basic verification. Corporate identity, GST registration, and primary domain have been successfully validated.";
      badgeIcon = <FileCheck className="h-5 w-5 text-slate-500" />;
    } else if (badge === TrustBadge.Gold) {
      ringColor = "border-yellow-500 bg-yellow-50";
      scoreColor = "text-yellow-700";
      bannerColor = "bg-yellow-100 text-yellow-800 border-yellow-300";
      badgeName = "Gold Verified Channel";
      ratingLabel = "Highly Trusted Organization";
      desc = "Advanced verification. Active HR registry, official communication lists, and executive authorization fully validated.";
      badgeIcon = <Award className="h-5 w-5 text-yellow-600" />;
    } else if (badge === TrustBadge.Platinum) {
      ringColor = "border-cyan-500 bg-cyan-50";
      scoreColor = "text-cyan-700";
      bannerColor = "bg-cyan-100 text-cyan-800 border-cyan-300";
      badgeName = "Platinum Verified Channel";
      ratingLabel = "Institution-Grade Trust";
      desc = "Maximum private sector verification. Undergoes regular security audits, direct communication integrity audits, and multi-factor tracking.";
      badgeIcon = <ShieldCheck className="h-5 w-5 text-cyan-600" />;
    } else if (badge === TrustBadge.Government) {
      ringColor = "border-emerald-600 bg-emerald-50";
      scoreColor = "text-emerald-700";
      bannerColor = "bg-emerald-100 text-emerald-800 border-emerald-300";
      badgeName = "Government Verified Channel";
      ratingLabel = "Official State Communication";
      desc = "Authenticated Government Agency or official public infrastructure system. Directly tied to municipal or union portals.";
      badgeIcon = <ShieldCheck className="h-5 w-5 text-emerald-700" />;
    }
  }

  return (
    <div className={`p-5 rounded-2xl border transition-all ${isBlacklisted ? "border-red-200 bg-red-50/20" : status === VerificationStatus.Approved ? "border-slate-200 bg-white" : "border-slate-150 bg-slate-50/50"}`}>
      <div className="flex flex-col sm:flex-row gap-5 items-center">
        {/* Trust Score Dial */}
        <div className="relative flex items-center justify-center shrink-0">
          <div className={`h-24 w-24 rounded-full border-4 ${ringColor} flex flex-col items-center justify-center shadow-sm`}>
            <span className={`text-2xl font-black font-mono tracking-tighter ${scoreColor}`}>
              {isBlacklisted ? "0" : score}
            </span>
            <span className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-wider">Trust Score</span>
          </div>
          {status === VerificationStatus.Approved && !isBlacklisted && (
            <span className="absolute -bottom-1 bg-emerald-600 text-white p-1 rounded-full text-xs shadow-md border border-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* Badge Details */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5 justify-center sm:justify-start">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${bannerColor}`}>
              {badgeIcon}
              <span>{badgeName}</span>
            </span>
            <span className="text-xs text-slate-500 font-mono font-medium self-center">
              {ratingLabel}
            </span>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed font-sans font-medium">
            {desc}
          </p>

          <div className="mt-3 flex flex-wrap gap-4 text-xs font-mono text-slate-500 justify-center sm:justify-start">
            {lastVerifiedDate && (
              <span>Last Audited: <strong className="text-slate-700">{new Date(lastVerifiedDate).toLocaleDateString()}</strong></span>
            )}
            {communityReportCount > 0 && (
              <span className={`font-bold ${isBlacklisted ? "text-red-600" : "text-amber-600"}`}>
                🚨 {communityReportCount} Citizen Incident Report{communityReportCount > 1 ? "s" : ""}
              </span>
            )}
            {!isBlacklisted && status === VerificationStatus.Approved && (
              <span className="text-emerald-600 font-bold">🟢 Safe to Communicate</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
