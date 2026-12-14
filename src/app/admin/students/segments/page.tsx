"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Filter, Plus, Tag, Trash2 } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient } from "@/lib/apiClient";

interface TagRecord {
  _id: string;
  name: string;
  slug: string;
  color: string;
  description: string;
  studentCount: number;
}

interface SegmentRule {
  field: string;
  operator: string;
  value: string;
}

interface SegmentRecord {
  _id: string;
  name: string;
  description: string;
  matchMode: "all" | "any";
  rules: SegmentRule[];
}

export default function AdminTagsAndSegmentsPage() {
  const [tab, setTab] = useState<"tags" | "segments">("tags");
  const [tags, setTags] = useState<TagRecord[]>([]);
  const [segments, setSegments] = useState<SegmentRecord[]>([]);

  const [tagName, setTagName] = useState("");
  const [tagColor, setTagColor] = useState("#163D73");
  const [tagDesc, setTagDesc] = useState("");

  const [segName, setSegName] = useState("");
  const [matchMode, setMatchMode] = useState<"all" | "any">("all");
  const [rules, setRules] = useState<SegmentRule[]>([
    { field: "destinationDecision", operator: "equals", value: "decided" },
  ]);
  const [evalResult, setEvalResult] = useState<{
    totalMatched: number;
    preview: {
      studentUserId: string;
      studentId: string;
      fullName: string;
      email: string;
      emailVerified: boolean;
      targetCountryCode: string | null;
    }[];
  } | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [tRes, sRes] = await Promise.allSettled([
      apiClient.get<{ tags: TagRecord[] }>("/admin/tags"),
      apiClient.get<{ segments: SegmentRecord[] }>("/admin/segments"),
    ]);
    if (tRes.status === "fulfilled") setTags(tRes.value.tags);
    if (sRes.status === "fulfilled") setSegments(sRes.value.segments);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateTag = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    await apiClient.post("/admin/tags", {
      name: tagName.trim(),
      color: tagColor,
      description: tagDesc.trim(),
    });
    setTagName("");
    setTagDesc("");
    setFeedback("Student tag created.");
    await loadData();
  };

  const handleDeleteTag = async (id: string) => {
    await apiClient.delete(`/admin/tags/${id}`);
    setFeedback("Tag deleted and detached from student profiles.");
    await loadData();
  };

  const handleEvaluateSegment = async () => {
    const res = await apiClient.post<{
      totalMatched: number;
      preview: {
        studentUserId: string;
        studentId: string;
        fullName: string;
        email: string;
        emailVerified: boolean;
        targetCountryCode: string | null;
      }[];
    }>("/admin/segments/evaluate", {
      matchMode,
      rules,
    });
    setEvalResult(res);
  };

  const handleSaveSegment = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!segName.trim()) return;
    await apiClient.post("/admin/segments", {
      name: segName.trim(),
      matchMode,
      rules,
    });
    setSegName("");
    setFeedback("Dynamic segment saved.");
    await loadData();
  };

  const handleLoadSavedSegment = async (seg: SegmentRecord) => {
    setMatchMode(seg.matchMode);
    setRules(seg.rules);
    const res = await apiClient.post<{
      totalMatched: number;
      preview: {
        studentUserId: string;
        studentId: string;
        fullName: string;
        email: string;
        emailVerified: boolean;
        targetCountryCode: string | null;
      }[];
    }>("/admin/segments/evaluate", {
      matchMode: seg.matchMode,
      rules: seg.rules,
    });
    setEvalResult(res);
  };

  return (
    <AdminPortalShell
      title="Student Tags & Dynamic Segments"
      subtitle="Manual Cohorts, Tag Lifecycle Management & Live AND/OR MongoDB Segmentation"
    >
      <div className="space-y-6 text-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("tags")}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === "tags"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Tag Management ({tags.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("segments")}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === "segments"
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Dynamic Segment Builder ({segments.length})
          </button>
        </div>

        {feedback && (
          <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-emerald-300">
            {feedback}
          </p>
        )}

        {tab === "tags" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form onSubmit={handleCreateTag} className="glass-obsidian rounded-2xl p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Tag className="h-4 w-4 text-[#D4AF37]" />
                <span>Create Student Tag</span>
              </h2>
              <input
                type="text"
                required
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                placeholder="Tag Name (e.g. Exam Approaching)"
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <div className="flex items-center gap-3">
                <span className="text-slate-400">Colour Swatch:</span>
                <input
                  type="color"
                  value={tagColor}
                  onChange={(e) => setTagColor(e.target.value)}
                  className="h-8 w-14 rounded-lg border border-white/15"
                />
              </div>
              <textarea
                rows={2}
                value={tagDesc}
                onChange={(e) => setTagDesc(e.target.value)}
                placeholder="Purpose of tag..."
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <button type="submit" className="btn-gold w-full rounded-xl px-4 py-2 font-semibold">
                Save Tag
              </button>
            </form>

            <div className="glass-obsidian rounded-2xl p-5 lg:col-span-2 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                    <th className="p-2.5">Tag Name</th>
                    <th className="p-2.5">Slug</th>
                    <th className="p-2.5">Students</th>
                    <th className="p-2.5">Description</th>
                    <th className="p-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tags.map((t) => (
                    <tr key={t._id} className="border-b border-white/10">
                      <td className="p-2.5">
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: t.color }}
                          />
                          {t.name}
                        </span>
                      </td>
                      <td className="p-2.5 font-mono text-[#38BDF8]">{t.slug}</td>
                      <td className="p-2.5 font-semibold">{t.studentCount}</td>
                      <td className="p-2.5 text-slate-400">{t.description}</td>
                      <td className="p-2.5 text-right space-x-2">
                        <Link
                          href={`/admin/students/?tab=all`}
                          className="text-[#38BDF8] hover:underline"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTag(t._id)}
                          aria-label={`Delete ${t.name}`}
                          className="text-rose-400 hover:underline"
                        >
                          <Trash2 className="inline h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "segments" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="glass-obsidian rounded-2xl p-5 space-y-4 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Filter className="h-4 w-4 text-[#38BDF8]" />
                  <span>Dynamic AND/OR Segment Builder</span>
                </h2>
                <select
                  value={matchMode}
                  onChange={(e) => setMatchMode(e.target.value as "all" | "any")}
                  className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
                >
                  <option value="all">Match ALL conditions (AND)</option>
                  <option value="any">Match ANY condition (OR)</option>
                </select>
              </div>

              <div className="space-y-2">
                {rules.map((r, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                    <select
                      value={r.field}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, field: e.target.value } : item))
                        )
                      }
                      className="rounded-xl border border-white/15 bg-[#050E1D] px-2.5 py-2"
                    >
                      <option value="destinationDecision">Destination Decision</option>
                      <option value="targetCountryCode">Target Country Code</option>
                      <option value="emailVerified">Email Verified (true/false)</option>
                      <option value="paymentStatus">Payment Status (paid/unpaid)</option>
                      <option value="hasMentor">Has Mentor (true/false)</option>
                      <option value="tag">CRM Tag Slug</option>
                    </select>
                    <select
                      value={r.operator}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, operator: e.target.value } : item
                          )
                        )
                      }
                      className="rounded-xl border border-white/15 bg-[#050E1D] px-2.5 py-2"
                    >
                      <option value="equals">Equals</option>
                      <option value="not_equals">Does Not Equal</option>
                    </select>
                    <input
                      type="text"
                      value={r.value}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                        )
                      }
                      placeholder="Value (US, AE, UNDECIDED, true, paid)"
                      className="rounded-xl border border-white/15 bg-[#050E1D] px-2.5 py-2"
                    />
                    <button
                      type="button"
                      onClick={() => setRules((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-xl border border-rose-500/30 px-2.5 py-2 text-rose-400"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRules((prev) => [
                      ...prev,
                      { field: "emailVerified", operator: "equals", value: "true" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Rule</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleEvaluateSegment()}
                  className="btn-cerulean rounded-xl px-4 py-2 font-semibold"
                >
                  Evaluate Live Count
                </button>
              </div>

              <form onSubmit={handleSaveSegment} className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                <input
                  type="text"
                  value={segName}
                  onChange={(e) => setSegName(e.target.value)}
                  placeholder="Save segment name..."
                  className="flex-1 rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
                <button type="submit" className="btn-gold rounded-xl px-4 py-2 font-semibold">
                  Save Segment
                </button>
              </form>

              {evalResult && (
                <div className="rounded-2xl border border-[#38BDF8]/30 bg-[#050E1D] p-4 space-y-2">
                  <strong className="text-white">
                    Live MongoDB Match Count: {evalResult.totalMatched} student(s)
                  </strong>
                  <div className="space-y-1">
                    {evalResult.preview.map((st) => (
                      <div key={st.studentUserId} className="flex justify-between border-b border-white/5 py-1">
                        <span>
                          <code className="text-[#38BDF8] mr-2">{st.studentId}</code>
                          {st.fullName} ({st.targetCountryCode || "UNDECIDED"})
                        </span>
                        <StatusBadge status={st.emailVerified ? "verified" : "pending"} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-obsidian rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">Saved Segments ({segments.length})</h2>
              {segments.length === 0 ? (
                <p className="text-slate-400">No saved segments yet.</p>
              ) : (
                segments.map((seg) => (
                  <div
                    key={seg._id}
                    className="rounded-xl border border-white/10 bg-[#050E1D] p-3 space-y-1.5"
                  >
                    <strong className="text-white">{seg.name}</strong>
                    <p className="text-[11px] text-slate-400">
                      {seg.matchMode.toUpperCase()} · {seg.rules.length} condition(s)
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleLoadSavedSegment(seg)}
                      className="text-[#38BDF8] font-semibold hover:underline"
                    >
                      Run Segment →
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </AdminPortalShell>
  );
}
