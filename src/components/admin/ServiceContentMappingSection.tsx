"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckSquare,
  FileCheck2,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import type {
  ContentCatalogPayload,
  MasterServiceRecord,
  MockAccessModel,
  ServiceContentMapping,
  ServiceMockTestConfig,
} from "@/types/personalisation";

const ACCESS_MODEL_LABELS: Record<
  MockAccessModel,
  { title: string; subtitle: string }
> = {
  none: {
    title: "No Mock Test Access",
    subtitle: "Do not unlock any mock examinations with this service",
  },
  specific_exams: {
    title: "Specific Mock Test Selection",
    subtitle: "Grant access strictly to the checked mock examinations below",
  },
  single_exam: {
    title: "Single Mock Test",
    subtitle: "Grant access to exactly one selected mock examination",
  },
  full_library: {
    title: "Complete Examination Library",
    subtitle: "Grant access to all published mocks in the selected examination",
  },
  flexible_credits: {
    title: "Flexible Mock Test Credits",
    subtitle: "Allocate pooled credits redeemable on eligible mocks in the library",
  },
  subscription: {
    title: "Subscription-Based Access",
    subtitle: "Time-windowed exam access with configurable unlimited or capped attempts",
  },
};

export interface ServiceContentMappingSectionProps {
  category: string;
  currentServiceCode: string;
  catalog: ContentCatalogPayload | null;
  loadingCatalog: boolean;
  allServices: MasterServiceRecord[];
  mockTestConfig: ServiceMockTestConfig;
  contentMapping: ServiceContentMapping;
  onChangeMockConfig: (next: ServiceMockTestConfig) => void;
  onChangeContentMapping: (next: ServiceContentMapping) => void;
}

