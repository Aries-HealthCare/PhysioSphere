"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe2,
  Plus,
  RefreshCcw,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  FilterBar,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

type ContentType =
  | "blog"
  | "promotional_card"
  | "banner"
  | "popup"
  | "announcement"
  | "featured_offer";
type ContentStatus = "draft" | "published" | "unpublished";

interface ContentItem {
  _id: string;
  contentType: ContentType;
  title: string;
  slug: string;
  category: string;
  summary: string;
  body: string;
  badgeText?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  targetCountries: string[];
  displayOrder: number;
  status: ContentStatus;
  publishedAt?: string | null;
  updatedAt: string;
}

interface ContentSummary {
  total: number;
  published: number;
  draft: number;
  unpublished: number;
}

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  blog: "Editorial Blog",
  promotional_card: "Promotional Card",
  banner: "Banner",
  popup: "Modal Pop-up",
  announcement: "Announcement",
  featured_offer: "Featured Offer",
};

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

const EMPTY_FORM = {
  contentType: "announcement" as ContentType,
  title: "",
  slug: "",
  category: "Platform Updates",
  summary: "",
  body: "",
  badgeText: "",
  ctaLabel: "",
  ctaHref: "",
  seoTitle: "",
  seoDescription: "",
  targetCountriesCsv: "",
  displayOrder: 0,
  status: "draft" as ContentStatus,
};

