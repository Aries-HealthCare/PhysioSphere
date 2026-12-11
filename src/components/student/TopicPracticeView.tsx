"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Filter,
  Loader2,
  PlayCircle,
  RefreshCcw,
  XCircle,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const EXAM_CATEGORIES = ["NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;

export interface TopicSummaryItem {
  subject: string;
  topic: string;
  clinicalSystem: string;
  questionCount: number;
  difficulties: { easy: number; moderate: number; hard: number };
  examCategories: string[];
}

export interface PracticeQuestion {
  questionCode: string;
  examCategories: string[];
  countryCode: string;
  subject: string;
  topic: string;
  clinicalSystem: string;
  difficulty: string;
  questionText: string;
  options: { key: string; text: string }[];
  blueprintTag?: string;
}

interface PracticeCheckFeedback {
  questionCode: string;
  selectedOptionKey: string;
  isCorrect: boolean;
  correctOptionKey: string;
  correctRationale: string;
  distractorExplanations: Record<string, string>;
  clinicalReferences: string[];
}

export function TopicPracticeView({
  initialTopics,
  initialQuestions,
}: {
  initialTopics?: TopicSummaryItem[];
  initialQuestions?: PracticeQuestion[];
}) {
  const [topics, setTopics] = useState<TopicSummaryItem[]>(initialTopics ?? []);
  const [examFilter, setExamFilter] = useState<string>("");
  const [subjectFilter, setSubjectFilter] = useState<string>("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("");
  const [limit, setLimit] = useState<number>(10);

  const [tab, setTab] = useState<"browse" | "practice" | "bookmarks">(
    initialQuestions ? "practice" : "browse"
  );
  const [loadingTopics, setLoadingTopics] = useState(!initialTopics);
  const [loadingSet, setLoadingSet] = useState(false);

  const [practiceQuestions, setPracticeQuestions] = useState<PracticeQuestion[]>(
    initialQuestions ?? []
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedFeedback, setCheckedFeedback] = useState<Record<string, PracticeCheckFeedback>>(
    {}
  );
  const [checkingCode, setCheckingCode] = useState<string | null>(null);

  const [bookmarkedCodes, setBookmarkedCodes] = useState<string[]>([]);
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<PracticeQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadTopics = useCallback(async () => {
    setLoadingTopics(true);
    setError(null);
    try {
      const qs = examFilter ? `?examCategory=${encodeURIComponent(examFilter)}` : "";
      const res = await apiClient.get<{ topics: TopicSummaryItem[] }>(
        `/examinations/topics/summary${qs}`
      );
      setTopics(res.topics);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not load topics.");
    } finally {
      setLoadingTopics(false);
    }
  }, [examFilter]);

  const loadBookmarks = useCallback(async () => {
    try {
      const res = await apiClient.get<{
        bookmarkedQuestionCodes: string[];
        questions: PracticeQuestion[];
      }>("/students/me/bookmarks");
      setBookmarkedCodes(res.bookmarkedQuestionCodes);
      setBookmarkedQuestions(res.questions);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    if (!initialTopics) {
      void loadTopics();
    }
    void loadBookmarks();
  }, [initialTopics, loadTopics, loadBookmarks]);

  const startPracticeSet = async (overrides?: {
    subject?: string;
    topic?: string;
    clinicalSystem?: string;
  }) => {
    setLoadingSet(true);
    setError(null);
    try {
      const res = await apiClient.post<{ questions: PracticeQuestion[]; totalAvailable: number }>(
        "/examinations/topics/practice-set",
        {
          ...(examFilter ? { examCategory: examFilter } : {}),
          ...(overrides?.subject || subjectFilter
            ? { subject: overrides?.subject || subjectFilter }
            : {}),
          ...(overrides?.topic ? { topic: overrides.topic } : {}),
          ...(overrides?.clinicalSystem ? { clinicalSystem: overrides.clinicalSystem } : {}),
          ...(difficultyFilter ? { difficulty: difficultyFilter } : {}),
          limit,
        }
      );
      setPracticeQuestions(res.questions);
      setSelectedAnswers({});
      setCheckedFeedback({});
      setTab("practice");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not start practice set.");
    } finally {
      setLoadingSet(false);
    }
  };

  const handleCheckAnswer = async (questionCode: string) => {
    const selectedOptionKey = selectedAnswers[questionCode];
    if (!selectedOptionKey) return;
    setCheckingCode(questionCode);
    try {
      const res = await apiClient.post<PracticeCheckFeedback>(
        "/examinations/topics/practice-check",
        { questionCode, selectedOptionKey }
      );
      setCheckedFeedback((prev) => ({ ...prev, [questionCode]: res }));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not evaluate answer.");
    } finally {
      setCheckingCode(null);
    }
  };

  const handleToggleBookmark = async (questionCode: string) => {
    try {
      const res = await apiClient.post<{
        bookmarkedQuestionCodes: string[];
        bookmarked: boolean;
      }>("/students/me/bookmarks", { questionCode, action: "toggle" });
      setBookmarkedCodes(res.bookmarkedQuestionCodes);
      void loadBookmarks();
    } catch {
      // Non-blocking
    }
  };

  const subjects = Array.from(new Set(topics.map((t) => t.subject)));
  const filteredTopics = topics.filter((t) =>
    subjectFilter ? t.subject === subjectFilter : true
  );

  const renderQuestionRunner = (items: PracticeQuestion[]) => (
    <div className="space-y-4">
      {items.length === 0 ? (
        <div className="glass-obsidian rounded-2xl p-8 text-center text-xs text-slate-400">
          No approved practice questions match these filters yet. Adjust your selection or choose a topic from the directory.
        </div>
      ) : (
        items.map((q, idx) => {
          const selected = selectedAnswers[q.questionCode] || "";
          const fb = checkedFeedback[q.questionCode];
          const isBookmarked = bookmarkedCodes.includes(q.questionCode);

          return (
            <div
              key={q.questionCode}
              className="glass-obsidian rounded-3xl border border-white/10 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-[#163D73] px-2.5 py-0.5 font-semibold text-[#7DD3FC]">
                    Q{idx + 1} · {q.questionCode}
                  </span>
                  <span className="text-slate-300">
                    {q.subject} · {q.topic}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 capitalize text-slate-300">
                    {q.difficulty}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void handleToggleBookmark(q.questionCode)}
                  aria-label={`Bookmark ${q.questionCode}`}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                    isBookmarked
                      ? "border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#FFE5A0]"
                      : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="h-3.5 w-3.5" />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" />
                  )}
                  <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed font-medium text-white">
                {q.questionText}
              </p>

              <div className="mt-4 space-y-2">
                {q.options.map((opt) => {
                  const isChosen = selected === opt.key;
                  const isCorrectOpt = fb && fb.correctOptionKey === opt.key;
                  const isWrongChosen = fb && isChosen && !fb.isCorrect;

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={Boolean(fb)}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [q.questionCode]: opt.key,
                        }))
                      }
                      className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-xs transition-all ${
                        isCorrectOpt
                          ? "border-emerald-400 bg-emerald-950/40 text-emerald-100"
                          : isWrongChosen
                          ? "border-rose-400 bg-rose-950/40 text-rose-100"
                          : isChosen
                          ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#FFE5A0]"
                          : "border-white/10 bg-[#071426]/65 text-slate-200 hover:border-white/30"
                      }`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                        {opt.key}
                      </span>
                      <span className="flex-1 leading-relaxed">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {!fb ? (
                  <button
                    type="button"
                    disabled={!selected || checkingCode === q.questionCode}
                    onClick={() => void handleCheckAnswer(q.questionCode)}
                    className="btn-cerulean inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                  >
                    {checkingCode === q.questionCode && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Check Answer</span>
                  </button>
                ) : (
                  <div className="w-full space-y-2 rounded-2xl border border-white/15 bg-[#071426] p-4 text-xs">
                    <div className="flex items-center gap-2 font-semibold">
                      {fb.isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Correct Answer ({fb.correctOptionKey})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-rose-300">
                          <XCircle className="h-4 w-4" /> Incorrect — Correct option is{" "}
                          {fb.correctOptionKey}
                        </span>
                      )}
                    </div>
                    <p className="leading-relaxed text-slate-200">{fb.correctRationale}</p>
                    {Object.entries(fb.distractorExplanations || {}).length > 0 && (
                      <div className="border-t border-white/10 pt-2 text-[11px] text-slate-400">
                        {Object.entries(fb.distractorExplanations).map(([key, expl]) => (
                          <p key={key}>
                            <strong className="text-slate-300">Option {key}:</strong> {expl}
                          </p>
                        ))}
                      </div>
                    )}
                    {fb.clinicalReferences.length > 0 && (
                      <p className="text-[11px] text-[#38BDF8]">
                        Reference: {fb.clinicalReferences.join(" · ")}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Clinical Blueprint Drill Engine
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
              Topic-Wise Preparation &amp; Practice
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Practise clinically reviewed questions grouped by licensing blueprint, subject, and difficulty. Answer keys remain server-protected until you check each response.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("browse")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === "browse"
                  ? "bg-[#D4AF37] text-[#071426]"
                  : "border border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              Browse Topics ({filteredTopics.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("practice")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === "practice"
                  ? "bg-[#D4AF37] text-[#071426]"
                  : "border border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              Active Set ({practiceQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("bookmarks")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === "bookmarks"
                  ? "bg-[#D4AF37] text-[#071426]"
                  : "border border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              Bookmarks ({bookmarkedCodes.length})
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value)}
            aria-label="Filter by examination"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          >
            <option value="">All Examinations</option>
            {EXAM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replace("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          >
            <option value="">All Clinical Subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            aria-label="Filter by difficulty"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="hard">Hard</option>
          </select>

          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            aria-label="Question count"
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          >
            <option value={5}>5 Questions</option>
            <option value={10}>10 Questions</option>
            <option value={20}>20 Questions</option>
            <option value={30}>30 Questions</option>
          </select>

          <button
            type="button"
            disabled={loadingSet}
            onClick={() => void startPracticeSet()}
            className="btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {loadingSet ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <PlayCircle className="h-3.5 w-3.5" />
            )}
            <span>Start Filtered Drill</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {tab === "browse" && (
        <div>
          {loadingTopics ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
            </div>
          ) : filteredTopics.length === 0 ? (
            <div className="glass-obsidian rounded-3xl p-8 text-center text-xs text-slate-400">
              <BookOpen className="mx-auto h-10 w-10 text-[#38BDF8]" />
              <p className="mt-3 text-sm font-semibold text-white">
                No approved topic clusters found for this filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setExamFilter("");
                  setSubjectFilter("");
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] underline"
              >
                <RefreshCcw className="h-3.5 w-3.5" /> Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((item) => (
                <div
                  key={`${item.subject}-${item.topic}-${item.clinicalSystem}`}
                  className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#38BDF8] uppercase">
                      <span>{item.subject}</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[#FFE5A0]">
                        {item.questionCount} Approved Qs
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-white">
                      {item.topic}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-400">
                      System: {item.clinicalSystem} · E:{item.difficulties.easy} M:
                      {item.difficulties.moderate} H:{item.difficulties.hard}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {item.examCategories.map((ec) => (
                        <span
                          key={ec}
                          className="rounded-full border border-white/10 bg-[#071426] px-2 py-0.5 text-[10px] text-slate-300"
                        >
                          {ec}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={loadingSet}
                    onClick={() =>
                      void startPracticeSet({
                        subject: item.subject,
                        topic: item.topic,
                      })
                    }
                    className="btn-cerulean mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Filter className="h-3.5 w-3.5" />
                    <span>Practise This Topic</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "practice" && renderQuestionRunner(practiceQuestions)}
      {tab === "bookmarks" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Award className="h-4 w-4 text-[#D4AF37]" />
            <span>
              Your saved clinical revision bookmarks ({bookmarkedQuestions.length} loaded).
            </span>
          </div>
          {renderQuestionRunner(bookmarkedQuestions)}
        </div>
      )}
    </div>
  );
}
