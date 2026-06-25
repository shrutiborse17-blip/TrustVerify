import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { 
  INITIAL_COMPANIES, 
  INITIAL_CHANNELS, 
  INITIAL_REPORTS, 
  INITIAL_AUDIT_LOGS,
  INITIAL_IDENTITIES
} from "./lib/mockData";
import { 
  RegisteredCompany, 
  OfficialChannel, 
  ScamReport, 
  AuditLog, 
  VerificationStatus, 
  TrustBadge, 
  SearchRecord,
  CommType,
  VerifiedIdentity
} from "./types/trust";
import Layout from "./components/Layout";
import CitizenPortal from "./pages/CitizenPortal";
import CompanyPortal from "./pages/CompanyPortal";
import AdminPortal from "./pages/AdminPortal";
import Auth from "./components/Auth";
import IncomingCallOverlay from "./components/IncomingCallOverlay";

interface ProtectedRouteProps {
  allowedRoles: Array<"CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN">;
  currentRole: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN";
  children: React.ReactNode;
}

function ProtectedRoute({ allowedRoles, currentRole, children }: ProtectedRouteProps) {
  if (!allowedRoles.includes(currentRole)) {
    if (currentRole === "COMPANY_ADMIN") {
      return <Navigate to="/company" replace />;
    } else if (currentRole === "SYSTEM_ADMIN") {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/citizen" replace />;
    }
  }
  return <>{children}</>;
}

