"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Calendar,
  Compass,
  CreditCard,
  FileCheck2,
  FileText,
  FolderLock,
  Globe2,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Route,
  Settings,
  ShieldCheck,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface SidebarItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  show?: boolean;
}

export function StudentPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { studentProfile, user, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isUndecided = studentProfile?.destinationDecision === "not_decided";
  const isUkHcpc =
    studentProfile?.targetCountryCode === "UK" ||
    studentProfile?.targetAuthorityCode === "HCPC";
  const isIeCoru =
    studentProfile?.targetCountryCode === "IE" ||
    studentProfile?.targetAuthorityCode === "CORU";

  const navItems: SidebarItem[] = [
    { label: "My Dashboard", href: "/student/", icon: LayoutDashboard },
    { label: "My Profile", href: "/student/profile/", icon: User },
    { label: "My Digital Student ID", href: "/student/id-card/", icon: ShieldCheck },
    { label: "My Career Journey", href: "/student/journey/", icon: Route },
    { label: "Explore Countries", href: "/student/countries/", icon: Globe2 },
    {
      label: "Country Selection Guidance",
      href: "/student/consultation/",
      icon: Compass,
      badge: isUndecided ? "Recommended" : undefined,
    },
    { label: "My Documents", href: "/student/documents/", icon: FolderLock },
    {
      label: "HCPC SOP Mapping",
      href: "/student/hcpc-sop/",
      icon: FileCheck2,
      show: isUkHcpc || isUndecided,
      badge: isUkHcpc ? "UK" : undefined,
    },
    {
      label: "CORU Assistance",
      href: "/student/coru/",
      icon: FileText,
      show: isIeCoru || isUndecided,
      badge: isIeCoru ? "IE" : undefined,
    },
    { label: "Services & Packages", href: "/student/packages/", icon: Package },
    { label: "Examination Centre", href: "/student/exams/", icon: GraduationCap },
    { label: "My Mock Tests", href: "/student/exams/", icon: Award },
    { label: "Topic-wise Preparation", href: "/resources/", icon: BookOpen },
    { label: "My Coaching Programme", href: "/student/guidance/", icon: TrendingUp },
    { label: "Study Planner", href: "/student/study-planner/", icon: Calendar },
    { label: "My Performance", href: "/student/performance/", icon: TrendingUp },
    { label: "Mentor Guidance", href: "/student/guidance/", icon: MessageSquare },
    { label: "Appointments", href: "/student/guidance/", icon: Calendar },
    { label: "Payments & Invoices", href: "/student/packages/", icon: CreditCard },
    { label: "Notifications", href: "/student/notifications/", icon: MessageSquare },
    { label: "Help & Support", href: "/student/support/", icon: HelpCircle },
    { label: "Account Settings", href: "/student/profile/", icon: Settings },
  ].filter((item) => item.show !== false);

  const renderNav = (onNavigate?: () => void) => (
    <nav aria-label="Student Portal Navigation" className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const normalizedPath = pathname?.endsWith("/") ? pathname : `${pathname}/`;
        const isActive = normalizedPath === item.href;
        return (
          <Link
            key={`${item.label}-${item.href}`}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all ${
              isActive
                ? "border border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#FFE5A0]"
                : "border border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon className="h-4 w-4 shrink-0 text-[#38BDF8]" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge && (
              <span className="ml-2 rounded-full bg-[#38BDF8]/20 px-2 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Mobile Sidebar Bar */}
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[#071426] p-3 lg:hidden">
        <div>
          <p className="text-xs font-semibold text-[#D4AF37]">
            {studentProfile?.studentId || "Student Portal"}
          </p>
          <p className="text-xs text-slate-300">{studentProfile?.fullName || user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 px-3 py-1.5 text-xs font-semibold text-[#FFE5A0]"
        >
          {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Portal Menu</span>
        </button>
      </div>

      {mobileNavOpen && (
        <div className="mb-6 rounded-2xl border border-[#D4AF37]/30 bg-[#071426] p-4 lg:hidden">
          {renderNav(() => setMobileNavOpen(false))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="glass-obsidian sticky top-24 rounded-3xl p-4">
            <div className="mb-4 border-b border-white/10 pb-4">
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#D4AF37] uppercase">
                Student Portal
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-white">
                {studentProfile?.fullName || user?.email}
              </p>
              <p className="font-mono text-xs text-[#38BDF8]">
                {studentProfile?.studentId}
              </p>
            </div>
            <div className="max-h-[65vh] overflow-y-auto pr-1">{renderNav()}</div>
            <button
              type="button"
              onClick={() => void logout()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
