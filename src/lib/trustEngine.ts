import { 
  RegisteredCompany, 
  OfficialChannel, 
  ScamReport, 
  VerifiedIdentity, 
  TrustCategory, 
  TrustBadge, 
  VerificationStatus,
  CommType
} from "../types/trust";

export interface TrustEvaluation {
  category: TrustCategory;
  company?: RegisteredCompany;
  channel?: OfficialChannel;
  identity?: VerifiedIdentity;
  scamReports: ScamReport[];
  trustScore?: number; // ONLY for Category 1: Verified Organization
  reportCount: number;
  isBlacklisted: boolean;
  hasHighRiskIndicators: boolean;
  riskFindings: string[];
  explanation: string;
}

/**
 * Normalizes a communication address/number for exact matching.
 */
export function normalizeContact(value: string): string {
  return value.toLowerCase().replace(/[\s\-\+\(\)]/g, "");
}

/**
 * Evaluates the contact information against registered companies, verified identities, and reports databases.
 */
export function evaluateContact(
  query: string,
  type: CommType,
  companies: RegisteredCompany[],
  channels: OfficialChannel[],
  reports: ScamReport[],
  verifiedIdentities: VerifiedIdentity[]
): TrustEvaluation {
  const normQuery = normalizeContact(query);

  // 1. Check matching scam reports
  const matchingScams = reports.filter(r => {
    const normTarget = normalizeContact(r.targetValue);
    return normTarget === normQuery && r.type === type;
  });

  const reportCount = matchingScams.length;
  const isBlacklisted = matchingScams.some(s => s.status === "BLACKLISTED");

  // Analyze report descriptions & search query text for fraud intelligence indicators
  const queryLower = query.toLowerCase();
  const riskFindings: string[] = [];

  const checkHighRiskText = (text: string) => {
    const txt = text.toLowerCase();
    if (txt.includes("otp") || txt.includes("one-time password") || txt.includes("one time password")) {
      riskFindings.push("OTP harvesting signature detected");
    }
    if (txt.includes("phishing") || txt.includes("cloned") || txt.includes("netbanking") || txt.includes("password") || txt.includes("login link")) {
      riskFindings.push("Credential phishing link patterns");
    }
    if (txt.includes("anydesk") || txt.includes("teamviewer") || txt.includes("remote access")) {
      riskFindings.push("Remote terminal hijack prompt");
    }
    if (txt.includes("processing fee") || txt.includes("security deposit") || txt.includes("refundable deposit")) {
      riskFindings.push("Upfront payment scam demand");
    }
    if (txt.includes("telegram task") || txt.includes("youtube like") || txt.includes("prepaid task")) {
      riskFindings.push("Prepaid job liking syndicate structure");
    }
  };

  // Run intelligence scanning on the query and any reports text
  checkHighRiskText(queryLower);
  matchingScams.forEach(r => {
    checkHighRiskText(r.scamCategory);
    checkHighRiskText(r.description);
  });

  const hasHighRiskIndicators = riskFindings.length > 0;

  // 2. Check Company Registration (Category 1: Verified Organization)
  const matchChannel = channels.find(c => {
    const normVal = normalizeContact(c.value);
    return normVal === normQuery && c.type === type && c.status === VerificationStatus.Approved;
  });

  let matchedCompany: RegisteredCompany | undefined;
  if (matchChannel) {
    matchedCompany = companies.find(co => co.id === matchChannel.companyId && co.status === VerificationStatus.Approved);
  }

  // Also check direct domain match if query is a domain
  let matchedCompanyByDomain: RegisteredCompany | undefined;
  if (type === CommType.Domain) {
    matchedCompanyByDomain = companies.find(co => 
      co.domain.toLowerCase() === queryLower && co.status === VerificationStatus.Approved
    );
  }

  const finalCompany = matchedCompany || matchedCompanyByDomain;

  if (finalCompany) {
    // Determine trust score
    let trustScore = 85;
    if (finalCompany.badge === TrustBadge.Government) trustScore = 100;
    else if (finalCompany.badge === TrustBadge.Platinum) trustScore = 98;
    else if (finalCompany.badge === TrustBadge.Gold) trustScore = 96;
    else if (finalCompany.badge === TrustBadge.Silver) trustScore = 88;

    const labelStr = matchChannel ? ` (${matchChannel.label})` : "";
    const explanation = `🟢 Verified Organization: Officially certified corporate contact for ${finalCompany.name}${labelStr}. Secure cryptographic registry record.`;

    return {
      category: TrustCategory.VerifiedOrganization,
      company: finalCompany,
      channel: matchChannel,
      scamReports: matchingScams,
      trustScore,
      reportCount,
      isBlacklisted,
      hasHighRiskIndicators,
      riskFindings,
      explanation
    };
  }

  // 3. Check High Risk Markers First to override identity (Category 5: High Risk Number)
  if (isBlacklisted || reportCount >= 3 || hasHighRiskIndicators) {
    if (isBlacklisted) riskFindings.push("Explicitly blacklisted by National Security Shield");
    if (reportCount >= 3) riskFindings.push(`Corroborated by high volume of community reports (${reportCount} reports)`);

    const explanation = `🔴 High Risk: Warning! This contact is highly correlated with verified fraud reports or severe vishing signatures. Recommendation: Do not share personal information.`;

    return {
      category: TrustCategory.HighRisk,
      scamReports: matchingScams,
      reportCount,
      isBlacklisted,
      hasHighRiskIndicators: true,
      riskFindings: riskFindings.length > 0 ? riskFindings : ["Suspected financial impersonation"],
      explanation
    };
  }

  // 4. Check Verified Personal Identity (Category 2: Verified Identity)
  // Only valid if there are absolutely NO reports or blacklist entries
  const matchedIdentity = verifiedIdentities.find(id => normalizeContact(id.phoneNumber) === normQuery);
  if (matchedIdentity && reportCount === 0) {
    const explanation = `🔵 Identity Verified: Voluntarily completed identity validation. No scam or spam flags found. Registered under Citizen Verification Node.`;
    return {
      category: TrustCategory.VerifiedIdentity,
      identity: matchedIdentity,
      scamReports: [],
      reportCount: 0,
      isBlacklisted: false,
      hasHighRiskIndicators: false,
      riskFindings: [],
      explanation
    };
  }

  // 5. Check Community Reported (Category 4: Community Reported Number)
  if (reportCount > 0) {
    const explanation = `🟡 Community Reported Number: Flagged by citizens as unsolicited or spam. No corporate affiliation established. Proceed with caution.`;
    return {
      category: TrustCategory.CommunityReported,
      scamReports: matchingScams,
      reportCount,
      isBlacklisted,
      hasHighRiskIndicators,
      riskFindings,
      explanation
    };
  }

  // 6. Default to Unknown Personal (Category 3: Unknown Personal Number)
  const explanation = `⚪ Unknown Personal Number: No registry matches or community reports found. Standard handset routing. Proceed with normal caution.`;
  return {
    category: TrustCategory.UnknownPersonal,
    scamReports: [],
    reportCount: 0,
    isBlacklisted: false,
    hasHighRiskIndicators: false,
    riskFindings: [],
    explanation
  };
}
