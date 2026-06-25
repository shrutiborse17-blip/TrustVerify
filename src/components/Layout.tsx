import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  ShieldCheck, 
  Building2, 
  ShieldAlert, 
  User, 
  PhoneCall, 
  Search, 
  AlertTriangle, 
  History, 
  Settings, 
  Menu, 
  X,
  Bell,
  HelpCircle,
  FileText
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
  userRole: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN";
  onChangeRole: (role: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN") => void;
  pendingCompanyCount: number;
  pendingChannelCount: number;
  pendingReportCount: number;
  currentUser: {
    username: string;
    emailOrPhone: string;
    role: "CITIZEN" | "COMPANY_ADMIN" | "SYSTEM_ADMIN";
  } | null;
  onLogout: () => void;
}

interface LinkItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
  badge?: number;
}

export default function Layout({ 
  children, 
  userRole, 
  onChangeRole,
  pendingCompanyCount,
  pendingChannelCount,
  pendingReportCount,
  currentUser,
  onLogout
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Highlight active routes
  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  // Determine current links based on selected role
  const citizenLinks: LinkItem[] = [
    { name: "Live Trust Lookup", path: "/citizen", icon: Search },
    { name: "Scam AI Analyzer", path: "/citizen/ai-analyzer", icon: ShieldCheck },
    { name: "Report scam", path: "/citizen/reports", icon: AlertTriangle },
    { name: "Call Trust Simulator", path: "/citizen/call-simulator", icon: PhoneCall },
    { name: "History & Settings", path: "/citizen/profile", icon: History },
  ];

  const companyLinks: LinkItem[] = [
    { name: "Company Dashboard", path: "/company", icon: Building2 },
    { name: "Official Registry", path: "/company/registry", icon: ShieldCheck },
    { name: "Employee Management", path: "/company/employees", icon: User },
  ];

  const adminLinks: LinkItem[] = [
    { name: "Command Dashboard", path: "/admin", icon: ShieldAlert },
    { 
      name: "Verification Queue", 
      path: "/admin/verification-queue", 
      icon: FileText,
      badge: pendingCompanyCount + pendingChannelCount 
    },
    { 
      name: "Reports Manager", 
      path: "/admin/reports-queue", 
      icon: AlertTriangle,
      badge: pendingReportCount 
    },
    { name: "Fraud Intelligence", path: "/admin/fraud-intelligence", icon: Settings },
  ];

  const activeLinks = 
    userRole === "CITIZEN" ? citizenLinks : 
    userRole === "COMPANY_ADMIN" ? companyLinks : 
    adminLinks;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans" id="trustverify-app">
      {/* Top Banner - Sandbox controls & Role Switcher */}
      <div className="bg-slate-900 text-white border-b border-slate-800 text-xs py-2 px-4 flex flex-wrap gap-4 justify-between items-center z-50">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-semibold text-slate-300 font-mono">SANDBOX DEV SERVER : PORT 3000</span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-400">Interactive TrustVerify Ecosystem Simulator</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {currentUser && (
            <div className="flex items-center gap-2 border-r border-slate-800 pr-3 mr-1">
              <span className="p-0.5 bg-slate-800 text-slate-400 rounded">
                <User className="h-3 w-3" />
              </span>
              <span className="text-slate-300 font-semibold font-mono text-[11px]">
                {currentUser.username} ({currentUser.emailOrPhone})
              </span>
              <button
                onClick={onLogout}
                className="ml-1 text-red-400 hover:text-red-300 transition-colors font-bold text-[9px] uppercase font-mono px-1.5 py-0.5 rounded border border-red-500/20 bg-red-950/20"
              >
                Sign Out
              </button>
            </div>
          )}
          <span className="text-slate-400 font-medium">Switch Active Application Context:</span>
          <div className="flex bg-slate-800 rounded-md p-0.5 border border-slate-700">
            <button
              id="switch-citizen-btn"
              onClick={() => { onChangeRole("CITIZEN"); navigate("/citizen"); }}
              className={`px-3 py-1 rounded text-xs transition-all font-medium flex items-center gap-1 ${userRole === "CITIZEN" ? "bg-emerald-600 text-white" : "text-slate-300 hover:text-white hover:bg-slate-700"}`}
            >
              Citizen App
            </button>
            <button
              id="switch-company-btn"
              onClick={() => { onChangeRole("COMPANY_ADMIN"); navigate("/company"); }}
              className={`px-3 py-1 rounded text-xs transition-all font-medium flex items-center gap-1 ${userRole === "COMPANY_ADMIN" ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-slate-700"}`}
            >
              Company Portal
            </button>
            <button
              id="switch-admin-btn"
              onClick={() => { onChangeRole("SYSTEM_ADMIN"); navigate("/admin"); }}
              className={`px-3 py-1 rounded text-xs transition-all font-medium flex items-center gap-1 ${userRole === "SYSTEM_ADMIN" ? "bg-amber-600 text-white" : "text-slate-300 hover:text-white hover:bg-slate-700"}`}
            >
              Admin System
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm" id="main-app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Link to={userRole === "CITIZEN" ? "/citizen" : userRole === "COMPANY_ADMIN" ? "/company" : "/admin"} className="flex items-center gap-2 group">
                <div className={`p-2 rounded-lg transition-colors ${userRole === "CITIZEN" ? "bg-emerald-100 text-emerald-700" : userRole === "COMPANY_ADMIN" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans flex items-center gap-1.5">
                    TrustVerify
                    <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-normal">v1.2</span>
                  </h1>
                  <p className="text-[10px] text-slate-500 tracking-wide font-medium uppercase">National Verified Registry</p>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-1">
              {activeLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active 
                        ? userRole === "CITIZEN" 
                          ? "bg-emerald-50 text-emerald-700 border-b-2 border-emerald-600 rounded-b-none" 
                          : userRole === "COMPANY_ADMIN"
                            ? "bg-blue-50 text-blue-700 border-b-2 border-blue-600 rounded-b-none"
                            : "bg-amber-50 text-amber-700 border-b-2 border-amber-600 rounded-b-none"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{link.name}</span>
                    {link.badge && link.badge > 0 ? (
                      <span className="ml-1 px-1.5 py-0.2 text-[10px] rounded-full bg-red-100 text-red-700 font-bold">
                        {link.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            {/* Right Header Controls */}
            <div className="hidden lg:flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="text-slate-600">
                  {userRole === "CITIZEN" ? "Citizen Shield Active" : userRole === "COMPANY_ADMIN" ? "Company Portal" : "Admin Command"}
                </span>
              </div>
              <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="flex lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 py-2 px-4 shadow-inner">
            <div className="space-y-1">
              {activeLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                      active 
                        ? userRole === "CITIZEN" 
                          ? "bg-emerald-50 text-emerald-700" 
                          : userRole === "COMPANY_ADMIN"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.name}</span>
                    {link.badge && link.badge > 0 ? (
                      <span className="ml-auto px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700 font-bold">
                        {link.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Active Core Engine v1.2</span>
              </div>
              <HelpCircle className="h-5 w-5 text-slate-400" />
            </div>
          </div>
        )}
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8" id="primary-view-container">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-8 px-4" id="app-footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <span className="text-white font-bold tracking-tight">TrustVerify India</span>
            </div>
            <p className="text-xs text-slate-500 max-w-md">
              National Verified Communication Registry platform concept designed to answer: "Can this communication be trusted?". Designed for student protections, anti-vishing safety, and telecom level verifications.
            </p>
          </div>
          <div className="flex flex-col md:items-end text-xs text-slate-500">
            <span>© 2026 TrustVerify Platforms & Government Communications Registry.</span>
            <span className="mt-1 font-mono text-emerald-500/80">Future Government Ready • Built for Scalability</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