export default function App() {
  // Global Simulation Databases (Stateful)
  const [companies, setCompanies] = useState<RegisteredCompany[]>(INITIAL_COMPANIES);
  const [channels, setChannels] = useState<OfficialChannel[]>(INITIAL_CHANNELS);
  const [reports, setReports] = useState<ScamReport[]>(INITIAL_REPORTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [verifiedIdentities, setVerifiedIdentities] = useState<VerifiedIdentity[]>(INITIAL_IDENTITIES);
  
  // Local Citizen Search history
  const [searchHistory, setSearchHistory] = useState<SearchRecord[]>([]);

  // Simulation role tracking (CITIZEN, COMPANY_ADMIN, SYSTEM_ADMIN)
  const [userRole, setUserRole] = useState<"CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN">("CITIZEN");

  // User Session state (Defaults to a demo user so that it's initially logged in for immediate utility)
  const [currentUser, setCurrentUser] = useState<{
    role: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN";
    username: string;
    emailOrPhone: string;
    companyId?: string;
  } | null>({
    role: "CITIZEN",
    username: "Demo Citizen",
    emailOrPhone: "+919988776655"
  });

  // State Mutators & Handlers
  const addAuditLog = (actor: string, action: string, details: string) => {
    const newLog: AuditLog = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
      actor,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleLogin = (
    role: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN",
    username: string,
    emailOrPhone: string,
    companyId?: string
  ) => {
    setCurrentUser({ role, username, emailOrPhone, companyId });
    setUserRole(role);
    addAuditLog(
      `System Auth`,
      "USER_SIGN_IN",
      `${username} (${emailOrPhone}) authenticated as ${role} clearance role.`
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    addAuditLog(
      "System Auth",
      "USER_SIGN_OUT",
      "Terminated active gatekeeper session."
    );
  };

  const handleRegisterCompany = (newCo: Omit<RegisteredCompany, "id" | "badge" | "status" | "createdAt">) => {
    const companyWithMetadata: RegisteredCompany = {
      ...newCo,
      id: "co-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
      status: VerificationStatus.Pending,
      badge: TrustBadge.None,
      createdAt: new Date().toISOString()
    };
    setCompanies(prev => [...prev, companyWithMetadata]);
    addAuditLog(
      "Corporate Registrant",
      "REGISTER_COMPANY",
      `Submitted incorporation request for ${newCo.name} (CIN: ${newCo.cin})`
    );
  };

  const handleRegisterIdentity = (firstName: string, lastNameInitial: string, phoneNumber: string) => {
    const newId: VerifiedIdentity = {
      id: "id-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
      phoneNumber,
      firstName,
      lastNameInitial,
      isAadhaarLinked: true,
      createdAt: new Date().toISOString()
    };
    setVerifiedIdentities(prev => [...prev, newId]);
    addAuditLog(
      "Identity Registry",
      "REGISTER_IDENTITY",
      `Voluntary Identity Verification completed for ${firstName} ${lastNameInitial}. linked to handset ${phoneNumber}`
    );
  };

  const handleSwitchRole = (role: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN") => {
    setUserRole(role);
    // Auto sync current user with switch selection for ease of developer testing
    if (role === "CITIZEN") {
      setCurrentUser({
        role: "CITIZEN",
        username: "Demo Citizen",
        emailOrPhone: "+919988776655"
      });
    } else if (role === "COMPANY_ADMIN") {
      setCurrentUser({
        role: "COMPANY_ADMIN",
        username: "Demo Recruiter",
        emailOrPhone: "careers@abctech.com",
        companyId: "co-1"
      });
    } else if (role === "SYSTEM_ADMIN") {
      setCurrentUser({
        role: "SYSTEM_ADMIN",
        username: "Federal Auditor",
        emailOrPhone: "admin@gov.in"
      });
    }
  };

  // Add communication channel (Company action)
  const handleAddChannel = (newChan: Omit<OfficialChannel, "id" | "companyName" | "status" | "createdAt">) => {
    const matchedCompany = companies.find(c => c.id === newChan.companyId);
    const channelWithMetadata: OfficialChannel = {
      ...newChan,
      id: "ch-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
      companyName: matchedCompany?.name || "Unknown Company",
      status: VerificationStatus.Pending,
      createdAt: new Date().toISOString()
    };
    setChannels(prev => [...prev, channelWithMetadata]);
    addAuditLog(
      `Company Admin (${matchedCompany?.name || "Unknown"})`,
      "SUBMIT_CHANNEL",
      `Submitted channel ${newChan.value} (${newChan.label}) for verification audit.`
    );
  };

  // Remove channel (Company action)
  const handleRemoveChannel = (id: string) => {
    const target = channels.find(c => c.id === id);
    setChannels(prev => prev.filter(c => c.id !== id));
    addAuditLog(
      "Company Admin (ABC Tech)",
      "REVOKE_CHANNEL",
      `Removed registered channel ${target?.value || id} from dispatch pool.`
    );
  };

  // File Scam Report (Citizen action)
  const handleReportScam = (newRep: Omit<ScamReport, "id" | "createdAt" | "status">) => {
    const reportWithMetadata: ScamReport = {
      ...newRep,
      id: "rep-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
      createdAt: new Date().toISOString(),
      status: "PENDING"
    };
    setReports(prev => [reportWithMetadata, ...prev]);
    addAuditLog(
      "Citizen App Portal",
      "FILE_SCAM_REPORT",
      `Citizen filed fraud report against contact: ${newRep.targetValue} (${newRep.scamCategory})`
    );
  };

  // Approve Company (Admin action)
  const handleApproveCompany = (id: string, badge: TrustBadge) => {
    setCompanies(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status: VerificationStatus.Approved,
          badge,
          verifiedAt: new Date().toISOString()
        };
      }
      return c;
    }));
    const target = companies.find(c => c.id === id);
    addAuditLog(
      "Admin Auditor (System)",
      "APPROVE_COMPANY",
      `Approved organization application for ${target?.name} with Trust Level badge: ${badge}`
    );
  };

  // Reject Company (Admin action)
  const handleRejectCompany = (id: string) => {
    setCompanies(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status: VerificationStatus.Rejected
        };
      }
      return c;
    }));
    const target = companies.find(c => c.id === id);
    addAuditLog(
      "Admin Auditor (System)",
      "REJECT_COMPANY",
      `Rejected organization registry request for ${target?.name || id}`
    );
  };

  // Approve Channel (Admin action)
  const handleApproveChannel = (id: string) => {
    setChannels(prev => prev.map(ch => {
      if (ch.id === id) {
        return {
          ...ch,
          status: VerificationStatus.Approved,
          verifiedAt: new Date().toISOString()
        };
      }
      return ch;
    }));
    const target = channels.find(ch => ch.id === id);
    addAuditLog(
      "Admin Auditor (System)",
      "APPROVE_CHANNEL",
      `Approved and activated official channel route ${target?.value} linked to ${target?.companyName}`
    );
  };

  // Reject Channel (Admin action)
  const handleRejectChannel = (id: string) => {
    setChannels(prev => prev.map(ch => {
      if (ch.id === id) {
        return {
          ...ch,
          status: VerificationStatus.Rejected
        };
      }
      return ch;
    }));
    const target = channels.find(ch => ch.id === id);
    addAuditLog(
      "Admin Auditor (System)",
      "REJECT_CHANNEL",
      `Rejected routing path ${target?.value || id}`
    );
  };

  // Triage citizen scam report (Admin action)
  const handleUpdateReportStatus = (id: string, status: "PENDING" | "INVESTIGATED" | "BLACKLISTED" | "RESOLVED") => {
    setReports(prev => prev.map(rep => {
      if (rep.id === id) {
        return { ...rep, status };
      }
      return rep;
    }));
    const target = reports.find(r => r.id === id);
    addAuditLog(
      "Admin Auditor (System)",
      status === "BLACKLISTED" ? "BLACKLIST_NUMBER" : "RESOLVE_REPORT",
      status === "BLACKLISTED" 
        ? `Confirmed malicious intent. Blacklisted and flagged number: ${target?.targetValue}`
        : `Investigated and resolved report ID ${id} as harmless or cleared.`
    );
  };

  // Add lookup searches to history
  const handleAddSearchHistory = (record: SearchRecord) => {
    setSearchHistory(prev => [record, ...prev].slice(0, 50)); // Limit to last 50
  };

  const handleClearSearchHistory = () => {
    setSearchHistory([]);
  };

  const pendingCompaniesCount = companies.filter(c => c.status === VerificationStatus.Pending).length;
  const pendingChannelsCount = channels.filter(ch => ch.status === VerificationStatus.Pending).length;
  const pendingReportsCount = reports.filter(r => r.status === "PENDING" || r.status === "INVESTIGATED").length;

  const getDefaultRedirect = () => {
    if (userRole === "COMPANY_ADMIN") return "/company";
    if (userRole === "SYSTEM_ADMIN") return "/admin";
    return "/citizen";
  };

  if (!currentUser) {
    return (
      <Auth 
        companies={companies}
        onLogin={handleLogin}
        onRegisterCompany={handleRegisterCompany}
      />
    );
  }

  return (
    <BrowserRouter>
      <Layout 
        userRole={userRole} 
        onChangeRole={handleSwitchRole}
        pendingCompanyCount={pendingCompaniesCount}
        pendingChannelCount={pendingChannelsCount}
        pendingReportCount={pendingReportsCount}
        currentUser={currentUser}
        onLogout={handleLogout}
      >
        <Routes>
          {/* Default Route */}
          <Route path="/" element={<Navigate to={getDefaultRedirect()} replace />} />

          {/* CITIZEN PORTAL NAVIGATION ROUTES */}
          <Route 
            path="/citizen" 
            element={
              <ProtectedRoute allowedRoles={["CITIZEN"]} currentRole={userRole}>
                <CitizenPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  onReportScam={handleReportScam}
                  searchHistory={searchHistory}
                  onAddSearchHistory={handleAddSearchHistory}
                  onClearSearchHistory={handleClearSearchHistory}
                  verifiedIdentities={verifiedIdentities}
                  onRegisterIdentity={handleRegisterIdentity}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/citizen/ai-analyzer" 
            element={
              <ProtectedRoute allowedRoles={["CITIZEN"]} currentRole={userRole}>
                <CitizenPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  onReportScam={handleReportScam}
                  searchHistory={searchHistory}
                  onAddSearchHistory={handleAddSearchHistory}
                  onClearSearchHistory={handleClearSearchHistory}
                  verifiedIdentities={verifiedIdentities}
                  onRegisterIdentity={handleRegisterIdentity}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/citizen/reports" 
            element={
              <ProtectedRoute allowedRoles={["CITIZEN"]} currentRole={userRole}>
                <CitizenPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  onReportScam={handleReportScam}
                  searchHistory={searchHistory}
                  onAddSearchHistory={handleAddSearchHistory}
                  onClearSearchHistory={handleClearSearchHistory}
                  verifiedIdentities={verifiedIdentities}
                  onRegisterIdentity={handleRegisterIdentity}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/citizen/call-simulator" 
            element={
              <ProtectedRoute allowedRoles={["CITIZEN"]} currentRole={userRole}>
                <CitizenPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  onReportScam={handleReportScam}
                  searchHistory={searchHistory}
                  onAddSearchHistory={handleAddSearchHistory}
                  onClearSearchHistory={handleClearSearchHistory}
                  verifiedIdentities={verifiedIdentities}
                  onRegisterIdentity={handleRegisterIdentity}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/citizen/profile" 
            element={
              <ProtectedRoute allowedRoles={["CITIZEN"]} currentRole={userRole}>
                <CitizenPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  onReportScam={handleReportScam}
                  searchHistory={searchHistory}
                  onAddSearchHistory={handleAddSearchHistory}
                  onClearSearchHistory={handleClearSearchHistory}
                  verifiedIdentities={verifiedIdentities}
                  onRegisterIdentity={handleRegisterIdentity}
                />
              </ProtectedRoute>
            } 
          />

          {/* COMPANY PORTAL ROUTES */}
          <Route 
            path="/company" 
            element={
              <ProtectedRoute allowedRoles={["COMPANY_ADMIN"]} currentRole={userRole}>
                <CompanyPortal 
                  companies={companies}
                  channels={channels}
                  onAddChannel={handleAddChannel}
                  onRemoveChannel={handleRemoveChannel}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/company/registry" 
            element={
              <ProtectedRoute allowedRoles={["COMPANY_ADMIN"]} currentRole={userRole}>
                <CompanyPortal 
                  companies={companies}
                  channels={channels}
                  onAddChannel={handleAddChannel}
                  onRemoveChannel={handleRemoveChannel}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/company/employees" 
            element={
              <ProtectedRoute allowedRoles={["COMPANY_ADMIN"]} currentRole={userRole}>
                <CompanyPortal 
                  companies={companies}
                  channels={channels}
                  onAddChannel={handleAddChannel}
                  onRemoveChannel={handleRemoveChannel}
                />
              </ProtectedRoute>
            } 
          />

          {/* ADMIN PORTAL ROUTES */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={["SYSTEM_ADMIN"]} currentRole={userRole}>
                <AdminPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  auditLogs={auditLogs}
                  onApproveCompany={handleApproveCompany}
                  onRejectCompany={handleRejectCompany}
                  onApproveChannel={handleApproveChannel}
                  onRejectChannel={handleRejectChannel}
                  onUpdateReportStatus={handleUpdateReportStatus}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/verification-queue" 
            element={
              <ProtectedRoute allowedRoles={["SYSTEM_ADMIN"]} currentRole={userRole}>
                <AdminPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  auditLogs={auditLogs}
                  onApproveCompany={handleApproveCompany}
                  onRejectCompany={handleRejectCompany}
                  onApproveChannel={handleApproveChannel}
                  onRejectChannel={handleRejectChannel}
                  onUpdateReportStatus={handleUpdateReportStatus}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/reports-queue" 
            element={
              <ProtectedRoute allowedRoles={["SYSTEM_ADMIN"]} currentRole={userRole}>
                <AdminPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  auditLogs={auditLogs}
                  onApproveCompany={handleApproveCompany}
                  onRejectCompany={handleRejectCompany}
                  onApproveChannel={handleApproveChannel}
                  onRejectChannel={handleRejectChannel}
                  onUpdateReportStatus={handleUpdateReportStatus}
                />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/fraud-intelligence" 
            element={
              <ProtectedRoute allowedRoles={["SYSTEM_ADMIN"]} currentRole={userRole}>
                <AdminPortal 
                  companies={companies}
                  channels={channels}
                  reports={reports}
                  auditLogs={auditLogs}
                  onApproveCompany={handleApproveCompany}
                  onRejectCompany={handleRejectCompany}
                  onApproveChannel={handleApproveChannel}
                  onRejectChannel={handleRejectChannel}
                  onUpdateReportStatus={handleUpdateReportStatus}
                />
              </ProtectedRoute>
            } 
          />

          {/* Catch All - Redirect to Default Route */}
          <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
        </Routes>
      </Layout>
      <IncomingCallOverlay 
        companies={companies}
        channels={channels}
        reports={reports}
        onReportScam={handleReportScam}
        onAddAuditLog={addAuditLog}
        verifiedIdentities={verifiedIdentities}
      />
    </BrowserRouter>
  );
}
