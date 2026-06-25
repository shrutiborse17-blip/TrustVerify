import React, { useState } from "react";
import { 
  ShieldCheck, 
  Building2, 
  ShieldAlert, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  User, 
  Database, 
  Sliders, 
  Eye, 
  Lock,
  RefreshCw,
  Search,
  Activity,
  Award,
  Phone,
  Mail
} from "lucide-react";
import { 
  RegisteredCompany, 
  OfficialChannel, 
  ScamReport, 
  AuditLog, 
  VerificationStatus, 
  TrustBadge,
  CommType
} from "../types/trust";

interface AdminPortalProps {
  companies: RegisteredCompany[];
  channels: OfficialChannel[];
  reports: ScamReport[];
  auditLogs: AuditLog[];
  onApproveCompany: (id: string, badge: TrustBadge) => void;
  onRejectCompany: (id: string) => void;
  onApproveChannel: (id: string) => void;
  onRejectChannel: (id: string) => void;
  onUpdateReportStatus: (id: string, status: "PENDING" | "INVESTIGATED" | "BLACKLISTED" | "RESOLVED") => void;
}

export default function AdminPortal({
  companies,
  channels,
  reports,
  auditLogs,
  onApproveCompany,
  onRejectCompany,
  onApproveChannel,
  onRejectChannel,
  onUpdateReportStatus
}: AdminPortalProps) {
  
  const [activeSubTab, setActiveSubTab] = useState<"verification" | "reports" | "logs">("verification");
  const [filterSearch, setFilterSearch] = useState("");

  const pendingCompanies = companies.filter(c => c.status === VerificationStatus.Pending);
  const pendingChannels = channels.filter(ch => ch.status === VerificationStatus.Pending);
  const activeReports = reports.filter(r => r.status === "PENDING" || r.status === "INVESTIGATED");
  const blacklistedReports = reports.filter(r => r.status === "BLACKLISTED");

  // Allocate selected badge during approval
  const [selectedBadge, setSelectedBadge] = useState<TrustBadge>(TrustBadge.Silver);

  return (
    <div className="space-y-8" id="admin-portal-view">
      
      {/* System Admin Overview stats */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-32 w-32 bg-amber-500/10 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 bg-amber-500/20 text-amber-500 border border-amber-500/30 rounded-2xl">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold font-sans tracking-tight">National Security Administration Command</h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Government Clearance & Fraud Intelligence Dashboard</p>
            <p className="text-[10px] text-emerald-500 font-mono mt-1 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All Central Database Synchronization Nodes Online</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 w-full md:w-auto relative z-10">
          <button
            onClick={() => setActiveSubTab("verification")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${activeSubTab === "verification" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"}`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Verification Queue ({pendingCompanies.length + pendingChannels.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab("reports")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${activeSubTab === "reports" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"}`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Citizen Incident Reports ({reports.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab("logs")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${activeSubTab === "logs" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"}`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>National Audit Logs</span>
          </button>
        </div>
      </div>

      {/* Main Admin Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Triage Queues (2 Columns) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Triaging SubTab 1: Corporate & Channel Verification Queue */}
          {activeSubTab === "verification" && (
            <div className="space-y-8">
              
              {/* Companies Queue */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Pending Corporate Registry Applications ({pendingCompanies.length})</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Verify official legal credentials (CIN/GST) and assign Trust Badges.</p>
                </div>

                {pendingCompanies.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-150 rounded-xl text-slate-400 font-semibold text-sm">
                    No pending company registrations require audit.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingCompanies.map((c) => (
                      <div key={c.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">{c.name}</h4>
                            <p className="text-xs text-slate-500 font-medium font-mono">Domain: {c.domain}</p>
                          </div>
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded font-mono">
                            PENDING AUDIT
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs font-mono p-3 bg-white rounded-lg border border-slate-150 text-slate-600">
                          <div>CIN: <strong className="text-slate-800">{c.cin}</strong></div>
                          <div>GST: <strong className="text-slate-800">{c.gst}</strong></div>
                          <div className="col-span-2 mt-1">Desc: <span className="font-sans font-medium">{c.description}</span></div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 font-bold font-mono">Assign Badge:</span>
                            <select
                              value={selectedBadge}
                              onChange={(e) => setSelectedBadge(e.target.value as TrustBadge)}
                              className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-bold font-mono text-slate-700"
                            >
                              <option value={TrustBadge.Silver}>Silver Badge</option>
                              <option value={TrustBadge.Gold}>Gold Badge</option>
                              <option value={TrustBadge.Platinum}>Platinum Badge</option>
                              <option value={TrustBadge.Government}>Government Badge</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onRejectCompany(c.id)}
                              className="px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg text-xs font-bold transition-all"
                            >
                              Reject Application
                            </button>
                            <button
                              onClick={() => onApproveCompany(c.id, selectedBadge)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve & Authorize Badge</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Channels Queue */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Pending Channel Registrations ({pendingChannels.length})</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Awaiting verification of specific phone lines or recruiting pools linked to approved entities.</p>
                </div>

                {pendingChannels.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-150 rounded-xl text-slate-400 font-semibold text-sm">
                    No individual channels awaiting audit clearances.
                  </div>
                ) : (
                  <div className="space-y-3 divide-y divide-slate-100">
                    {pendingChannels.map((ch) => (
                      <div key={ch.id} className="pt-3 first:pt-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="p-1 bg-slate-100 text-slate-500 rounded">
                              {ch.type === CommType.Phone ? <Phone className="h-3.5 w-3.5 text-slate-500" /> : <Mail className="h-3.5 w-3.5 text-slate-500" />}
                            </span>
                            <span className="font-mono font-bold text-slate-900">{ch.value}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium font-sans">
                            Linked to <strong className="text-slate-800">{ch.companyName}</strong> ({ch.label})
                            {ch.employeeName && ` • Representative: ${ch.employeeName} (${ch.department})`}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                          <button
                            onClick={() => onRejectChannel(ch.id)}
                            className="p-1.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onApproveChannel(ch.id)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm"
                            title="Approve"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve Route</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Triaging SubTab 2: Reports Queue */}
          {activeSubTab === "reports" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-150">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Incident Complaints Queue</h3>
                  <p className="text-xs text-slate-500">Citizen scam, vishing, and phishing reporting terminal.</p>
                </div>
                <span className="text-xs font-mono font-bold bg-amber-50 text-amber-700 px-2 py-1 rounded">
                  Pending Review: {activeReports.length}
                </span>
              </div>

              {activeReports.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-slate-150 rounded-xl text-slate-400 font-semibold text-sm">
                  Excellent! No pending citizen fraud reports to process.
                </div>
              ) : (
                <div className="space-y-4">
                  {activeReports.map((rep) => (
                    <div key={rep.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-3 text-xs">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-extrabold font-mono uppercase text-[9px]">
                            {rep.scamCategory}
                          </span>
                          <span className="font-mono text-slate-400">ID: {rep.id}</span>
                        </div>
                        <span className="text-slate-400 font-mono font-medium">Submitted {new Date(rep.createdAt).toLocaleDateString()}</span>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-slate-150 space-y-2">
                        <div className="flex items-center gap-2">
                          <strong className="text-slate-500 uppercase font-mono text-[10px]">Reported Contact:</strong>
                          <span className="text-red-600 font-bold font-mono text-sm">{rep.targetValue}</span>
                        </div>
                        <div className="text-slate-700 font-semibold font-sans text-xs">
                          "{rep.description}"
                        </div>
                        <div className="pt-1.5 border-t border-slate-100 text-[10px] font-mono text-slate-400 flex justify-between">
                          <span>Reporter: <strong>{rep.reporterName}</strong></span>
                          <span>Contact: <strong>{rep.reporterContact}</strong></span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-[10px] font-mono font-bold text-amber-600">
                          Status: {rep.status}
                        </span>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => onUpdateReportStatus(rep.id, "RESOLVED")}
                            className="px-2.5 py-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 rounded-lg font-bold"
                          >
                            Mark Resolved (No Scam)
                          </button>
                          <button
                            onClick={() => onUpdateReportStatus(rep.id, "BLACKLISTED")}
                            className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-sm"
                          >
                            🚨 Confirm Scam & Blacklist
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Triaging SubTab 3: National Audit Logs */}
          {activeSubTab === "logs" && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">National Cryptographic Audit Trail</h3>
                <p className="text-xs text-slate-500">Immutable ledger logs tracking administrative authorizations and safety modifications.</p>
              </div>

              <div className="overflow-x-auto border border-slate-150 rounded-xl text-xs">
                <table className="min-w-full divide-y divide-slate-150 text-left">
                  <thead className="bg-slate-50 text-slate-500 font-bold font-mono">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Auditor Node</th>
                      <th className="px-4 py-3">Operation Action</th>
                      <th className="px-4 py-3">Authorized Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 bg-white font-medium text-slate-700 font-mono">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 text-[11px]">
                        <td className="px-4 py-3 text-slate-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-800">{log.actor}</td>
                        <td className="px-4 py-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${log.action.includes("APPROVE") ? "bg-emerald-100 text-emerald-800" : log.action.includes("BLACKLIST") ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-800"}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 font-sans font-medium">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Global Blocklist & Info Sidebar (1 Column) */}
        <div className="space-y-8">
          
          {/* Active Blacklisted Numbers List */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldAlert className="h-5 w-5 text-red-600 animate-pulse" />
                <span>Active Shield Blocklist</span>
              </h3>
              <p className="text-xs text-slate-500">Live indicators pushed to citizen handsets to trigger instant call blocks.</p>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {blacklistedReports.length === 0 ? (
                <div className="p-4 text-center bg-slate-50 rounded-lg text-slate-400 font-semibold text-xs">
                  Zero numbers blacklisted.
                </div>
              ) : (
                blacklistedReports.map((r) => (
                  <div key={r.id} className="p-3 bg-red-50/50 border border-red-100 rounded-xl flex justify-between items-center text-xs">
                    <div className="space-y-0.5">
                      <div className="font-mono font-bold text-red-700">{r.targetValue}</div>
                      <div className="text-[10px] text-slate-400 font-mono">Category: {r.scamCategory}</div>
                    </div>
                    <span className="p-1 rounded bg-red-100 text-red-800 font-mono font-bold text-[9px] uppercase">
                      FRAUD
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Secure Audit Policies card */}
          <div className="bg-slate-900 p-5 rounded-2xl text-slate-300 shadow-lg border border-slate-800 space-y-4">
            <h4 className="font-bold text-sm text-white flex items-center gap-1.5 font-sans">
              <Lock className="h-4.5 w-4.5 text-amber-500" />
              <span>Federal Directory Mandates</span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Administrator nodes execute state authorization rules. Before allocating a **Platinum** or **Government Badge**, compliance auditors must verify:
            </p>
            <ul className="text-xs text-slate-300 font-semibold space-y-2 list-decimal list-inside">
              <li>Corporate incorporation filings matched to MCA.</li>
              <li>Telecom level SMS Route Mapping certification.</li>
              <li>Active secure recruiter logs uploaded by Company Admin.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
