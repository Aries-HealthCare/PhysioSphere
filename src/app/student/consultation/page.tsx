"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Video,
  XCircle,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import type { ServiceWelcomeOffer, StudentEntitlementRecord } from "@/types/personalisation";

interface ConsultationConfig {
  feeMinorUnits: number;
  currency: string;
  displayAmount: string;
  disclaimer: string;
}

interface AvailableProfessional {
  userId: string;
  fullName: string;
  designation: string;
  qualifications: string;
  experienceYears: number;
  assignedCountryCodes: string[];
  consultationFeeMinorUnits: number;
  currency: string;
  timezone: string;
  googleCalendarConnected: boolean;
  availabilitySlots: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isActive: boolean;
  }[];
}

interface AppointmentItem {
  _id: string;
  hostName: string;
  hostRole: string;
  consultationType: string;
  serviceCode?: string | null;
  topic: string;
  scheduledFor: string;
  durationMinutes: number;
  timezone: string;
  billingStatus: string;
  creditState?: "none" | "reserved" | "consumed" | "released";
  meetingUrl: string;
  googleMeetStatus: "not_configured" | "pending" | "created" | "failed";
  status: string;
  studentNotes: string;
  rescheduleCount: number;
}

interface ConsultationItem {
  requestId: string;
  preferredDestinations: string[];
  status: string;
  paymentStatus: string;
  feeMinorUnits: number;
  counsellorRecommendations: string | null;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatMoney(currency: "INR" | "USD", minorUnits: number): string {
  const major = Math.round(minorUnits) / 100;
  if (currency === "INR") {
    return `₹${major.toLocaleString("en-IN", { maximumFractionDigits: Number.isInteger(major) ? 0 : 2 })}`;
  }
  return `$${major.toLocaleString("en-US", { maximumFractionDigits: Number.isInteger(major) ? 0 : 2 })} USD`;
}

function ConsultationContent() {
  const [welcomeOffer, setWelcomeOffer] = useState<ServiceWelcomeOffer | null>(null);
  const [config, setConfig] = useState<ConsultationConfig | null>(null);
  const [entitlements, setEntitlements] = useState<StudentEntitlementRecord[]>([]);
  const [professionals, setProfessionals] = useState<AvailableProfessional[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [consultations, setConsultations] = useState<ConsultationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Order creation state
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string;
    totalMinorUnits: number;
    currency: "INR" | "USD";
    gatewayOrderId: string;
  } | null>(null);

  // Slot booking state
  const [hostUserId, setHostUserId] = useState("");
  const [topic, setTopic] = useState("International Career & Country Licensing Roadmap");
  const [scheduledDate, setScheduledDate] = useState("");
  const [studentNotes, setStudentNotes] = useState("");
  const [bookingSlot, setBookingSlot] = useState(false);

  // Reschedule state
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");

  // Optional academic intake form state
  const [profileFormOpen, setProfileFormOpen] = useState(false);
  const [qualifications, setQualifications] = useState("BPT");
  const [graduationYear, setGraduationYear] = useState("2024");
  const [university, setUniversity] = useState("");
  const [internshipDetails, setInternshipDetails] = useState("");
  const [professionalExperience, setProfessionalExperience] = useState("");
  const [professionalRegistration, setProfessionalRegistration] = useState("");
  const [englishProficiency, setEnglishProficiency] = useState("");
  const [preferredDestinations, setPreferredDestinations] = useState<string[]>(["UK", "CA"]);
  const [budget, setBudget] = useState("");
  const [expectedTimeline, setExpectedTimeline] = useState("");
  const [careerObjectives, setCareerObjectives] = useState("");
  const [submittingIntake, setSubmittingIntake] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [offerRes, cfgRes, entRes, profRes, apptRes, listRes] = await Promise.allSettled([
        apiClient.get<{ welcomeOffer: ServiceWelcomeOffer | null }>("/services/welcome-offer"),
        apiClient.get<ConsultationConfig>("/consultations/config", { skipAuth: true }),
        apiClient.get<{ entitlements: StudentEntitlementRecord[] }>("/entitlements/me"),
        apiClient.get<{ professionals: AvailableProfessional[] }>("/mentors/available"),
        apiClient.get<{ appointments: AppointmentItem[] }>("/appointments"),
        apiClient.get<{ consultations: ConsultationItem[] }>("/consultations/me"),
      ]);

      if (offerRes.status === "fulfilled") setWelcomeOffer(offerRes.value.welcomeOffer ?? null);
      if (cfgRes.status === "fulfilled") setConfig(cfgRes.value);
      if (entRes.status === "fulfilled") setEntitlements(entRes.value.entitlements || []);
      if (profRes.status === "fulfilled") {
        setProfessionals(profRes.value.professionals || []);
        if ((profRes.value.professionals || []).length > 0 && !hostUserId) {
          setHostUserId(profRes.value.professionals[0].userId);
        }
      }
      if (apptRes.status === "fulfilled") setAppointments(apptRes.value.appointments || []);
      if (listRes.status === "fulfilled") setConsultations(listRes.value.consultations || []);
    } finally {
      setLoading(false);
    }
  }, [hostUserId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeConsultationEntitlements = useMemo(() => {
    const now = Date.now();
    return entitlements.filter((ent) => {
      if (ent.status !== "active") return false;
      if (ent.validUntil && new Date(ent.validUntil).getTime() < now) return false;
      const isConsult =
        ent.serviceCode === "GLOBAL-1ON1-CONSULT" ||
        ent.entitlementType === "consultation_credit";
      if (!isConsult) return false;
      const available = (ent.remainingCredits || 0) - (ent.reservedQuantity || 0);
      return available > 0;
    });
  }, [entitlements]);

  const totalAvailableCredits = useMemo(
    () =>
      activeConsultationEntitlements.reduce(
        (sum, ent) => sum + Math.max(0, (ent.remainingCredits || 0) - (ent.reservedQuantity || 0)),
        0
      ),
    [activeConsultationEntitlements]
  );

  const selectedProf = professionals.find((p) => p.userId === hostUserId) || null;

  const handleCreateConsultationOrder = async () => {
    if (!welcomeOffer) return;
    setCreatingOrder(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.post<{
        order: {
          orderNumber: string;
          totalMinorUnits: number;
          currency: "INR" | "USD";
          gatewayOrderId: string;
        };
      }>("/orders", {
        items: [{ itemType: "service", code: welcomeOffer.serviceCode, quantity: 1 }],
      });
      setCreatedOrder(res.order);
      setFeedback(
        `Checkout Order ${res.order.orderNumber} prepared for ${formatMoney(res.order.currency, res.order.totalMinorUnits)}. Your consultation credit activates immediately after confirmed payment verification.`
      );
      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to create consultation payment order."
      );
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleBookSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledDate) {
      setError("Please select your preferred consultation date and time.");
      return;
    }
    setBookingSlot(true);
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post("/appointments", {
        hostUserId: hostUserId || null,
        consultationType: "country_guidance",
        serviceCode: welcomeOffer?.serviceCode || "GLOBAL-1ON1-CONSULT",
        topic: topic.trim(),
        scheduledFor: new Date(scheduledDate).toISOString(),
        durationMinutes: welcomeOffer?.sessionDurationMinutes || 30,
        timezone: selectedProf?.timezone || "Asia/Kolkata",
        useConsultationCredit: true,
        studentNotes: studentNotes.trim(),
      });
      setScheduledDate("");
      setStudentNotes("");
      setFeedback(
        "Your 1-on-1 consultation slot is confirmed! Check Google Meet status and timing below."
      );
      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to book consultation slot with your selected advisor."
      );
    } finally {
      setBookingSlot(false);
    }
  };

  const handleReschedule = async (id: string) => {
    if (!rescheduleDate) return;
    setError(null);
    setFeedback(null);
    try {
      await apiClient.patch(`/appointments/${id}/reschedule`, {
        scheduledFor: new Date(rescheduleDate).toISOString(),
      });
      setRescheduleId(null);
      setRescheduleDate("");
      setFeedback("Consultation rescheduled successfully.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not reschedule appointment."
      );
    }
  };

  const handleCancelAppointment = async (id: string) => {
    setError(null);
    setFeedback(null);
    try {
      await apiClient.patch(`/appointments/${id}`, { status: "cancelled" });
      setFeedback("Appointment cancelled and consultation credit handled per policy.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to cancel appointment.");
    }
  };

  const toggleDest = (code: string) => {
    setPreferredDestinations((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const handleSubmitIntake = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingIntake(true);
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post("/consultations", {
        qualifications,
        graduationYear: Number(graduationYear),
        university,
        internshipDetails,
        professionalExperience,
        professionalRegistration,
        englishProficiency,
        preferredDestinations,
        budget,
        expectedTimeline,
        careerObjectives,
      });
      await loadData();
      setFeedback("Career assessment profile saved for your advisor.");
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not submit assessment profile."
      );
    } finally {
      setSubmittingIntake(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback Banners */}
      {feedback && (
        <div
          className="flex items-center gap-2 rounded-xl border p-3.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--ps-badge-emerald-bg)",
            borderColor: "var(--ps-badge-emerald-border)",
            color: "var(--ps-badge-emerald-text)",
          }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div
          className="rounded-xl border p-3.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--ps-badge-rose-bg)",
            borderColor: "var(--ps-badge-rose-border)",
            color: "var(--ps-badge-rose-text)",
          }}
        >
          {error}
        </div>
      )}

      {/* PANEL 1: Authoritative Regional Consultation Offer & Checkout */}
      <div className="ps-card rounded-2xl border border-[var(--ps-accent)]/40 p-6">
        {loading && !welcomeOffer ? (
          <div className="flex items-center gap-2 text-xs text-[var(--ps-text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading your regional consultation pricing...</span>
          </div>
        ) : welcomeOffer ? (
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase"
                  style={{
                    backgroundColor: welcomeOffer.promoApplied
                      ? "var(--ps-badge-emerald-bg)"
                      : "var(--ps-badge-gold-bg)",
                    borderColor: welcomeOffer.promoApplied
                      ? "var(--ps-badge-emerald-border)"
                      : "var(--ps-badge-gold-border)",
                    color: welcomeOffer.promoApplied
                      ? "var(--ps-badge-emerald-text)"
                      : "var(--ps-badge-gold-text)",
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {welcomeOffer.promoApplied
                      ? welcomeOffer.promoBadgeLabel || "Special Welcome Offer"
                      : "1-on-1 Paid Advisory Session"}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-[var(--ps-text-muted)]">
                  {welcomeOffer.sessionDurationMinutes} minutes · Google Meet · Valid{" "}
                  {welcomeOffer.validityDays} days from confirmed payment
                </span>
              </div>

              <h1 className="font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
                {welcomeOffer.heading} — {welcomeOffer.serviceName}
              </h1>
              <p className="text-xs leading-relaxed text-[var(--ps-text-secondary)]">
                {welcomeOffer.description}
              </p>

              {welcomeOffer.deliverables.length > 0 && (
                <ul className="grid grid-cols-1 gap-1.5 pt-1 text-xs text-[var(--ps-text-secondary)] sm:grid-cols-2">
                  {welcomeOffer.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ps-emerald)]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              )}

              {welcomeOffer.promoApplied && welcomeOffer.promoExpiresAt && (
                <p className="text-[11px] font-semibold text-[var(--ps-accent)]">
                  Welcome offer expires{" "}
                  {new Date(welcomeOffer.promoExpiresAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              )}

              <p className="text-[11px] text-[var(--ps-text-muted)]">
                {welcomeOffer.paidConsultationDisclaimer}
              </p>
            </div>

            {/* Price & Payment Action Box */}
            <div className="ps-card-muted shrink-0 rounded-2xl p-5 space-y-3 lg:min-w-[290px]">
              <div className="flex items-center justify-between text-[11px] text-[var(--ps-text-secondary)]">
                <span>Billing Region: {welcomeOffer.billingCountryCode}</span>
                <span>{welcomeOffer.taxInclusive ? "Tax Inclusive" : "+ Applicable Tax"}</span>
              </div>

              {welcomeOffer.promoApplied && welcomeOffer.savingsMinorUnits > 0 ? (
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-[var(--ps-text-muted)] line-through">
                      {formatMoney(welcomeOffer.currency, welcomeOffer.originalAmountMinorUnits)}
                    </span>
                    <span className="font-serif text-3xl font-bold text-[var(--ps-accent)]">
                      {formatMoney(welcomeOffer.currency, welcomeOffer.finalAmountMinorUnits)}
                    </span>
                  </div>
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: "var(--ps-badge-emerald-bg)",
                      color: "var(--ps-badge-emerald-text)",
                    }}
                  >
                    You Save: {formatMoney(welcomeOffer.currency, welcomeOffer.savingsMinorUnits)}
                  </span>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <div className="font-serif text-3xl font-bold text-[var(--ps-accent)]">
                    {formatMoney(welcomeOffer.currency, welcomeOffer.finalAmountMinorUnits)}
                  </div>
                  <p className="text-[11px] text-[var(--ps-text-muted)]">
                    {welcomeOffer.promoIneligibleReason || "Standard regional rate"}
                  </p>
                </div>
              )}

              <button
                type="button"
                disabled={creatingOrder}
                onClick={() => void handleCreateConsultationOrder()}
                className="ps-btn-accent flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
              >
                {creatingOrder ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                <span>{welcomeOffer.ctaLabel}</span>
              </button>

              {createdOrder && (
                <div className="rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-3 text-[11px] space-y-1">
                  <p className="font-semibold text-[var(--ps-text-primary)]">
                    Order Ready: <span className="font-mono">{createdOrder.orderNumber}</span>
                  </p>
                  <p className="text-[var(--ps-text-secondary)]">
                    Total Payable:{" "}
                    <strong>
                      {formatMoney(createdOrder.currency, createdOrder.totalMinorUnits)}
                    </strong>{" "}
                    · Gateway Ref:{" "}
                    <span className="font-mono">{createdOrder.gatewayOrderId}</span>
                  </p>
                  <Link
                    href="/student/payments/"
                    className="inline-block font-semibold text-[var(--ps-blue)] underline"
                  >
                    Complete / View Order in My Payments →
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ps-accent)] uppercase">
                <Compass className="h-4 w-4" />
                <span>Country Selection Guidance</span>
              </p>
              <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ps-text-primary)]">
                1-on-1 International Career Consultation
              </h1>
              <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
                {config?.disclaimer ||
                  "Paid advisory sessions unlock directly once published by PhysioSphere administration."}
              </p>
            </div>
            {config && (
              <div className="ps-card-muted rounded-2xl px-5 py-3 text-right">
                <p className="text-[11px] text-[var(--ps-text-secondary)] uppercase">
                  Standard Fee
                </p>
                <p className="font-mono text-2xl font-bold text-[var(--ps-accent)]">
                  {config.displayAmount}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PANEL 2 & 3: Schedule Slot + Upcoming Appointments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Panel 2: Schedule Your 1-on-1 Session */}
        <form
          onSubmit={handleBookSlot}
          className="ps-card space-y-4 rounded-2xl p-6 text-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
              <CalendarClock className="h-4 w-4 text-[var(--ps-accent)]" />
              <span>Book Your Time Slot</span>
            </h2>
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
              style={{
                backgroundColor:
                  totalAvailableCredits > 0
                    ? "var(--ps-badge-emerald-bg)"
                    : "var(--ps-badge-amber-bg)",
                color:
                  totalAvailableCredits > 0
                    ? "var(--ps-badge-emerald-text)"
                    : "var(--ps-badge-amber-text)",
              }}
            >
              {totalAvailableCredits} Credit{totalAvailableCredits === 1 ? "" : "s"} Available
            </span>
          </div>

          {totalAvailableCredits === 0 ? (
            <div className="ps-card-muted rounded-xl p-4 space-y-2 text-[11px] text-[var(--ps-text-secondary)]">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--ps-text-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--ps-accent)]" />
                <span>Confirmed Payment Required Before Scheduling</span>
              </div>
              <p>
                Complete checkout above to activate your 1-on-1 consultation credit. Once verified, counsellor availability and instant Google Meet booking unlock right here.
              </p>
            </div>
          ) : (
            <p className="text-[11px] text-[var(--ps-text-secondary)]">
              Your paid entitlement expires{" "}
              <strong>
                {new Date(activeConsultationEntitlements[0].validUntil).toLocaleDateString()}
              </strong>
              . Select an available counsellor and time slot below.
            </p>
          )}

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Select Counsellor / Advisor
            </label>
            <select
              value={hostUserId}
              onChange={(e) => setHostUserId(e.target.value)}
              className="ps-input w-full rounded-xl px-3 py-2"
            >
              {professionals.length === 0 ? (
                <option value="">Assigned Career Advisor</option>
              ) : (
                professionals.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.fullName} — {p.designation}
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedProf && (
            <div className="ps-card-muted space-y-1.5 rounded-xl p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--ps-text-primary)]">
                  {selectedProf.fullName}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-semibold"
                  style={{
                    color: selectedProf.googleCalendarConnected
                      ? "var(--ps-emerald)"
                      : "var(--ps-amber)",
                  }}
                >
                  <Video className="h-3 w-3" />
                  {selectedProf.googleCalendarConnected
                    ? "Google Meet Ready"
                    : "Calendar Sync Pending"}
                </span>
              </div>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                {selectedProf.qualifications || "Physiotherapy Career Advisor"} ·{" "}
                {selectedProf.experienceYears} yrs experience
              </p>
              {selectedProf.availabilitySlots.filter((s) => s.isActive).length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {selectedProf.availabilitySlots
                    .filter((s) => s.isActive)
                    .map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg border border-[var(--ps-border)] bg-[var(--ps-surface)] px-2 py-0.5 text-[10px] text-[var(--ps-text-primary)]"
                      >
                        {DAY_NAMES[s.dayOfWeek]} {s.startTime}–{s.endTime}
                      </span>
                    ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Session Topic *
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Preferred Date &amp; Time *
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Questions for Your Advisor
            </label>
            <textarea
              rows={2}
              value={studentNotes}
              onChange={(e) => setStudentNotes(e.target.value)}
              placeholder="Target country preferences, graduation year, or licensing questions..."
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={bookingSlot || totalAvailableCredits === 0}
            className="ps-btn-primary w-full rounded-xl py-2.5 font-semibold disabled:opacity-50"
          >
            {bookingSlot ? "Confirming Slot..." : "Confirm Appointment Slot"}
          </button>
        </form>

        {/* Panel 3: Upcoming & Past Consultations */}
        <div className="ps-card space-y-4 rounded-2xl p-6 text-xs lg:col-span-7">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
            <UserCheck className="h-4 w-4 text-[var(--ps-blue)]" />
            <span>Your Scheduled Consultations ({appointments.length})</span>
          </h2>

          {appointments.length === 0 ? (
            <div className="ps-card-muted rounded-xl p-6 text-center text-[var(--ps-text-secondary)]">
              No consultation appointments booked yet. Complete payment and reserve a slot on the left.
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div key={appt._id} className="ps-card-muted space-y-3 rounded-2xl p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor:
                            appt.status === "scheduled" || appt.status === "rescheduled"
                              ? "var(--ps-badge-emerald-bg)"
                              : "var(--ps-badge-slate-bg)",
                          color:
                            appt.status === "scheduled" || appt.status === "rescheduled"
                              ? "var(--ps-badge-emerald-text)"
                              : "var(--ps-badge-slate-text)",
                        }}
                      >
                        {appt.status}
                      </span>
                      {appt.creditState && appt.creditState !== "none" && (
                        <span className="ml-2 rounded-full border border-[var(--ps-border)] px-2 py-0.5 text-[10px] text-[var(--ps-text-muted)]">
                          Credit: {appt.creditState}
                        </span>
                      )}
                      <h3 className="mt-1.5 text-sm font-semibold text-[var(--ps-text-primary)]">
                        {appt.topic}
                      </h3>
                      <p className="text-[var(--ps-text-secondary)]">
                        With <strong>{appt.hostName || "Assigned Advisor"}</strong>
                      </p>
                    </div>
                    <div className="text-right text-[var(--ps-text-secondary)]">
                      <p className="flex items-center justify-end gap-1 font-medium text-[var(--ps-text-primary)]">
                        <Calendar className="h-3.5 w-3.5 text-[var(--ps-accent)]" />
                        {new Date(appt.scheduledFor).toLocaleString()}
                      </p>
                      <p className="mt-0.5 flex items-center justify-end gap-1">
                        <Clock className="h-3 w-3" /> {appt.durationMinutes} mins ({appt.timezone})
                      </p>
                    </div>
                  </div>

                  {/* Google Meet Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] px-3 py-2">
                    {appt.meetingUrl ? (
                      <>
                        <span className="flex items-center gap-1.5 text-[var(--ps-emerald)]">
                          <Video className="h-3.5 w-3.5" /> Google Meet Ready
                        </span>
                        <a
                          href={appt.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ps-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1 font-semibold"
                        >
                          Join Google Meet
                        </a>
                      </>
                    ) : (
                      <span className="text-[var(--ps-text-muted)]">
                        Google Meet link pending counsellor Google Calendar connection.
                      </span>
                    )}
                  </div>

                  {(appt.status === "scheduled" || appt.status === "rescheduled") && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRescheduleId(rescheduleId === appt._id ? null : appt._id)
                        }
                        className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1"
                      >
                        <RefreshCw className="h-3 w-3" /> Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCancelAppointment(appt._id)}
                        className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1"
                        style={{
                          borderColor: "var(--ps-badge-rose-border)",
                          color: "var(--ps-badge-rose-text)",
                        }}
                      >
                        <XCircle className="h-3 w-3" /> Cancel
                      </button>
                    </div>
                  )}

                  {rescheduleId === appt._id && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-3">
                      <input
                        type="datetime-local"
                        value={rescheduleDate}
                        onChange={(e) => setRescheduleDate(e.target.value)}
                        className="ps-input rounded-lg px-2 py-1"
                      />
                      <button
                        type="button"
                        onClick={() => void handleReschedule(appt._id)}
                        className="ps-btn-primary rounded-lg px-3 py-1 font-semibold"
                      >
                        Save New Time
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Career & Academic Intake Form */}
      <div className="ps-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setProfileFormOpen((v) => !v)}
          className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-[var(--ps-surface-hover)]"
        >
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--ps-text-primary)]">
              Optional Academic &amp; Destination Pre-Assessment Form
            </h2>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Share your BPT/MPT qualifications, experience &amp; country goals in advance so your advisor prepares tailored licensing notes ({consultations.length} submitted).
            </p>
          </div>
          {profileFormOpen ? (
            <ChevronDown className="h-5 w-5 text-[var(--ps-text-muted)]" />
          ) : (
            <ChevronRight className="h-5 w-5 text-[var(--ps-text-muted)]" />
          )}
        </button>

        {profileFormOpen && (
          <form
            onSubmit={handleSubmitIntake}
            className="border-t border-[var(--ps-border)] p-6 space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  Qualifications *
                </span>
                <input
                  type="text"
                  required
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  Graduation Year *
                </span>
                <input
                  type="number"
                  required
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  University *
                </span>
                <input
                  type="text"
                  required
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  Internship Details *
                </span>
                <input
                  type="text"
                  required
                  value={internshipDetails}
                  onChange={(e) => setInternshipDetails(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  Professional Experience *
                </span>
                <input
                  type="text"
                  required
                  value={professionalExperience}
                  onChange={(e) => setProfessionalExperience(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  Registration &amp; English Proficiency *
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={professionalRegistration}
                    onChange={(e) => setProfessionalRegistration(e.target.value)}
                    placeholder="IAP / State Council"
                    className="ps-input w-full rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={englishProficiency}
                    onChange={(e) => setEnglishProficiency(e.target.value)}
                    placeholder="IELTS 7.0 / Pending"
                    className="ps-input w-full rounded-xl px-3 py-2"
                  />
                </div>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                  Budget &amp; Timeline *
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="Budget"
                    className="ps-input w-full rounded-xl px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={expectedTimeline}
                    onChange={(e) => setExpectedTimeline(e.target.value)}
                    placeholder="6–12 months"
                    className="ps-input w-full rounded-xl px-3 py-2"
                  />
                </div>
              </label>
            </div>

            <div>
              <span className="block font-semibold text-[var(--ps-text-secondary)] uppercase">
                Preferred Destinations *
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {["UK", "US", "CA", "AU", "IE", "AE"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => toggleDest(code)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      preferredDestinations.includes(code)
                        ? "ps-btn-primary"
                        : "ps-btn-secondary"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="font-semibold text-[var(--ps-text-secondary)] uppercase">
                Career Objectives *
              </span>
              <textarea
                required
                rows={2}
                value={careerObjectives}
                onChange={(e) => setCareerObjectives(e.target.value)}
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </label>

            <button
              type="submit"
              disabled={submittingIntake}
              className="ps-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-semibold disabled:opacity-60"
            >
              {submittingIntake && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Pre-Assessment Profile</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function StudentConsultationPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="1-on-1 Career Consultation"
        subtitle="Authoritative regional pricing, Google Meet scheduling, and advisor roadmap guidance"
      >
        <ConsultationContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
