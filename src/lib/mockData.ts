import { 
  RegisteredCompany, 
  OfficialChannel, 
  ScamReport, 
  TrustBadge, 
  VerificationStatus, 
  CommType,
  AuditLog,
  VerifiedIdentity
} from "../types/trust";

export const INITIAL_COMPANIES: RegisteredCompany[] = [
  {
    id: "co-1",
    name: "ABC Technologies",
    tagline: "Global Digital Solutions Partner",
    description: "ABC Technologies is a leading software consultancy specializing in enterprise AI solutions.",
    cin: "U72200MH2015PTC265142",
    gst: "27AAACA1234A1Z5",
    domain: "abctech.com",
    badge: TrustBadge.Gold,
    status: VerificationStatus.Approved,
    createdAt: "2026-01-10T10:00:00Z",
    verifiedAt: "2026-01-15T14:30:00Z"
  },
  {
    id: "co-2",
    name: "HDFC Bank Ltd",
    tagline: "We understand your world",
    description: "HDFC Bank is one of India's leading private banks, serving millions of accounts.",
    cin: "L65190MH1994PLC080646",
    gst: "27AAACH1122D2Z1",
    domain: "hdfcbank.com",
    badge: TrustBadge.Platinum,
    status: VerificationStatus.Approved,
    createdAt: "2026-02-01T09:00:00Z",
    verifiedAt: "2026-02-05T11:20:00Z"
  },
  {
    id: "co-3",
    name: "Govt National e-Portal",
    tagline: "Citizen Services Unified Portal",
    description: "Official unified services portal operated by the National Informatics Centre.",
    cin: "GOVT-IN-NIC-1029",
    gst: "GOV-00-EXEMPT-01",
    domain: "india.gov.in",
    badge: TrustBadge.Government,
    status: VerificationStatus.Approved,
    createdAt: "2026-01-01T00:00:00Z",
    verifiedAt: "2026-01-02T00:00:00Z"
  },
  {
    id: "co-4",
    name: "Future Spark Internships",
    tagline: "Guaranteed Placements for Youth",
    description: "A startup providing high-growth internships for students worldwide.",
    cin: "U80903KA2024PTC188201",
    gst: "29AAACF9876Q2Z9",
    domain: "futuresparkinternships.co.in",
    badge: TrustBadge.Silver,
    status: VerificationStatus.Pending,
    createdAt: "2026-06-20T12:00:00Z"
  }
];

export const INITIAL_CHANNELS: OfficialChannel[] = [
  // ABC Tech Approved Channels
  {
    id: "ch-1",
    companyId: "co-1",
    companyName: "ABC Technologies",
    type: CommType.Phone,
    value: "+919876543210",
    label: "Lead HR Recruiter Desk",
    employeeName: "Aditi Sharma",
    department: "Talent Acquisition Team",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-01-15T14:30:00Z",
    createdAt: "2026-01-10T10:15:00Z"
  },
  {
    id: "ch-2",
    companyId: "co-1",
    companyName: "ABC Technologies",
    type: CommType.Email,
    value: "careers@abctech.com",
    label: "Official Recruitment Inbox",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-01-15T14:30:00Z",
    createdAt: "2026-01-10T10:20:00Z"
  },
  {
    id: "ch-3",
    companyId: "co-1",
    companyName: "ABC Technologies",
    type: CommType.WhatsApp,
    value: "+919876543211",
    label: "Official Recruiter Chatbot",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-01-18T10:00:00Z",
    createdAt: "2026-01-17T11:00:00Z"
  },
  {
    id: "ch-4",
    companyId: "co-1",
    companyName: "ABC Technologies",
    type: CommType.Domain,
    value: "abctech.com",
    label: "Primary Web Domain",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-01-15T14:30:00Z",
    createdAt: "2026-01-10T10:00:00Z"
  },

  // HDFC Bank Approved Channels
  {
    id: "ch-5",
    companyId: "co-2",
    companyName: "HDFC Bank Ltd",
    type: CommType.Phone,
    value: "+912261606161",
    label: "Official Customer Support",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-02-05T11:20:00Z",
    createdAt: "2026-02-01T09:10:00Z"
  },
  {
    id: "ch-6",
    companyId: "co-2",
    companyName: "HDFC Bank Ltd",
    type: CommType.Email,
    value: "alerts@hdfcbank.net",
    label: "Transactional Alerts Portal",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-02-05T11:20:00Z",
    createdAt: "2026-02-01T09:15:00Z"
  },
  {
    id: "ch-7",
    companyId: "co-2",
    companyName: "HDFC Bank Ltd",
    type: CommType.WhatsApp,
    value: "+917030070300",
    label: "HDFC Bank Banking Chatbot",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-02-06T15:00:00Z",
    createdAt: "2026-02-05T09:00:00Z"
  },

  // Government Approved Channels
  {
    id: "ch-8",
    companyId: "co-3",
    companyName: "Govt National e-Portal",
    type: CommType.Domain,
    value: "india.gov.in",
    label: "National Portal Primary Domain",
    status: VerificationStatus.Approved,
    verifiedAt: "2026-01-02T00:00:00Z",
    createdAt: "2026-01-01T00:00:00Z"
  },

  // Future Spark Internships Pending Channels
  {
    id: "ch-9",
    companyId: "co-4",
    companyName: "Future Spark Internships",
    type: CommType.Phone,
    value: "+919988776655",
    label: "Placement Cell Manager",
    employeeName: "Rajesh Kumar",
    department: "Admissions & Placements",
    status: VerificationStatus.Pending,
    createdAt: "2026-06-20T12:05:00Z"
  },
  {
    id: "ch-10",
    companyId: "co-4",
    companyName: "Future Spark Internships",
    type: CommType.Email,
    value: "verify@futuresparkinternships.co.in",
    label: "Internship Verification Office",
    status: VerificationStatus.Pending,
    createdAt: "2026-06-20T12:10:00Z"
  }
];

