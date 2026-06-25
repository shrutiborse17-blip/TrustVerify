export enum UserRole {
  Citizen = "CITIZEN",
  CompanyAdmin = "COMPANY_ADMIN",
  SystemAdmin = "SYSTEM_ADMIN",
}

export enum TrustBadge {
  None = "NONE",
  Silver = "SILVER",
  Gold = "GOLD",
  Platinum = "PLATINUM",
  Government = "GOVERNMENT",
}

export enum VerificationStatus {
  Pending = "PENDING",
  Approved = "APPROVED",
  Rejected = "REJECTED",
  Suspended = "SUSPENDED",
}

export enum CommType {
  Phone = "PHONE",
  Email = "EMAIL",
  WhatsApp = "WHATSAPP",
  Domain = "DOMAIN",
  Recruiter = "RECRUITER",
}

export interface RegisteredCompany {
  id: string;
  name: string;
  tagline?: string;
  description?: string;
  cin: string; // Corporate Identification Number
  gst: string; // GST Number
  domain: string;
  logoUrl?: string;
  badge: TrustBadge;
  status: VerificationStatus;
  createdAt: string;
  verifiedAt?: string;
  documentUrl?: string;
}

export interface OfficialChannel {
  id: string;
  companyId: string;
  companyName: string;
  type: CommType;
  value: string; // Phone number, email, or domain
  label: string; // e.g. "Primary HR", "Support Desk", "Official Recruiter"
  employeeName?: string; // e.g. "John Doe" (if recruiter/HR)
  department?: string; // e.g. "Talent Acquisition"
  status: VerificationStatus;
  verifiedAt?: string;
  createdAt: string;
}

export interface ScamReport {
  id: string;
  targetValue: string; // Phone, Email, Domain, Recruiter Name
  type: CommType;
  reporterName?: string;
  reporterContact?: string;
  description: string;
  scamCategory: string; // "Fake Job Offer", "OTP Scam", "Support Impersonation", etc.
  evidenceUrl?: string;
  createdAt: string;
  status: "PENDING" | "INVESTIGATED" | "BLACKLISTED" | "RESOLVED";
}

export interface SearchRecord {
  id: string;
  query: string;
  type: CommType;
  timestamp: string;
  trustScore: number;
  isVerified: boolean;
  companyName?: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface AIAnalysisResult {
  isScam: boolean;
  confidenceScore: number; // 0-100
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  findings: string[];
  recommendation: string;
  rawText: string;
}

export enum TrustCategory {
  VerifiedOrganization = "VERIFIED_ORGANIZATION",
  VerifiedIdentity = "VERIFIED_IDENTITY",
  UnknownPersonal = "UNKNOWN_PERSONAL",
  CommunityReported = "COMMUNITY_REPORTED",
  HighRisk = "HIGH_RISK",
}

export interface VerifiedIdentity {
  id: string;
  phoneNumber: string;
  firstName: string;
  lastNameInitial: string;
  isAadhaarLinked: boolean;
  createdAt: string;
}