export function ServiceContentMappingSection({
  category,
  currentServiceCode,
  catalog,
  loadingCatalog,
  allServices,
  mockTestConfig,
  contentMapping,
  onChangeMockConfig,
  onChangeContentMapping,
}: ServiceContentMappingSectionProps) {
  const [examSearch, setExamSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [examCatFilter, setExamCatFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const lowCat = category.toLowerCase();
  const isMockFocused =
    lowCat.includes("mock") || lowCat.includes("combined") || lowCat.includes("other");
  const isCoachingFocused =
    lowCat.includes("coach") || lowCat.includes("mentor") || lowCat.includes("combined");
  const isQbankFocused =
    lowCat.includes("question") || lowCat.includes("topic") || lowCat.includes("combined");
  const isStudyFocused =
    lowCat.includes("study") || lowCat.includes("combined");
  const isDocFocused =
    lowCat.includes("doc") ||
    lowCat.includes("credential") ||
    lowCat.includes("sop") ||
    lowCat.includes("licensing");

  const filteredExams = useMemo(() => {
    const list = catalog?.mockTests || [];
    const q = examSearch.trim().toLowerCase();
    return list.filter((e) => {
      if (countryFilter !== "ALL" && e.countryCode !== countryFilter) return false;
      if (examCatFilter !== "ALL" && e.examCategory !== examCatFilter) return false;
      if (difficultyFilter !== "ALL" && e.difficultyTier !== difficultyFilter) return false;
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (
        q &&
        !e.examCode.toLowerCase().includes(q) &&
        !e.title.toLowerCase().includes(q) &&
        !e.examCategory.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog, examSearch, countryFilter, examCatFilter, difficultyFilter, statusFilter]);

  const toggleExamSelection = (examId: string, examCode: string) => {
    const exists = mockTestConfig.mappedExamCodes.includes(examCode);
    if (mockTestConfig.accessModel === "single_exam") {
      onChangeMockConfig({
        ...mockTestConfig,
        mappedExamIds: exists ? [] : [examId],
        mappedExamCodes: exists ? [] : [examCode],
      });
      return;
    }
    const nextCodes = exists
      ? mockTestConfig.mappedExamCodes.filter((c) => c !== examCode)
      : [...mockTestConfig.mappedExamCodes, examCode];
    const nextIds = exists
      ? mockTestConfig.mappedExamIds.filter((id) => id !== examId)
      : [...mockTestConfig.mappedExamIds, examId];
    onChangeMockConfig({
      ...mockTestConfig,
      mappedExamIds: nextIds,
      mappedExamCodes: nextCodes,
    });
  };

  const selectAllFiltered = () => {
    const mergedCodes = Array.from(
      new Set([...mockTestConfig.mappedExamCodes, ...filteredExams.map((e) => e.examCode)])
    );
    const mergedIds = Array.from(
      new Set([...mockTestConfig.mappedExamIds, ...filteredExams.map((e) => e._id)])
    );
    onChangeMockConfig({
      ...mockTestConfig,
      accessModel:
        mockTestConfig.accessModel === "none" ? "specific_exams" : mockTestConfig.accessModel,
      mappedExamCodes: mergedCodes,
      mappedExamIds: mergedIds,
    });
  };

  const deselectAllExams = () => {
    onChangeMockConfig({
      ...mockTestConfig,
      mappedExamCodes: [],
      mappedExamIds: [],
    });
  };

  const selectedCount = mockTestConfig.mappedExamCodes.length;
  const totalPermittedAttempts =
    mockTestConfig.accessModel === "specific_exams" ||
    mockTestConfig.accessModel === "single_exam"
      ? selectedCount * Math.max(1, mockTestConfig.attemptsPerExam || 1)
      : mockTestConfig.accessModel === "flexible_credits"
        ? mockTestConfig.pooledCredits
        : mockTestConfig.unlimitedAttempts
          ? null
          : mockTestConfig.pooledCredits || selectedCount * (mockTestConfig.attemptsPerExam || 1);

  return (
    <div className="space-y-5 text-xs">
      {/* Mock Test Content Mapping */}
      <div className="ps-card rounded-2xl border border-[var(--ps-border)] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--ps-text-primary)]">
              <CheckSquare className="h-4 w-4 text-[var(--ps-blue)]" />
              <span>
                Mock Test Content Mapping{" "}
                {isMockFocused ? "(Primary for Selected Category)" : "(Optional Inclusion)"}
              </span>
            </h4>
            <p className="mt-0.5 text-[11px] text-[var(--ps-text-muted)]">
              Attach real examinations from the Mock Tests database. Non-mock services leave this set to No Mock Test Access.
            </p>
          </div>
          {loadingCatalog && (
            <span className="text-[11px] text-[var(--ps-accent)]">Loading live examination catalog...</span>
          )}
        </div>

        {/* Access Model Cards */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(ACCESS_MODEL_LABELS) as MockAccessModel[]).map((modelKey) => {
            const meta = ACCESS_MODEL_LABELS[modelKey];
            const active = mockTestConfig.accessModel === modelKey;
            return (
              <button
                key={modelKey}
                type="button"
                onClick={() =>
                  onChangeMockConfig({
                    ...mockTestConfig,
                    accessModel: modelKey,
                    ...(modelKey === "single_exam" && mockTestConfig.mappedExamCodes.length > 1
                      ? {
                          mappedExamCodes: mockTestConfig.mappedExamCodes.slice(0, 1),
                          mappedExamIds: mockTestConfig.mappedExamIds.slice(0, 1),
                        }
                      : {}),
                  })
                }
                className={`rounded-xl border p-3 text-left transition-all ${
                  active
                    ? "border-[var(--ps-accent)] bg-[var(--ps-accent-soft)] text-[var(--ps-text-primary)]"
                    : "border-[var(--ps-border)] bg-[var(--ps-surface-muted)] text-[var(--ps-text-secondary)] hover:border-[var(--ps-border-strong)]"
                }`}
              >
                <p className="font-semibold text-[var(--ps-text-primary)]">{meta.title}</p>
                <p className="mt-0.5 text-[10px] text-[var(--ps-text-muted)]">{meta.subtitle}</p>
              </button>
            );
          })}
        </div>

        {mockTestConfig.accessModel !== "none" && (
          <>
            {/* Attempts & Credit Calculation Bar */}
            <div className="ps-card-muted grid grid-cols-1 gap-3 rounded-xl border border-[var(--ps-border)] p-3.5 md:grid-cols-4">
              <label className="space-y-1">
                <span className="text-[11px] text-[var(--ps-text-secondary)]">Attempts Per Mapped Exam</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={mockTestConfig.attemptsPerExam}
                  onChange={(e) =>
                    onChangeMockConfig({
                      ...mockTestConfig,
                      attemptsPerExam: Math.max(1, Number(e.target.value || 1)),
                    })
                  }
                  className="ps-input w-full rounded-lg px-2.5 py-1.5"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-[var(--ps-text-secondary)]">Flexible / Pooled Credits</span>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={mockTestConfig.pooledCredits}
                  onChange={(e) =>
                    onChangeMockConfig({
                      ...mockTestConfig,
                      pooledCredits: Math.max(0, Number(e.target.value || 0)),
                    })
                  }
                  className="ps-input w-full rounded-lg px-2.5 py-1.5"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-[var(--ps-text-secondary)]">Retake Policy</span>
                <select
                  value={mockTestConfig.retakePolicy}
                  onChange={(e) =>
                    onChangeMockConfig({
                      ...mockTestConfig,
                      retakePolicy: e.target.value as ServiceMockTestConfig["retakePolicy"],
                    })
                  }
                  className="ps-input w-full rounded-lg px-2.5 py-1.5"
                >
                  <option value="immediate">Immediate Retake Permitted</option>
                  <option value="cooldown_24h">24-Hour Cooldown Between Attempts</option>
                  <option value="admin_reset_only">Require Admin Reset</option>
                </select>
              </label>

              <div className="flex flex-col justify-center gap-1.5 text-[11px] text-[var(--ps-text-primary)]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={mockTestConfig.unlimitedAttempts}
                    onChange={(e) =>
                      onChangeMockConfig({
                        ...mockTestConfig,
                        unlimitedAttempts: e.target.checked,
                      })
                    }
                  />
                  <span>Unlimited Attempts During Validity</span>
                </label>
                {mockTestConfig.accessModel === "full_library" && (
                  <label className="inline-flex items-center gap-2 text-[var(--ps-blue)]">
                    <input
                      type="checkbox"
                      checked={mockTestConfig.includeFuturePublishedExams}
                      onChange={(e) =>
                        onChangeMockConfig({
                          ...mockTestConfig,
                          includeFuturePublishedExams: e.target.checked,
                        })
                      }
                    />
                    <span>Auto-include Newly Published Mocks</span>
                  </label>
                )}
              </div>
            </div>

            {/* Live Calculation Formula Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--ps-accent)] bg-[var(--ps-accent-soft)] px-4 py-2.5 text-[var(--ps-text-primary)]">
              <span className="flex items-center gap-1.5 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-[var(--ps-accent)]" />
                Live Entitlement Calculation:{" "}
                {mockTestConfig.accessModel === "specific_exams" ||
                mockTestConfig.accessModel === "single_exam"
                  ? `${selectedCount} selected mock tests × ${mockTestConfig.attemptsPerExam} attempt(s) each = ${totalPermittedAttempts} permitted examination attempts`
                  : totalPermittedAttempts === null
                    ? "Unlimited attempts during active service validity"
                    : `${totalPermittedAttempts} flexible examination credits included`}
              </span>
              <span className="font-mono text-[11px] font-semibold">
                {selectedCount} exam(s) attached
              </span>
            </div>

            {/* Search, Filter & Bulk Selection Controls */}
            {(mockTestConfig.accessModel === "specific_exams" ||
              mockTestConfig.accessModel === "single_exam" ||
              mockTestConfig.accessModel === "subscription") && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--ps-text-muted)]" />
                    <input
                      type="text"
                      value={examSearch}
                      onChange={(e) => setExamSearch(e.target.value)}
                      placeholder="Filter mock tests by title, code or authority..."
                      className="ps-input w-full rounded-lg py-1.5 pl-8 pr-3"
                    />
                  </div>
                  <select
                    value={countryFilter}
                    onChange={(e) => setCountryFilter(e.target.value)}
                    aria-label="Filter mock tests by country"
                    className="ps-input rounded-lg px-2.5 py-1.5"
                  >
                    <option value="ALL">All Countries</option>
                    <option value="CA">Canada</option>
                    <option value="US">USA</option>
                    <option value="AU">Australia</option>
                    <option value="AE">UAE</option>
                    <option value="UK">UK</option>
                  </select>
                  <select
                    value={examCatFilter}
                    onChange={(e) => setExamCatFilter(e.target.value)}
                    aria-label="Filter mock tests by exam"
                    className="ps-input rounded-lg px-2.5 py-1.5"
                  >
                    <option value="ALL">All Exams</option>
                    <option value="CPTE_WRITTEN">CPTE Written</option>
                    <option value="NPTE">NPTE</option>
                    <option value="APC_WRITTEN">APC Written</option>
                    <option value="DHA">DHA</option>
                    <option value="DOH">DOH</option>
                    <option value="MOHAP">MOHAP</option>
                  </select>
                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="ps-input rounded-lg px-2.5 py-1.5"
                  >
                    <option value="ALL">All Difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="hard">Hard</option>
                    <option value="hardest">Hardest</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="ps-input rounded-lg px-2.5 py-1.5"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  {mockTestConfig.accessModel !== "single_exam" && (
                    <button
                      type="button"
                      onClick={selectAllFiltered}
                      className="ps-btn-secondary rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                    >
                      Select All ({filteredExams.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={deselectAllExams}
                    className="ps-btn-secondary rounded-lg px-2.5 py-1.5 text-[11px]"
                  >
                    Deselect All
                  </button>
                </div>

                <div className="ps-card max-h-60 overflow-y-auto rounded-xl border border-[var(--ps-border)]">
                  <table className="w-full text-left text-[11px]">
                    <thead className="sticky top-0 bg-[var(--ps-surface-muted)] text-[10px] uppercase text-[var(--ps-text-muted)]">
                      <tr>
                        <th className="p-2.5">Map</th>
                        <th className="p-2.5">Mock Test ID</th>
                        <th className="p-2.5">Exam Name</th>
                        <th className="p-2.5">Country / Exam</th>
                        <th className="p-2.5">Questions / Dur</th>
                        <th className="p-2.5">Ver / Status</th>
                        <th className="p-2.5">Attempts</th>
                        <th className="p-2.5">Service Links</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--ps-border)]">
                      {filteredExams.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="p-4 text-center text-[var(--ps-text-muted)]">
                            No mock tests match your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredExams.map((exam) => {
                          const checked = mockTestConfig.mappedExamCodes.includes(exam.examCode);
                          return (
                            <tr
                              key={exam.examCode}
                              onClick={() => toggleExamSelection(exam._id, exam.examCode)}
                              className={`cursor-pointer ${
                                checked
                                  ? "bg-[var(--ps-accent-soft)] text-[var(--ps-text-primary)]"
                                  : "hover:bg-[var(--ps-surface-hover)]"
                              }`}
                            >
                              <td className="p-2.5">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {}}
                                  aria-label={`Select mock ${exam.examCode}`}
                                />
                              </td>
                              <td className="p-2.5 font-mono font-semibold text-[var(--ps-accent)]">
                                {exam.examCode}
                              </td>
                              <td className="p-2.5 font-medium text-[var(--ps-text-primary)]">{exam.title}</td>
                              <td className="p-2.5 text-[var(--ps-text-secondary)]">
                                {exam.countryCode} · {exam.examCategory}
                              </td>
                              <td className="p-2.5 font-mono text-[var(--ps-text-secondary)]">
                                {exam.questionCount} Q · {exam.durationMinutes}m
                              </td>
                              <td className="p-2.5">
                                <span className="rounded bg-[var(--ps-surface-muted)] px-1.5 py-0.5 text-[10px] text-[var(--ps-text-secondary)]">
                                  v{exam.version} · {exam.status}
                                </span>
                              </td>
                              <td className="p-2.5 font-mono text-[var(--ps-text-muted)]">{exam.attemptCount}</td>
                              <td className="p-2.5 font-mono text-[10px] text-[var(--ps-blue)]">
                                {exam.associatedServiceCodes.length > 0
                                  ? exam.associatedServiceCodes.join(", ")
                                  : "None"}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Granular Exam Review & Analytics Permissions */}
            <div className="ps-card-muted flex flex-wrap gap-3 rounded-xl border border-[var(--ps-border)] p-3 text-[11px] text-[var(--ps-text-primary)]">
              {(
                [
                  ["allowReview", "Review Answers"],
                  ["allowExplanations", "Clinical Rationales"],
                  ["allowPerformanceAnalytics", "Performance Analytics"],
                  ["allowTopicAnalysis", "Topic Analysis"],
                  ["allowWeaknessIdentification", "Weakness Detection"],
                  ["allowExamHistory", "Exam History"],
                  ["allowRecommendedResources", "Recommended Study Materials"],
                  ["allowCoachingRecommendations", "Coaching Prompts"],
                  ["allowReset", "Admin Reset Permitted"],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(mockTestConfig[field])}
                    onChange={(e) =>
                      onChangeMockConfig({ ...mockTestConfig, [field]: e.target.checked })
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Category-Specific Resource Mapping */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(isCoachingFocused || true) && (
          <div className="ps-card-muted rounded-2xl border border-[var(--ps-border)] p-4 space-y-2.5">
            <h5 className="flex items-center gap-2 font-semibold text-[var(--ps-text-primary)]">
              <GraduationCap className="h-4 w-4 text-[var(--ps-accent)]" />
              <span>Coaching Programmes &amp; Faculty</span>
            </h5>
            <div className="max-h-32 space-y-1 overflow-y-auto">
              {(catalog?.coachingProgrammes || []).length === 0 ? (
                <p className="text-[11px] text-[var(--ps-text-muted)]">No coaching programmes found.</p>
              ) : (
                (catalog?.coachingProgrammes || []).map((cp) => {
                  const checked = contentMapping.coachingProgrammeCodes.includes(cp.code);
                  return (
                    <label key={cp.code} className="flex items-center gap-2 text-[var(--ps-text-secondary)]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          onChangeContentMapping({
                            ...contentMapping,
                            coachingProgrammeCodes: checked
                              ? contentMapping.coachingProgrammeCodes.filter((c) => c !== cp.code)
                              : [...contentMapping.coachingProgrammeCodes, cp.code],
                          })
                        }
                      />
                      <span className="font-mono text-[var(--ps-accent)]">{cp.code}</span>
                      <span className="truncate">{cp.title}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        )}

        {(isStudyFocused || isQbankFocused || isDocFocused || true) && (
          <div className="ps-card-muted rounded-2xl border border-[var(--ps-border)] p-4 space-y-2.5">
            <h5 className="flex items-center gap-2 font-semibold text-[var(--ps-text-primary)]">
              <BookOpen className="h-4 w-4 text-[var(--ps-blue)]" />
              <span>Study Materials &amp; Question Topics</span>
            </h5>
            <div className="max-h-24 space-y-1 overflow-y-auto">
              {(catalog?.studyMaterials || []).map((sm) => {
                const checked = contentMapping.studyMaterialIds.includes(sm._id);
                return (
                  <label key={sm._id} className="flex items-center gap-2 text-[var(--ps-text-secondary)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChangeContentMapping({
                          ...contentMapping,
                          studyMaterialIds: checked
                            ? contentMapping.studyMaterialIds.filter((id) => id !== sm._id)
                            : [...contentMapping.studyMaterialIds, sm._id],
                        })
                      }
                    />
                    <span className="truncate">{sm.title}</span>
                  </label>
                );
              })}
            </div>
            <label className="block space-y-1">
              <span className="text-[10px] text-[var(--ps-text-muted)]">Question Bank Practice Limit (blank = unlimited)</span>
              <input
                type="number"
                min={1}
                placeholder="e.g. 500 questions"
                value={contentMapping.questionPracticeLimit ?? ""}
                onChange={(e) =>
                  onChangeContentMapping({
                    ...contentMapping,
                    questionPracticeLimit: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="ps-input w-full rounded-lg px-2.5 py-1.5"
              />
            </label>
          </div>
        )}

        <div className="ps-card-muted rounded-2xl border border-[var(--ps-border)] p-4 space-y-2">
          <h5 className="flex items-center gap-2 font-semibold text-[var(--ps-text-primary)]">
            <FileCheck2 className="h-4 w-4 text-emerald-500" />
            <span>Documentation &amp; Compliance Workflow Template</span>
          </h5>
          <select
            value={contentMapping.documentWorkflowTemplate || ""}
            onChange={(e) =>
              onChangeContentMapping({
                ...contentMapping,
                documentWorkflowTemplate: e.target.value || null,
              })
            }
            className="ps-input w-full rounded-lg px-2.5 py-1.5"
          >
            <option value="">None (Not a document workflow service)</option>
            <option value="HCPC_SOP_MAPPING">UK HCPC Standards of Proficiency Mapping</option>
            <option value="CORU_APPLICATION">Ireland CORU Credential &amp; Case Portfolio</option>
            <option value="CAPR_CREDENTIAL_FILING">Canada CAPR Credential Evaluation</option>
            <option value="APC_ASSESSMENT">Australia APC Stage 1 &amp; Written Filing</option>
            <option value="DHA_DATAFLOW">Dubai DHA Primary Source Verification</option>
          </select>
        </div>

        <div className="ps-card-muted rounded-2xl border border-[var(--ps-border)] p-4 space-y-2">
          <h5 className="flex items-center gap-2 font-semibold text-[var(--ps-text-primary)]">
            <Layers className="h-4 w-4 text-[var(--ps-accent)]" />
            <span>Combined Services (Multi-Entitlement Bundle)</span>
          </h5>
          <div className="max-h-24 space-y-1 overflow-y-auto">
            {allServices
              .filter(
                (s) =>
                  s.code !== currentServiceCode.toUpperCase() &&
                  s.status !== "archived"
              )
              .map((s) => {
                const checked = contentMapping.combinedServiceCodes.includes(s.code);
                return (
                  <label key={s.code} className="flex items-center gap-2 text-[var(--ps-text-secondary)]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChangeContentMapping({
                          ...contentMapping,
                          combinedServiceCodes: checked
                            ? contentMapping.combinedServiceCodes.filter((c) => c !== s.code)
                            : [...contentMapping.combinedServiceCodes, s.code],
                        })
                      }
                    />
                    <span className="font-mono text-[var(--ps-accent)]">{s.code}</span>
                    <span className="truncate">{s.name}</span>
                  </label>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