export const INITIAL_REPORTS: ScamReport[] = [
  {
    id: "rep-1",
    targetValue: "+918889991111",
    type: CommType.Phone,
    reporterName: "Rohit Deshmukh",
    reporterContact: "+919833445566",
    description: "Received a WhatsApp call from this number claiming to be ABC Tech Recruiter, asking for a Rs. 5000 'processing fee' for an internship offer letter. Highly suspicious.",
    scamCategory: "Fake Internship Offer",
    createdAt: "2026-06-23T14:20:00Z",
    status: "BLACKLISTED"
  },
  {
    id: "rep-2",
    targetValue: "hdfc-verification-process.support-banking.biz",
    type: CommType.Domain,
    reporterName: "Savita Sen",
    reporterContact: "savita.sen@gmail.com",
    description: "Received an SMS stating 'HDFC Account suspended. Click to update KYC immediately'. Visited the URL and it was a cloned login portal asking for Netbanking password and OTP.",
    scamCategory: "OTP & Phishing Scam",
    createdAt: "2026-06-24T09:15:00Z",
    status: "BLACKLISTED"
  },
  {
    id: "rep-3",
    targetValue: "+919900990099",
    type: CommType.Phone,
    reporterName: "Aman Varma",
    reporterContact: "+919122334455",
    description: "Received an SMS warning about urgent bill pending, warning about power cut. Called back and they asked to download AnyDesk app to verify transaction.",
    scamCategory: "Support Impersonation",
    createdAt: "2026-06-25T01:00:00Z",
    status: "PENDING"
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "aud-1",
    actor: "Admin (S. Sen)",
    action: "APPROVE_COMPANY",
    details: "Approved ABC Technologies (co-1) with Gold Trust Badge",
    timestamp: "2026-01-15T14:30:00Z"
  },
  {
    id: "aud-2",
    actor: "Admin (S. Sen)",
    action: "APPROVE_COMPANY",
    details: "Approved HDFC Bank Ltd (co-2) with Platinum Trust Badge",
    timestamp: "2026-02-05T11:20:00Z"
  },
  {
    id: "aud-3",
    actor: "Admin (System)",
    action: "BLACKLIST_NUMBER",
    details: "Auto-blacklisted +918889991111 based on corroborated user reports.",
    timestamp: "2026-06-24T18:00:00Z"
  }
];

export const INITIAL_IDENTITIES: VerifiedIdentity[] = [
  {
    id: "id-1",
    phoneNumber: "+919000000000",
    firstName: "Rohan",
    lastNameInitial: "S",
    isAadhaarLinked: true,
    createdAt: "2026-03-01T10:00:00Z"
  },
  {
    id: "id-2",
    phoneNumber: "+919876544444",
    firstName: "Priya",
    lastNameInitial: "M",
    isAadhaarLinked: true,
    createdAt: "2026-04-12T15:30:00Z"
  }
];

