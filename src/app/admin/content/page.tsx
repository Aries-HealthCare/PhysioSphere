"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Globe2, ShieldCheck } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { PortalCard } from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";

const PUBLIC_SEO_PAGES = [
  { href: "/", title: "Homepage", category: "Core Landing", status: "published" },
  { href: "/pathways/", title: "Global Licensing Pathways Hub", category: "Pathways", status: "published" },
  { href: "/npte-exam-preparation/", title: "USA — NPTE Preparation", category: "Country Page", status: "published" },
  { href: "/cpte-canada-physiotherapy-exam/", title: "Canada — CPTE Preparation", category: "Country Page", status: "published" },
  { href: "/hcpc-registration-physiotherapy/", title: "UK — HCPC Registration", category: "Country Page", status: "published" },
  { href: "/coru-registration-physiotherapy/", title: "Ireland — CORU Registration", category: "Country Page", status: "published" },
  { href: "/apc-australia-physiotherapy/", title: "Australia — APC Exam", category: "Country Page", status: "published" },
  { href: "/dha-physiotherapy-exam/", title: "Dubai — DHA Exam", category: "Country Page", status: "published" },
  { href: "/doh-haad-physiotherapy-exam/", title: "Abu Dhabi — DOH Exam", category: "Country Page", status: "published" },
  { href: "/moh-physiotherapy-exam/", title: "UAE — MOHAP Exam", category: "Country Page", status: "published" },
  { href: "/country-comparison/", title: "Interactive Country Comparison", category: "Discovery Tool", status: "published" },
  { href: "/mock-tests/", title: "Mock Tests Public Showcase", category: "Commerce", status: "published" },
  { href: "/blog/", title: "PhysioSphere Editorial Blog", category: "Editorial", status: "published" },
] as const;

export default function AdminWebsiteContentPage() {
  return (
    <AdminPortalShell
      title="Website Content"
      subtitle="Public SEO Landing Pages, Promotional Offers & Editorial Directory"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Website Content &amp; SEO Directory
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Public marketing URLs, canonical tags, and sitemap entries remain protected from portal changes.
            </p>
          </div>
          <Link href="/admin/commerce/?tab=coupons" className="ps-btn-accent rounded-xl px-4 py-2 text-xs font-semibold">
            Manage Coupons &amp; Promotions →
          </Link>
        </div>

        <PortalCard className="flex items-center gap-3 text-xs">
          <ShieldCheck className="h-5 w-5 shrink-0" style={{ color: "var(--ps-emerald)" }} />
          <div>
            <strong style={{ color: "var(--ps-text-primary)" }}>SEO Protection Active:</strong>{" "}
            <span style={{ color: "var(--ps-text-secondary)" }}>
              All public URLs preserve canonical `www.physiosphere.in` tags and structured data, while
              `/admin/*` and `/student/*` remain `noindex, nofollow`.
            </span>
          </div>
        </PortalCard>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {PUBLIC_SEO_PAGES.map((p) => (
            <PortalCard key={p.href} className="flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 shrink-0" style={{ color: "var(--ps-blue)" }} />
                  <p className="truncate text-xs font-bold">{p.title}</p>
                </div>
                <p className="font-mono text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                  {p.href} · {p.category}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status={p.status} />
                <Link
                  href={p.href}
                  target="_blank"
                  aria-label={`Open ${p.title}`}
                  className="ps-btn-secondary rounded-lg p-1.5"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </PortalCard>
          ))}
        </div>
      </div>
    </AdminPortalShell>
  );
}
