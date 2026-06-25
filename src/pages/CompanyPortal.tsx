import React, { useState } from "react";
import { 
  Building2, 
  ShieldCheck, 
  PlusCircle, 
  Phone, 
  Mail, 
  Globe, 
  Users, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileText, 
  Send,
  Trash2,
  Lock,
  BarChart3,
  Search,
  Check
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { 
  RegisteredCompany, 
  OfficialChannel, 
  CommType, 
  VerificationStatus, 
  TrustBadge 
} from "../types/trust";

interface CompanyPortalProps {
  companies: RegisteredCompany[];
  channels: OfficialChannel[];
  onAddChannel: (channel: Omit<OfficialChannel, "id" | "companyName" | "status" | "createdAt">) => void;
  onRemoveChannel: (id: string) => void;
}

export default function CompanyPortal({
  companies,
  channels,
  onAddChannel,
  onRemoveChannel
}: CompanyPortalProps) {
  
  // Simulated Logged-In Company: ABC Technologies (id: "co-1")
  const activeCompanyId = "co-1";
  const company = companies.find(c => c.id === activeCompanyId) || companies[0];
  const companyChannels = channels.filter(ch => ch.companyId === activeCompanyId);

  // Form States
  const [newType, setNewType] = useState<CommType>(CommType.Phone);
  const [newValue, setNewValue] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newEmployeeName, setNewEmployeeName] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");

  // Recharts Chart Mock Data - Query lookup volumes
  const queryVolumeData = [
    { name: "Mon", lookups: 142, preventedSpoofs: 4 },
    { name: "Tue", lookups: 185, preventedSpoofs: 9 },
    { name: "Wed", lookups: 220, preventedSpoofs: 12 },
    { name: "Thu", lookups: 160, preventedSpoofs: 5 },
    { name: "Fri", lookups: 290, preventedSpoofs: 24 },
    { name: "Sat", lookups: 95, preventedSpoofs: 2 },
    { name: "Sun", lookups: 110, preventedSpoofs: 1 }
  ];

  // Employee team registry
  const employees = companyChannels.filter(c => c.type === CommType.Phone && c.employeeName);

  const handleSubmitChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValue.trim() || !newLabel.trim()) return;

    onAddChannel({
      companyId: activeCompanyId,
      type: newType,
      value: newValue,
      label: newLabel,
      employeeName: newType === CommType.Phone || newType === CommType.Recruiter ? newEmployeeName : undefined,
      department: newType === CommType.Phone || newType === CommType.Recruiter ? newDepartment : undefined,
    });

    setSubmitSuccess(true);
    setNewValue("");
    setNewLabel("");
    setNewEmployeeName("");
    setNewDepartment("");

    setTimeout(() => {
      setSubmitSuccess(false);
    }, 3000);
  };

  const filteredChannels = companyChannels.filter(c => 
    c.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8" id="company-portal-view">
      {/* Company Header Status Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
            <Building2 className="h-8 w-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-slate-900">{company.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-mono bg-yellow-100 text-yellow-800 border border-yellow-200">
                Gold Certified
              </span>
            </div>
            <p className="text-slate-500 text-sm mt-0.5">{company.tagline}</p>
            <p className="text-xs text-slate-400 font-mono mt-1">CIN: {company.cin} • Registered on {new Date(company.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center flex-1 md:flex-none">
            <div className="text-[10px] text-slate-400 uppercase font-mono font-bold">Registry Status</div>
            <div className="text-emerald-600 font-bold text-sm mt-1 flex items-center justify-center gap-1">
              <CheckCircle2 className="h-4 w-4" />
              <span>ACTIVE</span>
            </div>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center flex-1 md:flex-none">
            <div className="text-[10px] text-slate-400 uppercase font-mono font-bold">Verified Routes</div>
            <div className="text-slate-900 font-bold text-lg mt-0.5">{companyChannels.length}</div>
          </div>
        </div>
      </div>

      {/* Corporate Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-bold uppercase font-mono">Verification Queries</div>
            <div className="text-2xl font-extrabold text-slate-900">1,267</div>
            <p className="text-[10px] text-emerald-600 font-bold font-mono mt-0.5">↑ 12% this week</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-bold uppercase font-mono">Prevented Spoofs</div>
            <div className="text-2xl font-extrabold text-red-600">57</div>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Phishing SMS intercepted</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-bold uppercase font-mono">Active Recruiter Staff</div>
            <div className="text-2xl font-extrabold text-slate-900">{employees.length}</div>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Fully authorized profiles</p>
          </div>
        </div>
      </div>

      {/* Main Split Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Charts & List */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Chart Section */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                  <BarChart3 className="h-5 w-5 text-indigo-500" />
                  <span>Telemetry Lookups Analytics</span>
                </h3>
                <p className="text-xs text-slate-500">Citizen search queries matching your brand channels</p>
              </div>
              <span className="text-xs font-mono font-medium bg-slate-100 px-2 py-1 rounded">Past 7 days</span>
            </div>

            {/* Area Chart */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={queryVolumeData}>
                  <defs>
                    <linearGradient id="colorLookups" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorSpoofs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#dc2626" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} fontStyle="bold" />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip />
                  <Area type="monotone" dataKey="lookups" stroke="#4f46e5" fillOpacity={1} fill="url(#colorLookups)" name="Citizen Queries" />
                  <Area type="monotone" dataKey="preventedSpoofs" stroke="#dc2626" fillOpacity={1} fill="url(#colorSpoofs)" name="Prevented Spoofs" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Table List of Registered channels */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your Communication Dispatch Pool</h3>
                <p className="text-xs text-slate-500">Channels approved by system administrators for lookups</p>
              </div>
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Filter registered routes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-4 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                />
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>

            {/* Channels Table */}
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="min-w-full divide-y divide-slate-150 text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold font-mono">
                  <tr>
                    <th className="px-4 py-3">Channel / Route</th>
                    <th className="px-4 py-3">Label Context</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Audit Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 bg-white font-medium text-slate-700">
                  {filteredChannels.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-slate-400 font-semibold">
                        No registered communication routes match filter query.
                      </td>
                    </tr>
                  ) : (
                    filteredChannels.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 bg-slate-100 rounded text-slate-500">
                              {c.type === CommType.Phone ? <Phone className="h-3 w-3" /> : c.type === CommType.Email ? <Mail className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                            </span>
                            <span className="font-mono font-bold text-slate-900">{c.value}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{c.label}</td>
                        <td className="px-4 py-3">
                          {c.employeeName ? (
                            <div>
                              <div className="font-bold text-slate-800">{c.employeeName}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{c.department}</div>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-mono">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-500">
                          {c.verifiedAt ? new Date(c.verifiedAt).toLocaleDateString() : "Pending"}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono ${c.status === VerificationStatus.Approved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => onRemoveChannel(c.id)}
                            className="text-red-600 hover:text-red-700 p-1.5 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right 1 Column: Register Form */}
        <div className="space-y-8">
          
          {/* Form Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-indigo-500" />
                <span>Register Official Channel</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Dispatch your official recruitment, support desks, and executive numbers for verification audits.
              </p>
            </div>

            {submitSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-center flex items-center justify-center gap-1.5 text-xs text-emerald-800 font-bold">
                <Check className="h-4 w-4" />
                <span>Channel queued for verification!</span>
              </div>
            )}

            <form onSubmit={handleSubmitChannel} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Channel Route Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as CommType)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  <option value={CommType.Phone}>Corporate Phone Number</option>
                  <option value={CommType.Email}>Official Email Domain/Address</option>
                  <option value={CommType.Domain}>Secondary Company Web URL</option>
                  <option value={CommType.WhatsApp}>WhatsApp Chatbot Number</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Value / Address</label>
                <input
                  type="text"
                  required
                  placeholder={newType === CommType.Phone ? "e.g. +919011223344" : "e.g. aditi@abctech.com"}
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Channel Label Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bangalore Talent Sourcing Desk"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                />
              </div>

              {(newType === CommType.Phone || newType === CommType.Recruiter) && (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Staff Recruiter Name (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Aditi Sharma"
                      value={newEmployeeName}
                      onChange={(e) => setNewEmployeeName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">Department (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Lead Talent Sourcing"
                      value={newDepartment}
                      onChange={(e) => setNewDepartment(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit to National Registry</span>
              </button>
            </form>
          </div>

          {/* Security Banner info */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <Lock className="h-4 w-4 text-blue-500" />
              <span>Identity Protection Protocol</span>
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Your registered team list is cryptographically aligned in the TrustVerify database. Under our active security rules, citizens conducting live lookups see verified, anti-vishing safety badges only when they contact your authorized pools. Unregistered senders using your domains will trigger <strong>Spoofing Warnings</strong> instantly.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