export default function AdminWebsiteContentPage() {
  const [activeTab, setActiveTab] = useState<"cms" | "seo">("cms");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [summary, setSummary] = useState<ContentSummary>({
    total: 0,
    published: 0,
    draft: 0,
    unpublished: 0,
  });
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create / Edit modal state
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Preview modal state
  const [previewItem, setPreviewItem] = useState<ContentItem | null>(null);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (typeFilter) qs.set("contentType", typeFilter);
      if (statusFilter) qs.set("status", statusFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiClient.get<{ items: ContentItem[]; summary: ContentSummary }>(
        `/content${qs.toString() ? `?${qs.toString()}` : ""}`
      );
      setItems(res.items || []);
      setSummary(res.summary || { total: 0, published: 0, draft: 0, unpublished: 0 });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load CMS content items.");
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, search]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowEditor(true);
  };

  const openEditModal = (item: ContentItem) => {
    setEditingId(item._id);
    setForm({
      contentType: item.contentType,
      title: item.title,
      slug: item.slug,
      category: item.category || "General",
      summary: item.summary,
      body: item.body,
      badgeText: item.badgeText || "",
      ctaLabel: item.ctaLabel || "",
      ctaHref: item.ctaHref || "",
      seoTitle: item.seoTitle || "",
      seoDescription: item.seoDescription || "",
      targetCountriesCsv: (item.targetCountries || []).join(", "),
      displayOrder: item.displayOrder ?? 0,
      status: item.status,
    });
    setError(null);
    setShowEditor(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const targetCountries = form.targetCountriesCsv
        .split(",")
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);

      const payload = {
        contentType: form.contentType,
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        category: form.category.trim() || "General",
        summary: form.summary.trim(),
        body: form.body.trim(),
        badgeText: form.badgeText.trim() || null,
        ctaLabel: form.ctaLabel.trim() || null,
        ctaHref: form.ctaHref.trim() || null,
        seoTitle: form.seoTitle.trim() || null,
        seoDescription: form.seoDescription.trim() || null,
        targetCountries,
        displayOrder: Number(form.displayOrder) || 0,
        status: form.status,
      };

      if (editingId) {
        const res = await apiClient.patch<{ item: ContentItem }>(`/content/${editingId}`, payload);
        setFeedback(`Updated content '${res.item.title}'.`);
      } else {
        const res = await apiClient.post<{ item: ContentItem }>("/content", payload);
        setFeedback(`Created content '${res.item.title}' (${res.item.status}).`);
      }
      setShowEditor(false);
      await loadContent();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save content item.");
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToggle = async (item: ContentItem) => {
    setError(null);
    setFeedback(null);
    try {
      const action = item.status === "published" ? "unpublish" : "publish";
      await apiClient.post(`/content/${item._id}/${action}`, {});
      setFeedback(
        action === "publish"
          ? `Published '${item.title}' to the live public feed.`
          : `Unpublished '${item.title}' (removed from public feed).`
      );
      await loadContent();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update publish status.");
    }
  };

  const handleDelete = async (item: ContentItem) => {
    setError(null);
    setFeedback(null);
    try {
      await apiClient.delete(`/content/${item._id}`);
      setFeedback(`Deleted content '${item.title}'.`);
      await loadContent();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to delete content item.");
    }
  };

  return (
    <AdminPortalShell
      title="Website Content"
      subtitle="Editorial Blogs, Promotional Cards, Banners, Offers & SEO Directory Protection"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              Website Content &amp; SEO Directory
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Draft, preview, publish, or unpublish blogs, banners, offers, and announcements while preserving SEO URLs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Content</span>
            </button>
            <button
              type="button"
              onClick={() => void loadContent()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <PortalCard className="p-4">
            <p className="text-[11px] font-semibold uppercase text-[var(--ps-text-secondary)]">Total CMS Items</p>
            <p className="mt-1 text-2xl font-bold text-[var(--ps-text-primary)]">{summary.total}</p>
          </PortalCard>
          <PortalCard className="p-4">
            <p className="text-[11px] font-semibold uppercase text-[var(--ps-text-secondary)]">Published Live</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{summary.published}</p>
          </PortalCard>
          <PortalCard className="p-4">
            <p className="text-[11px] font-semibold uppercase text-[var(--ps-text-secondary)]">Drafts</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{summary.draft}</p>
          </PortalCard>
          <PortalCard className="p-4">
            <p className="text-[11px] font-semibold uppercase text-[var(--ps-text-secondary)]">Unpublished</p>
            <p className="mt-1 text-2xl font-bold text-[var(--ps-text-secondary)]">{summary.unpublished}</p>
          </PortalCard>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--ps-border)] pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("cms")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "cms"
                ? "bg-[var(--ps-accent)] text-[#0E1624]"
                : "text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-muted)]"
            }`}
          >
            Blogs, Banners, Offers &amp; Announcements ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("seo")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "seo"
                ? "bg-[var(--ps-accent)] text-[#0E1624]"
                : "text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-muted)]"
            }`}
          >
            Protected Public SEO Routes ({PUBLIC_SEO_PAGES.length})
          </button>
        </div>

        {error && <ErrorState message={error} onRetry={() => void loadContent()} />}
        {feedback && (
          <div
            className="rounded-2xl border px-4 py-3 text-xs font-semibold"
            style={{
              backgroundColor: "var(--ps-badge-emerald-bg)",
              borderColor: "var(--ps-badge-emerald-border)",
              color: "var(--ps-badge-emerald-text)",
            }}
          >
            {feedback}
          </div>
        )}

        {activeTab === "cms" ? (
          <div className="space-y-4">
            <FilterBar
              searchValue={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search title, slug, category..."
            >
              <select
                aria-label="Filter by content type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-2 text-xs"
              >
                <option value="">All Content Types</option>
                {Object.entries(CONTENT_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-2 text-xs"
              >
                <option value="">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </FilterBar>

            <PortalCard>
              {loading ? (
                <TableSkeleton rows={4} />
              ) : items.length === 0 ? (
                <EmptyState
                  title="No CMS items match filters"
                  description="Create a blog article, promotional banner, announcement, or featured offer."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--ps-border)] text-[11px] uppercase text-[var(--ps-text-secondary)]">
                        <th className="py-2.5 pr-4">Title &amp; Slug</th>
                        <th className="py-2.5 pr-4">Type &amp; Category</th>
                        <th className="py-2.5 pr-4">Scope</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--ps-border)]">
                      {items.map((item) => (
                        <tr key={item._id}>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2 font-semibold text-[var(--ps-text-primary)]">
                              <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--ps-accent)]" />
                              <span>{item.title}</span>
                              {item.badgeText && (
                                <span className="ps-card-muted rounded px-1.5 py-0.5 text-[10px] font-bold">
                                  {item.badgeText}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-[var(--ps-text-secondary)]">
                              /{item.slug}
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="font-medium text-[var(--ps-text-primary)]">
                              {CONTENT_TYPE_LABELS[item.contentType] || item.contentType}
                            </div>
                            <div className="text-[11px] text-[var(--ps-text-secondary)]">{item.category}</div>
                          </td>
                          <td className="py-3 pr-4 text-[var(--ps-text-secondary)]">
                            {item.targetCountries.length > 0 ? item.targetCountries.join(", ") : "Global"}
                          </td>
                          <td className="py-3 pr-4">
                            <StatusBadge
                              status={
                                item.status === "published"
                                  ? "published"
                                  : item.status === "draft"
                                    ? "pending"
                                    : "inactive"
                              }
                              customLabel={item.status.toUpperCase()}
                            />
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                title="Preview"
                                className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px]"
                              >
                                <Eye className="h-3 w-3" />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handlePublishToggle(item)}
                                className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold"
                              >
                                {item.status === "published" ? (
                                  <>
                                    <XCircle className="h-3 w-3 text-amber-600" />
                                    <span>Unpublish</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                    <span>Publish</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${item.title}`}
                                onClick={() => openEditModal(item)}
                                className="ps-btn-secondary rounded-lg p-1.5"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${item.title}`}
                                onClick={() => void handleDelete(item)}
                                className="ps-btn-secondary rounded-lg p-1.5 text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </PortalCard>
          </div>
        ) : (
          <div className="space-y-4">
            <PortalCard className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <strong className="text-[var(--ps-text-primary)]">SEO Protection Active:</strong>{" "}
                  <span className="text-[var(--ps-text-secondary)]">
                    All public marketing URLs preserve canonical <code>www.physiosphere.in</code> tags, sitemap links, and structured metadata while portal routes stay <code>noindex, nofollow</code>.
                  </span>
                </div>
              </div>
              <Link href="/admin/commerce/?tab=coupons" className="ps-btn-secondary rounded-xl px-3 py-1.5 font-semibold">
                Manage Coupons →
              </Link>
            </PortalCard>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {PUBLIC_SEO_PAGES.map((p) => (
                <PortalCard key={p.href} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <Globe2 className="h-4 w-4 shrink-0 text-[var(--ps-accent)]" />
                      <p className="truncate text-xs font-bold text-[var(--ps-text-primary)]">{p.title}</p>
                    </div>
                    <p className="font-mono text-[11px] text-[var(--ps-text-secondary)]">
                      {p.href} · {p.category}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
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
        )}
      </div>

      {/* Create / Edit Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div className="ps-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--ps-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--ps-text-primary)]">
                {editingId ? "Edit Content Item" : "Create Website Content Item"}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowEditor(false)}
                className="rounded-lg p-1 text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Content Type</label>
                  <select
                    value={form.contentType}
                    onChange={(e) => setForm((p) => ({ ...p, contentType: e.target.value as ContentType }))}
                    className="ps-input w-full"
                  >
                    {Object.entries(CONTENT_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Category</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="ps-input w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Title</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Live Verification Announcement"
                    className="ps-input w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">URL Slug (optional)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    placeholder="auto-generated-from-title"
                    className="ps-input w-full font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Summary</label>
                <textarea
                  rows={2}
                  required
                  minLength={5}
                  value={form.summary}
                  onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                  className="ps-input w-full"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">Full Body (Markdown / Copy)</label>
                <textarea
                  rows={4}
                  required
                  minLength={5}
                  value={form.body}
                  onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
                  className="ps-input w-full"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">Badge Label</label>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm((p) => ({ ...p, badgeText: e.target.value }))}
                    placeholder="e.g. New"
                    className="ps-input w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">CTA Label</label>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(e) => setForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                    placeholder="e.g. Learn More"
                    className="ps-input w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">CTA Destination URL</label>
                  <input
                    type="text"
                    value={form.ctaHref}
                    onChange={(e) => setForm((p) => ({ ...p, ctaHref: e.target.value }))}
                    placeholder="/student/consultation/"
                    className="ps-input w-full font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">Target Countries (CSV)</label>
                  <input
                    type="text"
                    value={form.targetCountriesCsv}
                    onChange={(e) => setForm((p) => ({ ...p, targetCountriesCsv: e.target.value }))}
                    placeholder="CA, UK (blank = Global)"
                    className="ps-input w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
                    className="ps-input w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Initial Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ContentStatus }))}
                    className="ps-input w-full"
                  >
                    <option value="draft">Draft (Hidden from Public)</option>
                    <option value="published">Published (Live)</option>
                    <option value="unpublished">Unpublished</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="ps-btn-secondary px-4 py-2 font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="ps-btn-primary px-5 py-2 font-semibold">
                  {saving ? "Saving..." : editingId ? "Update Item" : "Save Content"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div className="ps-card w-full max-w-lg rounded-2xl p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--ps-border)] pb-3">
              <div className="flex items-center gap-2">
                <StatusBadge status={previewItem.status === "published" ? "published" : "pending"} />
                <span className="text-xs font-semibold text-[var(--ps-text-secondary)]">
                  {CONTENT_TYPE_LABELS[previewItem.contentType]} · {previewItem.category}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1 text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="text-base font-bold text-[var(--ps-text-primary)]">{previewItem.title}</h3>
            <p className="mt-2 text-xs text-[var(--ps-text-secondary)]">{previewItem.summary}</p>
            <div className="mt-4 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] p-3 text-xs whitespace-pre-wrap text-[var(--ps-text-primary)]">
              {previewItem.body}
            </div>
            {previewItem.ctaLabel && (
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="font-mono text-[var(--ps-text-secondary)]">
                  CTA: {previewItem.ctaHref || "#"}
                </span>
                <span className="ps-btn-primary rounded-lg px-3 py-1.5 font-semibold">
                  {previewItem.ctaLabel}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminPortalShell>
  );
}
