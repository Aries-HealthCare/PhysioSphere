"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Columns3,
  Compass,
  Download,
  MessageSquare,
  PhoneCall,
  Plus,
  Search,
  Table2,
  Upload,
  UserCheck,
  Users,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import {
  EmptyState,
  ModalDialog,
  PortalCard,
  SectionHeader,
} from "@/components/admin/ui/PortalPrimitives";
import { SlideOverDrawer } from "@/components/admin/ui/SlideOverDrawer";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const LEAD_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "FollowUp",
  "FutureProspect",
  "Converted",
  "Lost",
  "Archived",
] as const;

const LEAD_PIPELINE_STATUSES = [
  "New Lead",
  "Contact Pending",
  "Contacted",
  "Follow-up Required",
  "Counselling Required",
  "Country Selection Pending",
  "Consultation Interested",
  "Consultation Scheduled",
  "Consultation Completed",
  "Student Registration Pending",
  "Student Registered",
  "Package Interested",
  "Payment Pending",
  "Converted",
  "Not Interested",
  "Closed",
] as const;

const KANBAN_STAGES = [
  "New",
  "Contacted",
  "Qualified",
  "FollowUp",
  "FutureProspect",
  "Converted",
] as const;

const LEAD_SOURCE_OPTIONS = [
  { value: "direct_website", label: "Direct Website" },
  { value: "google_organic", label: "Google Search (Organic)" },
  { value: "bing_organic", label: "Bing Organic" },
  { value: "organic_search", label: "Organic Search" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "paid_ads", label: "Paid Ads" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "social_media", label: "Social Media" },
  { value: "email_campaign", label: "Email Campaign" },
  { value: "student_referral", label: "Student Referral" },
  { value: "college_campaign", label: "College Campaign" },
  { value: "referral", label: "Referral" },
  { value: "cold_calling", label: "Cold Calling" },
  { value: "email_enquiry", label: "Email Enquiry" },
  { value: "manual_entry", label: "Manual Entry" },
  { value: "csv_import", label: "CSV Import" },
  { value: "partner_university", label: "Partner University" },
  { value: "offline_event", label: "Offline Event" },
] as const;

const TASK_TYPES = [
  { value: "call", label: "Phone Call" },
  { value: "whatsapp", label: "WhatsApp Follow-up" },
  { value: "email", label: "Email Follow-up" },
  { value: "document_followup", label: "Document Review Follow-up" },
  { value: "demo_session", label: "Counselling / Demo" },
  { value: "other", label: "Other Task" },
] as const;

interface LeadNoteRecord {
  _id?: string;
  authorName: string;
  body: string;
  createdAt: string;
}

interface LeadTaskRecord {
  _id?: string;
  title: string;
  taskType: string;
  dueAt: string;
  status: "open" | "completed" | "cancelled";
  assignedToName?: string | null;
  completedAt?: string | null;
  completionNote?: string | null;
}

interface LeadStageHistoryRecord {
  fromStage: string | null;
  toStage: string;
  changedByName: string;
  reason?: string | null;
  changedAt: string;
}

interface LeadAttributionSnapshot {
  source?: string;
  subsource?: string;
  formType?: string;
  formName?: string;
  landingPage?: string;
  originatingPage?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  capturedAt?: string;
}

interface LeadEnquiryActivity {
  _id?: string;
  enquiryRef: string;
  formType?: string;
  formName?: string;
  originatingPage?: string;
  targetCareerCountry?: string;
  licensingPathway?: string;
  interestedExamination?: string;
  interestedServiceName?: string | null;
  qualification?: string;
  message?: string;
  leadSource?: string;
  submittedAt: string;
}

interface LeadCommunicationEntry {
  _id?: string;
  channel: string;
  direction: string;
  summary: string;
  deliveryStatus?: string;
  recordedByName: string;
  recordedAt: string;
}

interface LeadRow {
  _id: string;
  leadId: string;
  fullName: string;
  email: string;
  countryCallingCode?: string;
  normalizedPhone?: string;
  phoneNumber?: string;
  emailVerifiedStatus?: string;
  cityState?: string;
  preferredPathway?: string;
  targetCountry?: string;
  targetCareerCountry?: string;
  licensingPathway?: string;
  interestedExamination?: string;
  examTimeline?: string;
  qualification?: string;
  qualificationOther?: string;
  leadSource?: string;
  leadSubsource?: string;
  formType?: string;
  formName?: string;
  originatingPage?: string;
  sourcePage?: string;
  landingPage?: string;
  referrer?: string;
  formId?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  firstTouchAttribution?: LeadAttributionSnapshot | null;
  latestTouchAttribution?: LeadAttributionSnapshot | null;
  message?: string;
  status: string;
  pipelineStatus?: string;
  registrationStatus?: "not_registered" | "registered_unverified" | "registered_verified";
  consultationStatus?: string;
  paymentStatus?: string;
  priority?: "low" | "medium" | "high";
  assignedToUserId?: string | null;
  assignedToName?: string | null;
  nextFollowUpAt?: string | null;
  interestedServiceName?: string | null;
  interestedServices?: string[];
  recommendedPackageCode?: string | null;
  expectedPurchaseAmountInr?: number | null;
  isFutureProspect?: boolean;
  nonConversionReason?: string | null;
  linkedStudentUserId?: string | null;
  linkedStudentId?: string | null;
  enquiryCount?: number;
  lastEnquiryAt?: string;
  enquiryActivities?: LeadEnquiryActivity[];
  communicationHistory?: LeadCommunicationEntry[];
  duplicateFlags?: {
    hasConflict?: boolean;
    conflictingLeadIds?: string[];
    conflictReason?: string | null;
    resolution?: string | null;
  };
  consent?: {
    contactPermission?: boolean;
    marketingConsent?: boolean;
    consentTimestamp?: string | null;
  };
  acknowledgementEmail?: {
    status?: string;
    provider?: string | null;
    sentAt?: string | null;
    lastError?: string | null;
  };
  notes?: LeadNoteRecord[];
  tasks?: LeadTaskRecord[];
  stageHistory?: LeadStageHistoryRecord[];
  createdAt: string;
}

interface UnconvertedStudentRow {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  targetCountryCode: string | null;
  destinationDecision: string;
  registeredAt: string;
  linkedLeadId: string | null;
  leadStatus: string | null;
  nonConversionReason: string | null;
}

interface LeadReportSummary {
  totalLeads: number;
  convertedCount: number;
  conversionRatePercent: number;
  totalEnquiries?: number;
  todayEnquiries?: number;
  newUniqueLeads?: number;
  repeatEnquiries?: number;
  organicWebsiteLeads?: number;
  googleSearchLeads?: number;
  byPageCategory?: {
    homepage: number;
    contactUs: number;
    countryPages: number;
    mockTestPages: number;
    consultationPages: number;
    coachingPages: number;
    otherPages: number;
  };
  byQualification?: { qualification: string; count: number }[];
  byTargetCountry?: { targetCountry: string; count: number }[];
  undecidedStudents?: number;
  awaitingFollowUp?: number;
  freeRegistrations?: number;
  verifiedRegistrations?: number;
  leadToRegistrationRatePercent?: number;
  leadToConsultationRatePercent?: number;
  leadToPaidConversionRatePercent?: number;
  revenueFromConvertedLeadsInr?: number;
  bestPerformingLandingPages?: {
    page: string;
    enquiries: number;
    uniqueLeads: number;
    registered: number;
    paid: number;
  }[];
  duplicateConflictsPending?: number;
  byStage: { stage: string; count: number; sharePercent: number }[];
  bySource: {
    source: string;
    total: number;
    converted: number;
    conversionRatePercent: number;
  }[];
  byPathway: { pathway: string; count: number }[];
  followUps: {
    overdueCount: number;
    dueTodayCount: number;
    upcoming7DaysCount: number;
    openTasksCount: number;
    completedTasksCount: number;
  };
  overdueLeads: {
    leadId: string;
    fullName: string;
    email: string;
    status: string;
    leadSource: string;
    preferredPathway: string;
    nextFollowUpAt: string | null;
    openTaskCount: number;
    assignedToName: string | null;
  }[];
}

interface ConsultationRow {
  requestId: string;
  studentId: string;
  preferredDestinations: string[];
  paymentStatus: string;
  status: string;
  feeMinorUnits: number;
  currency: string;
  createdAt: string;
}

function LeadsConsultationsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "leads");
  const [leadViewMode, setLeadViewMode] = useState<"kanban" | "table">("kanban");

  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [report, setReport] = useState<LeadReportSummary | null>(null);
  const [consultations, setConsultations] = useState<ConsultationRow[]>([]);
  const [unconvertedStudents, setUnconvertedStudents] = useState<UnconvertedStudentRow[]>([]);
  const [futureProspectsCount, setFutureProspectsCount] = useState(0);
  const [feeInr, setFeeInr] = useState<string>("499");

  // Filters
  const [searchText, setSearchText] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [pipelineFilter, setPipelineFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [followUpFilter, setFollowUpFilter] = useState("");
  const [qualificationFilter, setQualificationFilter] = useState("");
  const [targetCountryFilter, setTargetCountryFilter] = useState("");
  const [originatingPageFilter, setOriginatingPageFilter] = useState("");
  const [regStatusFilter, setRegStatusFilter] = useState("");
  const [conflictsOnlyFilter, setConflictsOnlyFilter] = useState(false);
  const [staffOptions, setStaffOptions] = useState<Array<{ userId: string; fullName: string }>>([]);

  // Add Lead Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    fullName: "",
    email: "",
    normalizedPhone: "",
    cityState: "",
    qualification: "BPT",
    preferredPathway: "Canada CPTE",
    leadSource: "manual_entry",
    priority: "medium" as "low" | "medium" | "high",
    interestedServicesText: "",
    recommendedPackageCode: "",
    expectedPurchaseAmountInr: "",
    nextFollowUpAt: "",
    isFutureProspect: false,
    nonConversionReason: "",
    message: "",
  });
  const [savingNewLead, setSavingNewLead] = useState(false);

  // CSV Import Modal
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState(
    "fullName,email,normalizedPhone,qualification,preferredPathway,cityState\n"
  );
  const [importingCsv, setImportingCsv] = useState(false);
  const [csvSummary, setCsvSummary] = useState<string | null>(null);

  // Selected Lead CRM Drawer
  const [selectedLead, setSelectedLead] = useState<LeadRow | null>(null);
  const [stageDraft, setStageDraft] = useState<string>("New");
  const [pipelineStatusDraft, setPipelineStatusDraft] = useState<string>("New Lead");
  const [assignedToDraft, setAssignedToDraft] = useState<string>("");
  const [priorityDraft, setPriorityDraft] = useState<"low" | "medium" | "high">("medium");
  const [followUpDateDraft, setFollowUpDateDraft] = useState("");
  const [stageReasonDraft, setStageReasonDraft] = useState("");
  const [recommendedPkgDraft, setRecommendedPkgDraft] = useState("");
  const [expectedAmtDraft, setExpectedAmtDraft] = useState("");
  const [interestedServicesDraft, setInterestedServicesDraft] = useState("");
  const [isFutureProspectDraft, setIsFutureProspectDraft] = useState(false);
  const [nonConversionReasonDraft, setNonConversionReasonDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [taskTitleDraft, setTaskTitleDraft] = useState("");
  const [taskTypeDraft, setTaskTypeDraft] = useState("call");
  const [taskDueDraft, setTaskDueDraft] = useState("");
  const [commChannelDraft, setCommChannelDraft] = useState<"call" | "whatsapp" | "email">("call");
  const [commSummaryDraft, setCommSummaryDraft] = useState("");
  const [linkStudentIdDraft, setLinkStudentIdDraft] = useState("");

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
    const lId = searchParams.get("leadId");
    if (lId) {
      void openLeadDrawer(lId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const syncDrawerLead = (lead: LeadRow) => {
    setSelectedLead(lead);
    setStageDraft(lead.status);
    setPipelineStatusDraft(lead.pipelineStatus || "New Lead");
    setAssignedToDraft(lead.assignedToUserId ? String(lead.assignedToUserId) : "");
    setPriorityDraft(lead.priority ?? "medium");
    setFollowUpDateDraft(
      lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toISOString().slice(0, 16) : ""
    );
    setRecommendedPkgDraft(lead.recommendedPackageCode || "");
    setExpectedAmtDraft(
      lead.expectedPurchaseAmountInr != null ? String(lead.expectedPurchaseAmountInr) : ""
    );
    setInterestedServicesDraft((lead.interestedServices || []).join(", "));
    setIsFutureProspectDraft(Boolean(lead.isFutureProspect));
    setNonConversionReasonDraft(lead.nonConversionReason || "");
    setStageReasonDraft("");
  };

  const loadData = useCallback(async () => {
    const leadQuery = new URLSearchParams({ limit: "80" });
    if (searchText.trim()) leadQuery.set("q", searchText.trim());
    if (stageFilter) leadQuery.set("status", stageFilter);
    if (pipelineFilter) leadQuery.set("pipelineStatus", pipelineFilter);
    if (sourceFilter) leadQuery.set("leadSource", sourceFilter);
    if (followUpFilter) leadQuery.set("followUp", followUpFilter);
    if (qualificationFilter) leadQuery.set("qualification", qualificationFilter);
    if (targetCountryFilter.trim()) leadQuery.set("targetCountry", targetCountryFilter.trim());
    if (originatingPageFilter.trim()) leadQuery.set("originatingPage", originatingPageFilter.trim());
    if (regStatusFilter) leadQuery.set("registrationStatus", regStatusFilter);
    if (conflictsOnlyFilter) leadQuery.set("hasDuplicateConflict", "true");

    const [lRes, rRes, cRes, cfgRes, pRes, staffRes] = await Promise.allSettled([
      apiClient.get<{ leads: LeadRow[] }>(`/leads?${leadQuery.toString()}`),
      apiClient.get<LeadReportSummary>("/leads/reports/summary"),
      apiClient.get<{ consultations?: ConsultationRow[]; requests?: ConsultationRow[] }>(
        "/consultations/admin/list"
      ),
      apiClient.get<{ feeMinorUnits: number }>("/consultations/config"),
      apiClient.get<{
        unconvertedStudents: UnconvertedStudentRow[];
        futureProspectsCount: number;
      }>("/leads/prospects/unconverted"),
      apiClient.get<{ users?: Array<{ id?: string; _id?: string; fullName?: string; email?: string; adminProfile?: { fullName?: string } }> }>(
        "/admin/users?accountType=admin&status=active&limit=50"
      ),
    ]);

    if (lRes.status === "fulfilled") {
      setLeads(lRes.value.leads || []);
    }
    if (rRes.status === "fulfilled") {
      setReport(rRes.value);
    }
    if (cRes.status === "fulfilled") {
      setConsultations(cRes.value.consultations ?? cRes.value.requests ?? []);
    }
    if (cfgRes.status === "fulfilled" && typeof cfgRes.value.feeMinorUnits === "number") {
      setFeeInr(String(Math.round(cfgRes.value.feeMinorUnits / 100)));
    }
    if (pRes.status === "fulfilled" && Array.isArray(pRes.value.unconvertedStudents)) {
      setUnconvertedStudents(pRes.value.unconvertedStudents);
      setFutureProspectsCount(pRes.value.futureProspectsCount ?? 0);
    }
    if (staffRes.status === "fulfilled" && Array.isArray(staffRes.value.users)) {
      setStaffOptions(
        staffRes.value.users
          .map((u) => ({
            userId: String(u.id || u._id || ""),
            fullName: u.adminProfile?.fullName || u.fullName || u.email || "Staff",
          }))
          .filter((x) => Boolean(x.userId))
      );
    }
  }, [
    searchText,
    stageFilter,
    pipelineFilter,
    sourceFilter,
    followUpFilter,
    qualificationFilter,
    targetCountryFilter,
    originatingPageFilter,
    regStatusFilter,
    conflictsOnlyFilter,
  ]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openLeadDrawer = async (leadOrId: LeadRow | string) => {
    const id = typeof leadOrId === "string" ? leadOrId : leadOrId.leadId || leadOrId._id;
    setErrMsg(null);
    if (typeof leadOrId !== "string") {
      syncDrawerLead(leadOrId);
    }
    try {
      const res = await apiClient.get<{ lead: LeadRow }>(`/leads/${id}`);
      if (res.lead) syncDrawerLead(res.lead);
    } catch {
      // Keep list row fallback if single fetch fails
    }
  };

  const handleCreateAdminLead = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingNewLead(true);
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const services = newLeadForm.interestedServicesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiClient.post<{ lead: LeadRow }>("/leads/admin", {
        fullName: newLeadForm.fullName.trim(),
        email: newLeadForm.email.trim().toLowerCase(),
        normalizedPhone: newLeadForm.normalizedPhone.trim(),
        cityState: newLeadForm.cityState.trim(),
        qualification: newLeadForm.qualification.trim(),
        preferredPathway: newLeadForm.preferredPathway.trim(),
        leadSource: newLeadForm.leadSource,
        priority: newLeadForm.priority,
        status: newLeadForm.isFutureProspect ? "FutureProspect" : "New",
        interestedServices: services,
        recommendedPackageCode: newLeadForm.recommendedPackageCode.trim() || null,
        expectedPurchaseAmountInr: newLeadForm.expectedPurchaseAmountInr
          ? Number(newLeadForm.expectedPurchaseAmountInr)
          : null,
        nextFollowUpAt: newLeadForm.nextFollowUpAt
          ? new Date(newLeadForm.nextFollowUpAt).toISOString()
          : null,
        isFutureProspect: newLeadForm.isFutureProspect,
        nonConversionReason: newLeadForm.nonConversionReason.trim() || null,
        message: newLeadForm.message.trim(),
      });
      setAddModalOpen(false);
      setNewLeadForm({
        fullName: "",
        email: "",
        normalizedPhone: "",
        cityState: "",
        qualification: "BPT",
        preferredPathway: "Canada CPTE",
        leadSource: "manual_entry",
        priority: "medium",
        interestedServicesText: "",
        recommendedPackageCode: "",
        expectedPurchaseAmountInr: "",
        nextFollowUpAt: "",
        isFutureProspect: false,
        nonConversionReason: "",
        message: "",
      });
      setStatusMsg(`Created lead ${res.lead.leadId} (${res.lead.fullName}).`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to create lead.");
    } finally {
      setSavingNewLead(false);
    }
  };

  const handleBulkCsvImport = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setImportingCsv(true);
    setCsvSummary(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{
        importedCount: number;
        duplicateCount: number;
        invalidCount: number;
      }>("/leads/admin/import", { csvText });
      const summary = `${res.importedCount} imported, ${res.duplicateCount} duplicate, ${res.invalidCount} invalid.`;
      setCsvSummary(summary);
      setStatusMsg(`Bulk CSV import completed: ${summary}`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "CSV import failed.");
    } finally {
      setImportingCsv(false);
    }
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const handleQuickStageChange = async (leadId: string, nextStatus: string) => {
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.patch<{ lead: LeadRow }>(`/leads/${leadId}`, {
        status: nextStatus,
        reason: `Stage moved to ${nextStatus} from Lead Pipeline`,
      });
      if (selectedLead?.leadId === leadId) syncDrawerLead(res.lead);
      setStatusMsg(`Updated lead ${leadId} stage to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update lead stage.");
    }
  };

  const handleSaveDrawerStageAndFollowUp = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const services = interestedServicesDraft
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiClient.patch<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}`,
        {
          status: stageDraft,
          ...(pipelineStatusDraft !== (selectedLead.pipelineStatus || "New Lead")
            ? { pipelineStatus: pipelineStatusDraft }
            : {}),
          ...(assignedToDraft ? { assignedToUserId: assignedToDraft } : {}),
          priority: priorityDraft,
          nextFollowUpAt: followUpDateDraft ? new Date(followUpDateDraft).toISOString() : null,
          interestedServices: services,
          recommendedPackageCode: recommendedPkgDraft.trim() || null,
          expectedPurchaseAmountInr: expectedAmtDraft ? Number(expectedAmtDraft) : null,
          isFutureProspect: isFutureProspectDraft || stageDraft === "FutureProspect",
          nonConversionReason: nonConversionReasonDraft.trim() || null,
          reason: stageReasonDraft.trim() || undefined,
        }
      );
      syncDrawerLead(res.lead);
      setStatusMsg(`Saved CRM stage & follow-up schedule for ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update lead.");
    }
  };

  const handleLogCommunication = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead || !commSummaryDraft.trim()) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/communications`,
        {
          channel: commChannelDraft,
          direction: "outbound",
          summary: commSummaryDraft.trim(),
        }
      );
      setCommSummaryDraft("");
      syncDrawerLead(res.lead);
      setStatusMsg(`Logged ${commChannelDraft} communication on ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to log communication.");
    }
  };

  const handleDuplicateReview = async (resolution: "kept_separate" | "dismissed") => {
    if (!selectedLead) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.patch<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/duplicate-review`,
        { resolution }
      );
      syncDrawerLead(res.lead);
      setStatusMsg(`Marked duplicate flag on ${res.lead.leadId} as ${resolution}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to review duplicate.");
    }
  };

  const handleLinkStudentId = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead || !linkStudentIdDraft.trim()) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/link-student`,
        { studentId: linkStudentIdDraft.trim() }
      );
      setLinkStudentIdDraft("");
      syncDrawerLead(res.lead);
      setStatusMsg(`Linked lead ${res.lead.leadId} to student account.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to link student.");
    }
  };

  const handleExportCsv = async () => {
    try {
      const base = (
        process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:4000/api/v1"
      ).replace(/\/$/, "");
      const token =
        typeof window !== "undefined" ? localStorage.getItem("physiosphere_access_token") : null;
      const res = await fetch(`${base}/leads/export/csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Export failed");
      const csv = await res.text();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `physiosphere-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg("Exported Leads CSV.");
    } catch {
      setErrMsg("Could not export leads CSV.");
    }
  };

  const handleAddNote = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead || !noteDraft.trim()) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/notes`,
        { body: noteDraft.trim() }
      );
      setNoteDraft("");
      syncDrawerLead(res.lead);
      setStatusMsg(`Added counsellor note to ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to add note.");
    }
  };

  const handleAddTask = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedLead || !taskTitleDraft.trim()) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const dueIso = taskDueDraft
        ? new Date(taskDueDraft).toISOString()
        : new Date(Date.now() + 24 * 3600_000).toISOString();
      const res = await apiClient.post<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/tasks`,
        {
          title: taskTitleDraft.trim(),
          taskType: taskTypeDraft,
          dueAt: dueIso,
        }
      );
      setTaskTitleDraft("");
      setTaskDueDraft("");
      syncDrawerLead(res.lead);
      setStatusMsg(`Scheduled follow-up task for ${res.lead.leadId}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to create follow-up task.");
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    if (!selectedLead) return;
    setStatusMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.patch<{ lead: LeadRow }>(
        `/leads/${selectedLead.leadId || selectedLead._id}/tasks/${taskId}`,
        { status: "completed", completionNote: "Completed in Admin Lead CRM drawer" }
      );
      syncDrawerLead(res.lead);
      setStatusMsg("Marked follow-up task completed.");
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to complete task.");
    }
  };

  const handleSaveConsultationFee = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrMsg(null);
    try {
      await apiClient.patch("/consultations/admin/config", {
        feeMinorUnits: Math.max(0, Math.round(Number(feeInr) * 100)),
        currency: "INR",
      });
      setStatusMsg(`Updated consultation fee to ₹${feeInr} INR.`);
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update consultation fee.");
    }
  };

  const futureProspectLeads = leads.filter(
    (l) => l.isFutureProspect || l.status === "FutureProspect" || l.status === "Lost"
  );
  const followUpQueueLeads = leads.filter(
    (l) => Boolean(l.nextFollowUpAt) || (l.tasks || []).some((t) => t.status === "open")
  );

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Captured Leads"
          value={report?.totalLeads ?? leads.length}
          subtitle={`${report?.convertedCount ?? 0} converted to admissions`}
          icon={<MessageSquare className="h-4 w-4" />}
          tone="blue"
        />
        <KpiCard
          label="Lead Conversion Rate"
          value={`${report?.conversionRatePercent ?? 0}%`}
          subtitle="Verified pipeline conversion"
          icon={<BarChart3 className="h-4 w-4" />}
          tone="emerald"
        />
        <KpiCard
          label="Follow-Ups Due / Overdue"
          value={`${report?.followUps.dueTodayCount ?? 0} / ${report?.followUps.overdueCount ?? 0}`}
          subtitle={`${report?.followUps.upcoming7DaysCount ?? 0} due next 7 days`}
          icon={<CalendarClock className="h-4 w-4" />}
          tone="amber"
        />
        <KpiCard
          label="Unconverted Students"
          value={unconvertedStudents.length}
          subtitle={`${futureProspectsCount} future prospects flagged`}
          icon={<Users className="h-4 w-4" />}
          tone="indigo"
        />
      </div>

      {/* Navigation Tabs & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ["leads", `Lead Pipeline (${leads.length})`],
            ["followups", `Follow-ups (${followUpQueueLeads.length})`],
            ["prospects", `Future Prospects & Unconverted (${unconvertedStudents.length})`],
            ["reports", "Stage & Source Reporting"],
            ["consultations", `Country Consultations (${consultations.length})`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-xl px-4 py-2 font-semibold transition-colors ${
                tab === k ? "ps-btn-accent" : "ps-btn-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCsvSummary(null);
              setCsvModalOpen(true);
            }}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Add New Lead</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <p
          className="rounded-xl border px-4 py-2.5 text-xs font-semibold"
          style={{
            backgroundColor: "var(--ps-badge-emerald-bg)",
            borderColor: "var(--ps-badge-emerald-border)",
            color: "var(--ps-badge-emerald-text)",
          }}
        >
          {statusMsg}
        </p>
      )}
      {errMsg && (
        <p
          className="rounded-xl border px-4 py-2.5 text-xs font-semibold"
          style={{
            backgroundColor: "var(--ps-badge-rose-bg)",
            borderColor: "var(--ps-badge-rose-border)",
            color: "var(--ps-badge-rose-text)",
          }}
        >
          {errMsg}
        </p>
      )}

      {/* TAB 1: LEAD PIPELINE (KANBAN & TABLE) */}
      {tab === "leads" && (
        <PortalCard className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              className="flex items-center gap-2 text-base font-bold"
              style={{ color: "var(--ps-text-primary)" }}
            >
              <MessageSquare className="h-5 w-5" style={{ color: "var(--ps-blue)" }} />
              <span>Lead Pipeline &amp; Attribution CRM ({leads.length})</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5"
                  style={{ color: "var(--ps-text-muted)" }}
                />
                <input
                  type="text"
                  aria-label="Search leads"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Name, email, phone, ID..."
                  className="ps-input rounded-xl py-1.5 pl-8 pr-3"
                />
              </div>
              <select
                aria-label="Filter by stage"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-1.5"
              >
                <option value="">All Stages</option>
                {LEAD_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by source"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-1.5"
              >
                <option value="">All Sources</option>
                {LEAD_SOURCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter follow-up schedule"
                value={followUpFilter}
                onChange={(e) => setFollowUpFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-1.5"
              >
                <option value="">All Follow-Ups</option>
                <option value="overdue">Overdue Follow-Ups</option>
                <option value="due_today">Due Today</option>
                <option value="upcoming">Upcoming</option>
              </select>
              <select
                aria-label="Filter by pipeline status"
                value={pipelineFilter}
                onChange={(e) => setPipelineFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-1.5"
              >
                <option value="">All Pipeline Statuses</option>
                {LEAD_PIPELINE_STATUSES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by registration status"
                value={regStatusFilter}
                onChange={(e) => setRegStatusFilter(e.target.value)}
                className="ps-input rounded-xl px-3 py-1.5"
              >
                <option value="">All Registration States</option>
                <option value="not_registered">Not Registered</option>
                <option value="registered_unverified">Registered (Unverified)</option>
                <option value="registered_verified">Registered &amp; Verified</option>
              </select>
              <button
                type="button"
                onClick={() => setConflictsOnlyFilter((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold ${
                  conflictsOnlyFilter ? "ps-btn-accent" : "ps-btn-secondary"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Conflicts ({report?.duplicateConflictsPending ?? 0})</span>
              </button>
              <button
                type="button"
                onClick={() => setLeadViewMode("kanban")}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold ${
                  leadViewMode === "kanban" ? "ps-btn-primary" : "ps-btn-secondary"
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" />
                <span>Kanban Board</span>
              </button>
              <button
                type="button"
                onClick={() => setLeadViewMode("table")}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold ${
                  leadViewMode === "table" ? "ps-btn-primary" : "ps-btn-secondary"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table View</span>
              </button>
            </div>
          </div>
            <div className="flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: "var(--ps-border)" }}>
              <input
                type="text"
                aria-label="Filter by qualification"
                value={qualificationFilter}
                onChange={(e) => setQualificationFilter(e.target.value)}
                placeholder="Filter qualification (e.g. BPT, MPT)"
                className="ps-input rounded-xl px-3 py-1.5"
              />
              <input
                type="text"
                aria-label="Filter by target country"
                value={targetCountryFilter}
                onChange={(e) => setTargetCountryFilter(e.target.value)}
                placeholder="Filter country (e.g. Canada, UAE)"
                className="ps-input rounded-xl px-3 py-1.5"
              />
              <input
                type="text"
                aria-label="Filter by originating page"
                value={originatingPageFilter}
                onChange={(e) => setOriginatingPageFilter(e.target.value)}
                placeholder="Originating URL (e.g. /dha-)"
                className="ps-input rounded-xl px-3 py-1.5"
              />
            </div>

          {leads.length === 0 ? (
            <EmptyState
              title="No leads match current filters"
              description="Add a new lead, import a CSV batch, or reset your filters."
            />
          ) : leadViewMode === "kanban" ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              {KANBAN_STAGES.map((colStatus) => {
                const colLeads = leads.filter(
                  (l) => l.status.toLowerCase() === colStatus.toLowerCase()
                );
                return (
                  <div
                    key={colStatus}
                    className="rounded-2xl border p-3.5 space-y-3"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div
                      className="flex items-center justify-between border-b pb-2"
                      style={{ borderColor: "var(--ps-border)" }}
                    >
                      <strong style={{ color: "var(--ps-text-primary)" }}>{colStatus}</strong>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: "var(--ps-accent-soft)",
                          color: "var(--ps-accent)",
                        }}
                      >
                        {colLeads.length}
                      </span>
                    </div>
                    {colLeads.length === 0 ? (
                      <p className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                        No leads in {colStatus}.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {colLeads.map((l) => {
                          const openTasks = (l.tasks || []).filter(
                            (t) => t.status === "open"
                          ).length;
                          return (
                            <div
                              key={l._id || l.leadId}
                              className="ps-card rounded-xl p-3 space-y-2"
                            >
                              <div className="space-y-1">
                                <strong
                                  className="block truncate text-xs"
                                  style={{ color: "var(--ps-text-primary)" }}
                                >
                                  {l.fullName}
                                </strong>
                                <StatusBadge status={l.status} />
                              </div>
                              <p
                                className="truncate text-[11px]"
                                style={{ color: "var(--ps-text-secondary)" }}
                              >
                                {l.email}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                                <span
                                  className="rounded px-1.5 py-0.5 font-semibold"
                                  style={{
                                    backgroundColor: "var(--ps-blue-soft)",
                                    color: "var(--ps-blue)",
                                  }}
                                >
                                  {l.leadSource || "direct_website"}
                                </span>
                                {openTasks > 0 && (
                                  <span
                                    className="rounded px-1.5 py-0.5 font-semibold"
                                    style={{
                                      backgroundColor: "var(--ps-amber-soft)",
                                      color: "var(--ps-amber)",
                                    }}
                                  >
                                    {openTasks} open task(s)
                                  </span>
                                )}
                                {l.linkedStudentId && (
                                  <span
                                    className="rounded px-1.5 py-0.5 font-mono font-semibold"
                                    style={{
                                      backgroundColor: "var(--ps-emerald-soft)",
                                      color: "var(--ps-emerald)",
                                    }}
                                  >
                                    {l.linkedStudentId}
                                  </span>
                                )}
                              </div>
                              <p
                                className="text-[11px] font-semibold"
                                style={{ color: "var(--ps-accent)" }}
                              >
                                {l.preferredPathway || l.targetCountry || "General"}
                                {l.expectedPurchaseAmountInr
                                  ? ` · ₹${l.expectedPurchaseAmountInr.toLocaleString("en-IN")}`
                                  : ""}
                              </p>
                              <button
                                type="button"
                                onClick={() => void openLeadDrawer(l)}
                                className="ps-btn-secondary w-full rounded-lg py-1.5 text-[11px] font-semibold"
                              >
                                Manage CRM
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{
                      borderColor: "var(--ps-border)",
                      color: "var(--ps-text-secondary)",
                    }}
                  >
                    <th className="py-2 pr-3">Lead / ID</th>
                    <th className="py-2 pr-3">Mobile &amp; Email</th>
                    <th className="py-2 pr-3">Qualification &amp; Target Pathway</th>
                    <th className="py-2 pr-3">Interested Service &amp; Source</th>
                    <th className="py-2 pr-3">Enquiries / Date</th>
                    <th className="py-2 pr-3">Counsellor &amp; Follow-Up</th>
                    <th className="py-2 pr-3">Pipeline &amp; Reg. Status</th>
                    <th className="py-2 text-right">CRM</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                  {leads.map((l) => (
                    <tr key={l._id || l.leadId}>
                      <td className="py-2.5 pr-3">
                        <strong style={{ color: "var(--ps-text-primary)" }}>{l.fullName}</strong>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px]" style={{ color: "var(--ps-blue)" }}>
                            {l.leadId}
                          </span>
                          {l.duplicateFlags?.hasConflict && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                              style={{
                                backgroundColor: "var(--ps-badge-rose-bg)",
                                color: "var(--ps-badge-rose-text)",
                              }}
                            >
                              Conflict
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                        <div className="font-mono text-[11px]" style={{ color: "var(--ps-text-primary)" }}>
                          {l.normalizedPhone || l.phoneNumber || "—"}
                        </div>
                        <div className="text-[11px]">{l.email}</div>
                      </td>
                      <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-primary)" }}>
                        <div className="text-[11px] font-semibold">
                          {l.qualification || "—"}
                        </div>
                        <div className="text-[11px]" style={{ color: "var(--ps-accent)" }}>
                          {l.licensingPathway || l.preferredPathway || l.targetCareerCountry || "General"}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                        <div className="text-[11px]" style={{ color: "var(--ps-text-primary)" }}>
                          {l.interestedServiceName ||
                            (l.interestedServices && l.interestedServices[0]) ||
                            l.formName ||
                            "General Enquiry"}
                        </div>
                        <div className="text-[10px]">
                          {l.leadSource || "direct_website"} ·{" "}
                          <code>{l.originatingPage || l.sourcePage || "/"}</code>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        <div>
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{
                              backgroundColor: "var(--ps-blue-soft)",
                              color: "var(--ps-blue)",
                            }}
                          >
                            {l.enquiryCount ?? 1} enq.
                          </span>
                        </div>
                        <div className="mt-0.5 text-[10px]">
                          {new Date(l.lastEnquiryAt || l.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        <div>{l.assignedToName || "Unassigned"}</div>
                        <div className="text-[10px]">
                          {l.nextFollowUpAt
                            ? `Due ${new Date(l.nextFollowUpAt).toLocaleDateString()}`
                            : "Unscheduled"}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 space-y-1">
                        <select
                          aria-label={`Stage for ${l.fullName}`}
                          value={l.status}
                          onChange={(e) => void handleQuickStageChange(l.leadId, e.target.value)}
                          className="ps-input rounded-lg px-2 py-1 text-[11px]"
                        >
                          {LEAD_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <div className="flex flex-wrap gap-1 text-[10px]">
                          <span style={{ color: "var(--ps-text-muted)" }}>
                            {l.pipelineStatus || l.status}
                          </span>
                          <span>·</span>
                          <span
                            style={{
                              color:
                                l.registrationStatus === "registered_verified"
                                  ? "var(--ps-emerald)"
                                  : l.linkedStudentId
                                    ? "var(--ps-blue)"
                                    : "var(--ps-text-muted)",
                            }}
                          >
                            {l.linkedStudentId
                              ? `Student ${l.linkedStudentId}`
                              : l.registrationStatus === "registered_verified"
                                ? "Verified"
                                : l.registrationStatus === "registered_unverified"
                                  ? "Registered"
                                  : "Not Reg."}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => void openLeadDrawer(l)}
                          className="ps-btn-secondary rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Manage CRM
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PortalCard>
      )}

      {/* TAB 2: FOLLOW-UPS QUEUE */}
      {tab === "followups" && (
        <PortalCard className="space-y-4 text-xs">
          <SectionHeader
            title={`Scheduled & Overdue Follow-Ups (${followUpQueueLeads.length})`}
            subtitle="Automatic tasks generated from follow-up schedules and counsellor calls"
          />
          {followUpQueueLeads.length === 0 ? (
            <EmptyState
              title="No pending follow-ups"
              description="Schedule nextFollowUpAt inside any Lead CRM drawer to create an automatic callback task."
            />
          ) : (
            <div className="space-y-2.5">
              {followUpQueueLeads.map((l) => {
                const openCount = (l.tasks || []).filter((t) => t.status === "open").length;
                return (
                  <div
                    key={l._id || l.leadId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong style={{ color: "var(--ps-text-primary)" }}>{l.fullName}</strong>
                        <span className="font-mono" style={{ color: "var(--ps-blue)" }}>
                          {l.leadId}
                        </span>
                        <StatusBadge status={l.status} />
                      </div>
                      <p className="mt-0.5 text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        {l.preferredPathway} · Next follow-up:{" "}
                        {l.nextFollowUpAt
                          ? new Date(l.nextFollowUpAt).toLocaleString()
                          : "Task scheduled"}{" "}
                        · {openCount} open task(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void openLeadDrawer(l)}
                      className="ps-btn-accent rounded-xl px-3 py-1.5 font-semibold"
                    >
                      Open Follow-Up Drawer
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </PortalCard>
      )}

      {/* TAB 3: FUTURE PROSPECTS & UNCONVERTED REGISTERED STUDENTS */}
      {tab === "prospects" && (
        <div className="space-y-6 text-xs">
          <PortalCard className="space-y-4">
            <SectionHeader
              title={`Registered Students Without Paid Purchases (${unconvertedStudents.length})`}
              subtitle="Free-registered scholars who have not yet purchased a mock test, consultation, or package"
            />
            {unconvertedStudents.length === 0 ? (
              <EmptyState
                title="All registered students have paid orders"
                description="Newly registered non-paying students appear here automatically for counsellor outreach."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase"
                      style={{
                        borderColor: "var(--ps-border)",
                        color: "var(--ps-text-secondary)",
                      }}
                    >
                      <th className="py-2 pr-3">Student ID</th>
                      <th className="py-2 pr-3">Student</th>
                      <th className="py-2 pr-3">Destination</th>
                      <th className="py-2 pr-3">Email Verified</th>
                      <th className="py-2 pr-3">Linked Lead</th>
                      <th className="py-2 text-right">360° CRM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                    {unconvertedStudents.map((st) => (
                      <tr key={st.studentUserId}>
                        <td
                          className="py-2.5 pr-3 font-mono font-semibold"
                          style={{ color: "var(--ps-blue)" }}
                        >
                          {st.studentId}
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                            {st.fullName}
                          </div>
                          <div className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                            {st.email}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                          {st.targetCountryCode || st.destinationDecision}
                        </td>
                        <td className="py-2.5 pr-3">
                          <StatusBadge status={st.emailVerified ? "verified" : "pending"} />
                        </td>
                        <td className="py-2.5 pr-3 font-mono" style={{ color: "var(--ps-accent)" }}>
                          {st.linkedLeadId || "No matched lead"}
                        </td>
                        <td className="py-2.5 text-right">
                          <Link
                            href={`/admin/crm/?search=${encodeURIComponent(st.studentId)}`}
                            className="font-semibold hover:underline"
                            style={{ color: "var(--ps-blue)" }}
                          >
                            Open Student 360 →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </PortalCard>

          <PortalCard className="space-y-4">
            <SectionHeader
              title={`Flagged Future Prospects & Deferred Leads (${futureProspectLeads.length})`}
              subtitle="Leads marked for future intake cycles with tracked non-conversion reasons"
            />
            {futureProspectLeads.length === 0 ? (
              <EmptyState
                title="No future prospects flagged yet"
                description="Mark any lead as FutureProspect in its CRM drawer and capture the reason."
              />
            ) : (
              <div className="space-y-2.5">
                {futureProspectLeads.map((l) => (
                  <div
                    key={l._id || l.leadId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong style={{ color: "var(--ps-text-primary)" }}>{l.fullName}</strong>
                        <span className="font-mono" style={{ color: "var(--ps-blue)" }}>
                          {l.leadId}
                        </span>
                        <StatusBadge status={l.status} />
                      </div>
                      <p className="mt-0.5 text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        Reason: {l.nonConversionReason || "Not specified"} · Pathway:{" "}
                        {l.preferredPathway || "Undecided"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void openLeadDrawer(l)}
                      className="ps-btn-secondary rounded-xl px-3 py-1.5 font-semibold"
                    >
                      Manage CRM
                    </button>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>
        </div>
      )}

      {/* TAB 4: STAGE & SOURCE REPORTING */}
      {tab === "reports" && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Enquiries vs Unique"
              value={`${report?.totalEnquiries ?? report?.totalLeads ?? 0} / ${report?.totalLeads ?? 0}`}
              subtitle={`${report?.todayEnquiries ?? 0} today · ${report?.repeatEnquiries ?? 0} repeat`}
              icon={<MessageSquare className="h-4 w-4" />}
              tone="blue"
            />
            <KpiCard
              label="Google Organic / Direct Web"
              value={`${report?.googleSearchLeads ?? 0} / ${report?.organicWebsiteLeads ?? 0}`}
              subtitle={`${report?.undecidedStudents ?? 0} undecided destination`}
              icon={<Compass className="h-4 w-4" />}
              tone="indigo"
            />
            <KpiCard
              label="Free / Verified Registrations"
              value={`${report?.freeRegistrations ?? 0} / ${report?.verifiedRegistrations ?? 0}`}
              subtitle={`${report?.leadToRegistrationRatePercent ?? 0}% lead-to-registration`}
              icon={<UserCheck className="h-4 w-4" />}
              tone="emerald"
            />
            <KpiCard
              label="Paid Conversion Revenue"
              value={`₹${(report?.revenueFromConvertedLeadsInr ?? 0).toLocaleString("en-IN")}`}
              subtitle={`${report?.leadToPaidConversionRatePercent ?? report?.conversionRatePercent ?? 0}% paid · ${report?.duplicateConflictsPending ?? 0} conflicts`}
              icon={<BarChart3 className="h-4 w-4" />}
              tone="amber"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PortalCard className="space-y-4">
              <h2
                className="flex items-center gap-2 text-base font-bold"
                style={{ color: "var(--ps-text-primary)" }}
              >
                <BarChart3 className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
                <span>Stage Funnel &amp; Distribution</span>
              </h2>
              <div className="space-y-2.5">
                {(report?.byStage || []).map((row) => (
                  <div key={row.stage} className="space-y-1">
                    <div
                      className="flex items-center justify-between"
                      style={{ color: "var(--ps-text-primary)" }}
                    >
                      <span>{row.stage}</span>
                      <span className="font-mono font-semibold" style={{ color: "var(--ps-accent)" }}>
                        {row.count} ({row.sharePercent}%)
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--ps-surface-muted)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(row.sharePercent, row.count > 0 ? 4 : 0)}%`,
                          backgroundColor: "#2563EB",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </PortalCard>

            <PortalCard className="space-y-4">
              <h2
                className="flex items-center gap-2 text-base font-bold"
                style={{ color: "var(--ps-text-primary)" }}
              >
                <Compass className="h-5 w-5" style={{ color: "var(--ps-blue)" }} />
                <span>Source Attribution &amp; Conversion Rate</span>
              </h2>
              {!report || report.bySource.length === 0 ? (
                <p style={{ color: "var(--ps-text-secondary)" }}>
                  No source attribution data recorded yet.
                </p>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase"
                      style={{
                        borderColor: "var(--ps-border)",
                        color: "var(--ps-text-secondary)",
                      }}
                    >
                      <th className="py-2 pr-3">Acquisition Source</th>
                      <th className="py-2 pr-3">Leads</th>
                      <th className="py-2 pr-3">Converted</th>
                      <th className="py-2">Conv. Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                    {report.bySource.map((s) => (
                      <tr key={s.source}>
                        <td
                          className="py-2 pr-3 font-medium"
                          style={{ color: "var(--ps-text-primary)" }}
                        >
                          {s.source}
                        </td>
                        <td className="py-2 pr-3" style={{ color: "var(--ps-text-secondary)" }}>
                          {s.total}
                        </td>
                        <td
                          className="py-2 pr-3 font-semibold"
                          style={{ color: "var(--ps-emerald)" }}
                        >
                          {s.converted}
                        </td>
                        <td
                          className="py-2 font-mono font-semibold"
                          style={{ color: "var(--ps-accent)" }}
                        >
                          {s.conversionRatePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </PortalCard>
          </div>

          {/* Landing Pages & Qualification Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PortalCard className="space-y-3">
              <h2 className="text-base font-bold" style={{ color: "var(--ps-text-primary)" }}>
                Best-Performing Landing Pages
              </h2>
              {!report?.bestPerformingLandingPages ||
              report.bestPerformingLandingPages.length === 0 ? (
                <p style={{ color: "var(--ps-text-secondary)" }}>
                  No landing page attribution recorded yet.
                </p>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase"
                      style={{
                        borderColor: "var(--ps-border)",
                        color: "var(--ps-text-secondary)",
                      }}
                    >
                      <th className="py-2 pr-3">Originating Page</th>
                      <th className="py-2 pr-3">Unique Leads</th>
                      <th className="py-2 pr-3">Enquiries</th>
                      <th className="py-2 pr-3">Registered</th>
                      <th className="py-2">Paid</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--ps-border)" }}>
                    {report.bestPerformingLandingPages.map((lp) => (
                      <tr key={lp.page}>
                        <td className="py-2 pr-3 font-mono text-[11px]" style={{ color: "var(--ps-blue)" }}>
                          {lp.page}
                        </td>
                        <td className="py-2 pr-3 font-semibold">{lp.uniqueLeads}</td>
                        <td className="py-2 pr-3">{lp.enquiries}</td>
                        <td className="py-2 pr-3" style={{ color: "var(--ps-blue)" }}>
                          {lp.registered}
                        </td>
                        <td className="py-2 font-semibold" style={{ color: "var(--ps-emerald)" }}>
                          {lp.paid}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </PortalCard>

            <PortalCard className="space-y-3">
              <h2 className="text-base font-bold" style={{ color: "var(--ps-text-primary)" }}>
                Leads by Qualification &amp; Page Group
              </h2>
              {report?.byPageCategory && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[
                    ["Homepage", report.byPageCategory.homepage],
                    ["Contact Us", report.byPageCategory.contactUs],
                    ["Country Pages", report.byPageCategory.countryPages],
                    ["Mock Test Pages", report.byPageCategory.mockTestPages],
                    ["Consultation Pages", report.byPageCategory.consultationPages],
                    ["Coaching Pages", report.byPageCategory.coachingPages],
                  ].map(([label, val]) => (
                    <div
                      key={String(label)}
                      className="rounded-xl border p-2.5"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <p className="text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                        {label}
                      </p>
                      <p className="text-sm font-bold" style={{ color: "var(--ps-text-primary)" }}>
                        {val}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {(report?.byQualification || []).length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {report!.byQualification!.slice(0, 6).map((qRow) => (
                    <div key={qRow.qualification} className="flex items-center justify-between">
                      <span style={{ color: "var(--ps-text-secondary)" }}>{qRow.qualification}</span>
                      <strong className="font-mono" style={{ color: "var(--ps-accent)" }}>
                        {qRow.count}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </PortalCard>
          </div>

          <PortalCard className="space-y-3">
            <h2
              className="flex items-center gap-2 text-base font-bold"
              style={{ color: "var(--ps-text-primary)" }}
            >
              <CalendarClock className="h-5 w-5" style={{ color: "var(--ps-amber)" }} />
              <span>Overdue Follow-Ups Queue ({report?.overdueLeads.length ?? 0})</span>
            </h2>
            {!report || report.overdueLeads.length === 0 ? (
              <p style={{ color: "var(--ps-text-secondary)" }}>
                No overdue follow-up tasks or callbacks.
              </p>
            ) : (
              <div className="space-y-2">
                {report.overdueLeads.map((item) => (
                  <div
                    key={item.leadId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-badge-amber-border)",
                    }}
                  >
                    <div>
                      <strong style={{ color: "var(--ps-text-primary)" }}>{item.fullName}</strong>
                      <span className="ml-2 font-mono" style={{ color: "var(--ps-blue)" }}>
                        {item.leadId}
                      </span>
                      <span className="ml-2" style={{ color: "var(--ps-text-secondary)" }}>
                        {item.preferredPathway} · {item.leadSource}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <button
                        type="button"
                        onClick={() => void openLeadDrawer(item.leadId)}
                        className="ps-btn-accent rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                      >
                        Open CRM
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>
        </div>
      )}

      {/* TAB 5: COUNTRY CONSULTATIONS */}
      {tab === "consultations" && (
        <div className="space-y-5 text-xs">
          <PortalCard className="space-y-3">
            <h2 className="text-sm font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Undecided Student Country Guidance Fee Configuration
            </h2>
            <form onSubmit={handleSaveConsultationFee} className="flex flex-wrap items-center gap-3">
              <label htmlFor="consultFeeInput" style={{ color: "var(--ps-text-secondary)" }}>
                Discovery Consultation Fee (INR ₹):
              </label>
              <input
                id="consultFeeInput"
                type="number"
                min={0}
                value={feeInr}
                onChange={(e) => setFeeInr(e.target.value)}
                className="ps-input w-28 rounded-xl px-3 py-1.5 font-mono"
              />
              <button type="submit" className="ps-btn-accent rounded-xl px-4 py-1.5 font-semibold">
                Save Fee
              </button>
            </form>
          </PortalCard>

          <PortalCard className="space-y-3">
            <h2
              className="flex items-center gap-2 text-base font-bold"
              style={{ color: "var(--ps-text-primary)" }}
            >
              <Compass className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
              <span>Country Guidance Consultations ({consultations.length})</span>
            </h2>
            {consultations.length === 0 ? (
              <p style={{ color: "var(--ps-text-secondary)" }}>
                No country consultation bookings recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {consultations.map((c) => (
                  <div
                    key={c.requestId}
                    className="flex flex-wrap items-center justify-between rounded-xl border p-3.5"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div>
                      <strong className="font-mono" style={{ color: "var(--ps-accent)" }}>
                        {c.requestId}
                      </strong>
                      <span className="ml-2 font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                        {c.studentId}
                      </span>
                      <span className="ml-2" style={{ color: "var(--ps-text-secondary)" }}>
                        Preferred: {(c.preferredDestinations || []).join(", ") || "Open"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={c.paymentStatus} />
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>
        </div>
      )}

      {/* LEAD CRM SLIDE-OVER DRAWER */}
      <SlideOverDrawer
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead ? `${selectedLead.fullName} (${selectedLead.leadId})` : "Lead CRM"}
        subtitle={
          selectedLead
            ? `${selectedLead.preferredPathway || "General"} · Source: ${
                selectedLead.leadSource || "direct_website"
              }`
            : undefined
        }
      >
        {selectedLead && (
          <div className="space-y-5 text-xs" style={{ color: "var(--ps-text-primary)" }}>
            {/* Independent Lifecycle Status Strip */}
            <div className="flex flex-wrap gap-2">
              <span
                className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--ps-blue-soft)",
                  borderColor: "var(--ps-border)",
                  color: "var(--ps-blue)",
                }}
              >
                Pipeline: {selectedLead.pipelineStatus || selectedLead.status}
              </span>
              <span
                className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--ps-surface-muted)",
                  borderColor: "var(--ps-border)",
                  color: "var(--ps-text-primary)",
                }}
              >
                Reg: {selectedLead.registrationStatus || "not_registered"}
              </span>
              <span
                className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--ps-surface-muted)",
                  borderColor: "var(--ps-border)",
                  color: "var(--ps-text-primary)",
                }}
              >
                Email: {selectedLead.emailVerifiedStatus || "unverified"}
              </span>
              <span
                className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--ps-surface-muted)",
                  borderColor: "var(--ps-border)",
                  color: "var(--ps-text-primary)",
                }}
              >
                Pay: {selectedLead.paymentStatus || "unpaid"}
              </span>
              <span
                className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--ps-surface-muted)",
                  borderColor: "var(--ps-border)",
                  color: "var(--ps-text-secondary)",
                }}
              >
                Ack Email: {selectedLead.acknowledgementEmail?.status || "not_sent"}
              </span>
            </div>

            {/* Duplicate Conflict Alert */}
            {selectedLead.duplicateFlags?.hasConflict && (
              <div
                className="rounded-2xl border p-4 space-y-2"
                style={{
                  backgroundColor: "var(--ps-badge-rose-bg)",
                  borderColor: "var(--ps-badge-rose-border)",
                  color: "var(--ps-badge-rose-text)",
                }}
              >
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Potential Duplicate / Contact Conflict Flagged</span>
                </div>
                <p>
                  {selectedLead.duplicateFlags.conflictReason ||
                    "Email or phone matched another record differently."}
                  {(selectedLead.duplicateFlags.conflictingLeadIds || []).length > 0
                    ? ` Conflicting IDs: ${selectedLead.duplicateFlags.conflictingLeadIds!.join(", ")}`
                    : ""}
                </p>
                {selectedLead.duplicateFlags.resolution === "pending" ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleDuplicateReview("kept_separate")}
                      className="rounded-lg border border-current px-3 py-1 font-semibold hover:opacity-80"
                    >
                      Keep Separate Records
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicateReview("dismissed")}
                      className="rounded-lg border border-current px-3 py-1 font-semibold hover:opacity-80"
                    >
                      Dismiss Conflict Flag
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px]">
                    Resolution: <strong>{selectedLead.duplicateFlags.resolution}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Contact, Qualification & Attribution Summary */}
            <div
              className="rounded-2xl border p-4 space-y-2"
              style={{
                backgroundColor: "var(--ps-surface-muted)",
                borderColor: "var(--ps-border)",
              }}
            >
              <div className="flex flex-wrap justify-between gap-2">
                <strong>Contact &amp; Attribution</strong>
                <span className="font-mono text-[11px]" style={{ color: "var(--ps-blue)" }}>
                  {selectedLead.leadId} · {selectedLead.enquiryCount ?? 1} enq.
                </span>
              </div>
              <p>
                Email: <strong>{selectedLead.email}</strong> · Phone:{" "}
                <strong>
                  {selectedLead.countryCallingCode ? `(${selectedLead.countryCallingCode}) ` : ""}
                  {selectedLead.normalizedPhone || selectedLead.phoneNumber || "—"}
                </strong>
              </p>
              <p>
                Qualification: <strong>{selectedLead.qualification || "—"}</strong>
                {selectedLead.qualificationOther ? ` (${selectedLead.qualificationOther})` : ""} ·
                Target:{" "}
                <strong>
                  {selectedLead.licensingPathway ||
                    selectedLead.preferredPathway ||
                    selectedLead.targetCareerCountry ||
                    "—"}
                </strong>
              </p>
              {selectedLead.firstTouchAttribution && (
                <p style={{ color: "var(--ps-text-secondary)" }}>
                  First Touch: <code>{selectedLead.firstTouchAttribution.originatingPage || "/"}</code>{" "}
                  ({selectedLead.firstTouchAttribution.source}
                  {selectedLead.firstTouchAttribution.utmCampaign
                    ? ` / ${selectedLead.firstTouchAttribution.utmCampaign}`
                    : ""}
                  )
                </p>
              )}
              {selectedLead.latestTouchAttribution && (
                <p style={{ color: "var(--ps-text-secondary)" }}>
                  Latest Touch: <code>{selectedLead.latestTouchAttribution.originatingPage || "/"}</code>{" "}
                  ({selectedLead.latestTouchAttribution.source} ·{" "}
                  {selectedLead.latestTouchAttribution.formName || selectedLead.formType})
                </p>
              )}
              {selectedLead.linkedStudentId ? (
                <p>
                  <Link
                    href={`/admin/crm/?search=${encodeURIComponent(selectedLead.linkedStudentId)}`}
                    className="inline-flex items-center gap-1 font-mono font-semibold hover:underline"
                    style={{ color: "var(--ps-emerald)" }}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Linked Student ID: {selectedLead.linkedStudentId}</span>
                  </Link>
                </p>
              ) : (
                <form onSubmit={handleLinkStudentId} className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={linkStudentIdDraft}
                    onChange={(e) => setLinkStudentIdDraft(e.target.value)}
                    placeholder="Link Student ID (e.g. PS-2026-000001)"
                    className="ps-input rounded-lg px-2.5 py-1 text-xs font-mono"
                  />
                  <button
                    type="submit"
                    className="ps-btn-secondary rounded-lg px-3 py-1 text-[11px] font-semibold"
                  >
                    Link Student Account
                  </button>
                </form>
              )}
              {selectedLead.message && (
                <p
                  className="mt-1 rounded-lg border p-2"
                  style={{
                    backgroundColor: "var(--ps-surface)",
                    borderColor: "var(--ps-border)",
                    color: "var(--ps-text-primary)",
                  }}
                >
                  &ldquo;{selectedLead.message}&rdquo;
                </p>
              )}
            </div>

            {/* Enquiry Activity Timeline across Website Pages */}
            {(selectedLead.enquiryActivities || []).length > 0 && (
              <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: "var(--ps-surface-muted)",
                  borderColor: "var(--ps-border)",
                }}
              >
                <strong className="block text-sm">
                  Website Enquiry Timeline ({selectedLead.enquiryActivities!.length})
                </strong>
                <div className="space-y-2">
                  {[...selectedLead.enquiryActivities!].reverse().map((act, idx) => (
                    <div
                      key={act._id || act.enquiryRef || idx}
                      className="rounded-xl border p-2.5 space-y-1"
                      style={{
                        backgroundColor: "var(--ps-surface)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="font-mono text-[11px]" style={{ color: "var(--ps-blue)" }}>
                          {act.enquiryRef}
                        </strong>
                        <span className="text-[10px]" style={{ color: "var(--ps-text-muted)" }}>
                          {new Date(act.submittedAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold">
                        {act.formName || act.formType} · <code>{act.originatingPage || "/"}</code>
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        Pathway: {act.licensingPathway || act.targetCareerCountry || "—"}
                        {act.interestedServiceName ? ` · Service: ${act.interestedServiceName}` : ""}
                      </p>
                      {act.message && (
                        <p className="text-[11px] italic" style={{ color: "var(--ps-text-secondary)" }}>
                          &ldquo;{act.message}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stage, Counsellor Assignment, Commercial Forecast & Follow-Up Schedule Form */}
            <form
              onSubmit={handleSaveDrawerStageAndFollowUp}
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: "var(--ps-surface-muted)",
                borderColor: "var(--ps-border)",
              }}
            >
              <strong className="block text-sm">
                Pipeline Stage, Counsellor &amp; Follow-Up
              </strong>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">CRM Stage</label>
                  <select
                    aria-label="Drawer lead stage"
                    value={stageDraft}
                    onChange={(e) => setStageDraft(e.target.value)}
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  >
                    {LEAD_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Detailed Pipeline Status</label>
                  <select
                    aria-label="Drawer lead pipeline status"
                    value={pipelineStatusDraft}
                    onChange={(e) => setPipelineStatusDraft(e.target.value)}
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  >
                    {LEAD_PIPELINE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Assigned Counsellor</label>
                  <select
                    aria-label="Assigned counsellor"
                    value={assignedToDraft}
                    onChange={(e) => setAssignedToDraft(e.target.value)}
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  >
                    <option value="">Unassigned Queue</option>
                    {staffOptions.map((st) => (
                      <option key={st.userId} value={st.userId}>
                        {st.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Priority</label>
                  <select
                    aria-label="Drawer lead priority"
                    value={priorityDraft}
                    onChange={(e) =>
                      setPriorityDraft(e.target.value as "low" | "medium" | "high")
                    }
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Next Follow-Up</label>
                  <input
                    type="datetime-local"
                    aria-label="Next follow-up timestamp"
                    value={followUpDateDraft}
                    onChange={(e) => setFollowUpDateDraft(e.target.value)}
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Recommended Package</label>
                  <input
                    type="text"
                    value={recommendedPkgDraft}
                    onChange={(e) => setRecommendedPkgDraft(e.target.value)}
                    placeholder="e.g. CA-COMPLETE-PRO"
                    className="ps-input w-full rounded-lg px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Expected Purchase (INR ₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={expectedAmtDraft}
                    onChange={(e) => setExpectedAmtDraft(e.target.value)}
                    placeholder="e.g. 45000"
                    className="ps-input w-full rounded-lg px-2.5 py-1.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Interested Services (comma separated)</label>
                <input
                  type="text"
                  value={interestedServicesDraft}
                  onChange={(e) => setInterestedServicesDraft(e.target.value)}
                  placeholder="e.g. CPTE Mock Pack, Credentialing Review"
                  className="ps-input w-full rounded-lg px-2.5 py-1.5"
                />
              </div>

              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={isFutureProspectDraft}
                  onChange={(e) => setIsFutureProspectDraft(e.target.checked)}
                />
                <span>Flag as Future Prospect (track non-conversion reason)</span>
              </label>

              {isFutureProspectDraft && (
                <input
                  type="text"
                  value={nonConversionReasonDraft}
                  onChange={(e) => setNonConversionReasonDraft(e.target.value)}
                  placeholder="Non-conversion / deferred intake reason..."
                  className="ps-input w-full rounded-lg px-3 py-1.5"
                />
              )}

              <input
                type="text"
                value={stageReasonDraft}
                onChange={(e) => setStageReasonDraft(e.target.value)}
                placeholder="Stage transition note / reason (optional)"
                className="ps-input w-full rounded-lg px-3 py-1.5"
              />
              <button
                type="submit"
                className="ps-btn-primary rounded-xl px-4 py-2 font-semibold"
              >
                Save Stage &amp; Schedule
              </button>
            </form>

            {/* Follow-Up Tasks */}
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: "var(--ps-surface-muted)",
                borderColor: "var(--ps-border)",
              }}
            >
              <strong className="flex items-center gap-1.5 text-sm">
                <ClipboardList className="h-4 w-4" />
                <span>Follow-Up Tasks ({(selectedLead.tasks || []).length})</span>
              </strong>
              <form onSubmit={handleAddTask} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  value={taskTitleDraft}
                  onChange={(e) => setTaskTitleDraft(e.target.value)}
                  placeholder="Task title (e.g. Call regarding HCPC CIF)"
                  className="ps-input sm:col-span-2 rounded-lg px-2.5 py-1.5"
                />
                <select
                  aria-label="Follow-up task type"
                  value={taskTypeDraft}
                  onChange={(e) => setTaskTypeDraft(e.target.value)}
                  className="ps-input rounded-lg px-2.5 py-1.5"
                >
                  {TASK_TYPES.map((tt) => (
                    <option key={tt.value} value={tt.value}>
                      {tt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="datetime-local"
                  aria-label="Task due date"
                  value={taskDueDraft}
                  onChange={(e) => setTaskDueDraft(e.target.value)}
                  className="ps-input rounded-lg px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="ps-btn-primary sm:col-span-4 rounded-xl px-3 py-1.5 font-semibold"
                >
                  Add Follow-Up Task
                </button>
              </form>

              <div className="space-y-2">
                {(selectedLead.tasks || []).map((t, idx) => (
                  <div
                    key={t._id || idx}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                    style={{
                      backgroundColor: "var(--ps-surface)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div>
                      <div className="font-semibold">{t.title}</div>
                      <div className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        {t.taskType} · Due: {new Date(t.dueAt).toLocaleString()} · Status: {t.status}
                      </div>
                    </div>
                    {t.status === "open" && t._id && (
                      <button
                        type="button"
                        onClick={() => void handleCompleteTask(t._id!)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Complete</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Counsellor Notes */}
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: "var(--ps-surface-muted)",
                borderColor: "var(--ps-border)",
              }}
            >
              <strong className="block text-sm">
                Counsellor Notes ({(selectedLead.notes || []).length})
              </strong>
              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  rows={2}
                  required
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record counselling notes, objections, or exam timeline..."
                  className="ps-input w-full rounded-lg px-3 py-2"
                />
                <button
                  type="submit"
                  className="ps-btn-primary rounded-xl px-4 py-1.5 font-semibold"
                >
                  Save Note
                </button>
              </form>

              <div className="space-y-2">
                {(selectedLead.notes || []).map((n, idx) => (
                  <div
                    key={n._id || idx}
                    className="rounded-lg border p-2.5"
                    style={{
                      backgroundColor: "var(--ps-surface)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div
                      className="flex justify-between text-[11px]"
                      style={{ color: "var(--ps-text-secondary)" }}
                    >
                      <strong>{n.authorName}</strong>
                      <span>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-1">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Communication History & Outreach Logger */}
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: "var(--ps-surface-muted)",
                borderColor: "var(--ps-border)",
              }}
            >
              <strong className="flex items-center gap-1.5 text-sm">
                <PhoneCall className="h-4 w-4" />
                <span>Communication History ({(selectedLead.communicationHistory || []).length})</span>
              </strong>
              <form onSubmit={handleLogCommunication} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <select
                  aria-label="Communication channel"
                  value={commChannelDraft}
                  onChange={(e) => setCommChannelDraft(e.target.value as "call" | "whatsapp" | "email")}
                  className="ps-input rounded-lg px-2.5 py-1.5"
                >
                  <option value="call">Phone Call</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                </select>
                <input
                  type="text"
                  required
                  value={commSummaryDraft}
                  onChange={(e) => setCommSummaryDraft(e.target.value)}
                  placeholder="Summary of call, WhatsApp or email..."
                  className="ps-input sm:col-span-2 rounded-lg px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="ps-btn-primary rounded-xl px-3 py-1.5 font-semibold"
                >
                  Log Outreach
                </button>
              </form>
              <div className="space-y-1.5">
                {(selectedLead.communicationHistory || []).slice(-6).reverse().map((cm, idx) => (
                  <div
                    key={cm._id || idx}
                    className="rounded-lg border p-2"
                    style={{
                      backgroundColor: "var(--ps-surface)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <div className="flex justify-between text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                      <strong className="uppercase">{cm.channel} ({cm.direction})</strong>
                      <span>{cm.recordedByName} · {new Date(cm.recordedAt).toLocaleString()}</span>
                    </div>
                    <p className="mt-0.5 text-[11px]">{cm.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage History */}
            {(selectedLead.stageHistory || []).length > 0 && (
              <div
                className="rounded-2xl border p-4 space-y-2"
                style={{
                  backgroundColor: "var(--ps-surface-muted)",
                  borderColor: "var(--ps-border)",
                }}
              >
                <strong className="block text-sm">Stage History</strong>
                {(selectedLead.stageHistory || []).map((h, idx) => (
                  <div
                    key={idx}
                    className="text-[11px]"
                    style={{ color: "var(--ps-text-secondary)" }}
                  >
                    {h.fromStage ? `${h.fromStage} → ` : ""}
                    <strong style={{ color: "var(--ps-text-primary)" }}>{h.toStage}</strong> by{" "}
                    {h.changedByName}
                    {h.reason ? ` (${h.reason})` : ""}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>

      {/* ADD NEW LEAD MODAL */}
      <ModalDialog
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Lead"
        subtitle="Capture cold calls, WhatsApp, referral, or manual counselling enquiries with deduplication"
      >
        <form onSubmit={handleCreateAdminLead} className="max-h-[72vh] space-y-3 overflow-y-auto pr-1 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Full Name</label>
              <input
                type="text"
                required
                value={newLeadForm.fullName}
                onChange={(e) => setNewLeadForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="e.g. Ananya Deshmukh"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Email</label>
              <input
                type="email"
                required
                value={newLeadForm.email}
                onChange={(e) => setNewLeadForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="ananya@example.in"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Phone (with country code)</label>
              <input
                type="text"
                required
                value={newLeadForm.normalizedPhone}
                onChange={(e) =>
                  setNewLeadForm((p) => ({ ...p, normalizedPhone: e.target.value }))
                }
                placeholder="+919822334455"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">City / Location</label>
              <input
                type="text"
                value={newLeadForm.cityState}
                onChange={(e) => setNewLeadForm((p) => ({ ...p, cityState: e.target.value }))}
                placeholder="Pune, Maharashtra"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Qualification</label>
              <input
                type="text"
                required
                value={newLeadForm.qualification}
                onChange={(e) =>
                  setNewLeadForm((p) => ({ ...p, qualification: e.target.value }))
                }
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Preferred Destination</label>
              <input
                type="text"
                required
                value={newLeadForm.preferredPathway}
                onChange={(e) =>
                  setNewLeadForm((p) => ({ ...p, preferredPathway: e.target.value }))
                }
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Lead Source</label>
              <select
                value={newLeadForm.leadSource}
                onChange={(e) => setNewLeadForm((p) => ({ ...p, leadSource: e.target.value }))}
                className="ps-input w-full rounded-xl px-3 py-2"
              >
                {LEAD_SOURCE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">Expected Purchase (INR)</label>
              <input
                type="number"
                min={0}
                value={newLeadForm.expectedPurchaseAmountInr}
                onChange={(e) =>
                  setNewLeadForm((p) => ({ ...p, expectedPurchaseAmountInr: e.target.value }))
                }
                placeholder="45000"
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Recommended Package</label>
              <input
                type="text"
                value={newLeadForm.recommendedPackageCode}
                onChange={(e) =>
                  setNewLeadForm((p) => ({ ...p, recommendedPackageCode: e.target.value }))
                }
                placeholder="AU-APC-PRO"
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Follow-Up Date</label>
              <input
                type="datetime-local"
                value={newLeadForm.nextFollowUpAt}
                onChange={(e) =>
                  setNewLeadForm((p) => ({ ...p, nextFollowUpAt: e.target.value }))
                }
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Interested Services</label>
            <input
              type="text"
              value={newLeadForm.interestedServicesText}
              onChange={(e) =>
                setNewLeadForm((p) => ({ ...p, interestedServicesText: e.target.value }))
              }
              placeholder="APC Coaching, Mock Tests"
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Student Query / Notes</label>
            <textarea
              rows={2}
              value={newLeadForm.message}
              onChange={(e) => setNewLeadForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Enquiry summary or callback instructions..."
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={newLeadForm.isFutureProspect}
              onChange={(e) =>
                setNewLeadForm((p) => ({ ...p, isFutureProspect: e.target.checked }))
              }
            />
            <span>Flag as Future Prospect</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="ps-btn-secondary rounded-xl px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingNewLead}
              className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              {savingNewLead ? "Creating..." : "Create Lead"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* BULK CSV IMPORT MODAL */}
      <ModalDialog
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        title="Bulk CSV Lead Import"
        subtitle="Automatically deduplicates by email and phone and strips CSV formula prefixes"
      >
        <form onSubmit={handleBulkCsvImport} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-semibold">Upload .csv File (Optional)</label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => void handleCsvFileUpload(e)}
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">CSV Content</label>
            <textarea
              rows={6}
              required
              aria-label="CSV lead data"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="ps-input w-full rounded-xl px-3 py-2 font-mono text-[11px]"
            />
          </div>
          {csvSummary && (
            <p className="font-semibold" style={{ color: "var(--ps-emerald)" }}>
              {csvSummary}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCsvModalOpen(false)}
              className="ps-btn-secondary rounded-xl px-4 py-2 font-semibold"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={importingCsv}
              className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              {importingCsv ? "Importing..." : "Import Leads"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

export default function AdminLeadsPage() {
  return (
    <AdminPortalShell
      title="Lead CRM & Country Consultations"
      subtitle="Multi-Source Attribution, Pipeline Kanban, CSV Import, Future Prospects & Stage Reporting"
    >
      <Suspense fallback={<div className="text-xs">Loading Lead CRM...</div>}>
        <LeadsConsultationsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
