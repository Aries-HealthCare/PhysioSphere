"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, ShieldCheck, UserPlus } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const STEPS = [
  "1. Personal Details",
  "2. Academic Profile",
  "3. Destination Selection",
  "4. Account & Mentorship",
  "5. Review & Create",
] as const;

export default function AdminAddNewStudentPage() {
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("24");
  const [gender, setGender] = useState<"female" | "male" | "non_binary" | "prefer_not_to_say">(
    "female"
  );
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");
  const [residentialCountry, setResidentialCountry] = useState("India");

  // Academic
  const [qualification, setQualification] = useState("BPT");
  const [university, setUniversity] = useState("");
  const [college, setCollege] = useState("");
  const [graduationYear, setGraduationYear] = useState("2023");
  const [internshipStatus, setInternshipStatus] = useState("Completed");
  const [experienceYears, setExperienceYears] = useState("2 years");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [englishTest, setEnglishTest] = useState("IELTS Academic");
  const [englishScore, setEnglishScore] = useState("");

  // Destination
  const [destinationDecision, setDestinationDecision] = useState<"decided" | "not_decided">(
    "not_decided"
  );
  const [targetCountryCode, setTargetCountryCode] = useState("UK");
  const [targetAuthorityCode, setTargetAuthorityCode] = useState("DHA");
  const [targetState, setTargetState] = useState("");

  // Account & Mentorship
  const [mentors, setMentors] = useState<{ userId: string; fullName: string }[]>([]);
  const [assignedMentorId, setAssignedMentorId] = useState("");
  const [availableTags, setAvailableTags] = useState<{ slug: string; name: string }[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sendInviteEmail, setSendInviteEmail] = useState(true);
  const [onboardingNote, setOnboardingNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdStudent, setCreatedStudent] = useState<{
    studentId: string;
    studentUserId: string;
    email: string;
    destinationDecision: string;
    targetCountryCode: string | null;
    targetAuthorityCode: string | null;
  } | null>(null);

  useEffect(() => {
    Promise.allSettled([
      apiClient.get<{ mentors: { userId: string; fullName: string }[] }>("/mentors"),
      apiClient.get<{ tags: { slug: string; name: string }[] }>("/admin/tags"),
    ]).then(([mRes, tRes]) => {
      if (mRes.status === "fulfilled") setMentors(mRes.value.mentors);
      if (tRes.status === "fulfilled") setAvailableTags(tRes.value.tags);
    });
  }, []);

  const handleToggleTag = (slug: string) => {
    setSelectedTags((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug]
    );
  };

  const handleCreateStudent = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        fullName,
        email,
        age: Number(age),
        gender,
        phoneCountryCode,
        phoneNumber,
        residentialAddress,
        residentialCountry,
        destinationDecision,
        targetCountryCode: destinationDecision === "decided" ? targetCountryCode : null,
        targetAuthorityCode:
          destinationDecision === "decided" && targetCountryCode === "AE"
            ? targetAuthorityCode
            : null,
        targetState:
          destinationDecision === "decided" && targetCountryCode === "US" && targetState.trim()
            ? targetState.trim()
            : null,
        academicProfile: {
          qualification: qualification || null,
          university: university || null,
          college: college || null,
          graduationYear: graduationYear ? Number(graduationYear) : null,
          internshipStatus: internshipStatus || null,
          experienceYears: experienceYears || null,
          registrationNumber: registrationNumber || null,
          englishTest: englishTest || null,
          englishScore: englishScore || null,
        },
        assignedMentorId: assignedMentorId || null,
        tags: selectedTags,
        onboardingNote: onboardingNote.trim() || undefined,
        sendInviteEmail,
      };

      const res = await apiClient.post<{
        student: {
          studentId: string;
          studentUserId: string;
          email: string;
          destinationDecision: string;
          targetCountryCode: string | null;
          targetAuthorityCode: string | null;
        };
      }>("/admin/students", payload);

      setCreatedStudent(res.student);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : "Failed to onboard student."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (createdStudent) {
    return (
      <AdminPortalShell
        title="Student Onboarded"
        subtitle="Immutable Student ID Provisioned & Verification Email Queued"
      >
        <div className="mx-auto max-w-2xl glass-obsidian rounded-3xl p-8 text-center space-y-5">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h1 className="font-serif text-2xl font-bold text-white">
            Student Account Created
          </h1>
          <p className="text-sm text-slate-300">
            Assigned immutable Student ID:{" "}
            <strong className="font-mono text-[#D4AF37]">{createdStudent.studentId}</strong>
          </p>
          <p className="text-xs text-slate-400">
            Status remains <strong>Pending Email Verification</strong> until the student clicks
            the single-use verification link sent to <strong>{createdStudent.email}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs">
            <Link
              href={`/admin/crm/?search=${encodeURIComponent(createdStudent.studentId)}`}
              className="btn-gold rounded-xl px-5 py-2.5 font-semibold"
            >
              Open Student 360° Profile
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedStudent(null);
                setStep(0);
                setFullName("");
                setEmail("");
                setPhoneNumber("");
              }}
              className="btn-cerulean rounded-xl px-5 py-2.5 font-semibold"
            >
              Onboard Another Student
            </button>
          </div>
        </div>
      </AdminPortalShell>
    );
  }

  return (
    <AdminPortalShell
      title="Add New Student"
      subtitle="5-Step Enterprise Student Onboarding Wizard with Strict RBAC & Atomic PS-ID Generation"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Stepper Header */}
        <div className="glass-obsidian grid grid-cols-2 gap-2 rounded-2xl p-3 sm:grid-cols-5 text-xs">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded-xl px-3 py-2 text-left font-semibold transition-colors ${
                step === idx
                  ? "bg-[#071426] text-[#FFE5A0]"
                  : idx < step
                  ? "bg-emerald-500/15 text-emerald-700"
                  : "text-slate-400 hover:bg-slate-500/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="glass-obsidian rounded-3xl p-6 space-y-5 text-xs">
          {step === 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="font-semibold text-white">Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Aisha Nair"
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Email Address *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Age *</span>
                <input
                  type="number"
                  min={17}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Gender *</span>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "female" | "male" | "non_binary" | "prefer_not_to_say")
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="non_binary">Non-binary</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold text-white">Code *</span>
                  <input
                    type="text"
                    value={phoneCountryCode}
                    onChange={(e) => setPhoneCountryCode(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                  />
                </label>
                <label className="col-span-2 space-y-1">
                  <span className="font-semibold text-white">Mobile Number *</span>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                  />
                </label>
              </div>
              <label className="space-y-1">
                <span className="font-semibold text-white">Residential Country *</span>
                <input
                  type="text"
                  value={residentialCountry}
                  onChange={(e) => setResidentialCountry(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-semibold text-white">Residential Address *</span>
                <input
                  type="text"
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  placeholder="Full residential address"
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="font-semibold text-white">Qualification</span>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">University</span>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="RGUHS / MUHS / Delhi University"
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">College Name</span>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Graduation Year</span>
                <input
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Internship Status</span>
                <input
                  type="text"
                  value={internshipStatus}
                  onChange={(e) => setInternshipStatus(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Clinical Experience</span>
                <input
                  type="text"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-white">Current Registration No.</span>
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="IAP / State Council Reg No."
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold text-white">English Test</span>
                  <input
                    type="text"
                    value={englishTest}
                    onChange={(e) => setEnglishTest(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-white">Score</span>
                  <input
                    type="text"
                    value={englishScore}
                    onChange={(e) => setEnglishScore(e.target.value)}
                    placeholder="7.5"
                    className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="font-semibold text-white">Destination Decision</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/15 bg-[#050E1D] p-4">
                  <input
                    type="radio"
                    name="destDecision"
                    checked={destinationDecision === "decided"}
                    onChange={() => setDestinationDecision("decided")}
                  />
                  <div>
                    <strong className="text-white">Decided Target Country</strong>
                    <p className="text-slate-400">Assign target destination country and authority.</p>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/15 bg-[#050E1D] p-4">
                  <input
                    type="radio"
                    name="destDecision"
                    checked={destinationDecision === "not_decided"}
                    onChange={() => setDestinationDecision("not_decided")}
                  />
                  <div>
                    <strong className="text-white">Not Decided</strong>
                    <p className="text-slate-400">
                      Hide country selection and keep candidate in Career Discovery.
                    </p>
                  </div>
                </label>
              </div>

              {destinationDecision === "decided" && (
                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="font-semibold text-white">Target Country</span>
                    <select
                      value={targetCountryCode}
                      onChange={(e) => setTargetCountryCode(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                    >
                      <option value="UK">United Kingdom — HCPC</option>
                      <option value="US">United States — FSBPT NPTE</option>
                      <option value="CA">Canada — CAPR CPTE</option>
                      <option value="AU">Australia — APC Written</option>
                      <option value="IE">Ireland — CORU</option>
                      <option value="AE">United Arab Emirates</option>
                    </select>
                  </label>

                  {targetCountryCode === "AE" && (
                    <label className="space-y-1">
                      <span className="font-semibold text-white">UAE Licensing Authority</span>
                      <select
                        value={targetAuthorityCode}
                        onChange={(e) => setTargetAuthorityCode(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                      >
                        <option value="DHA">DHA — Dubai</option>
                        <option value="DOH">DOH — Abu Dhabi</option>
                        <option value="MOHAP">MOHAP — UAE</option>
                      </select>
                    </label>
                  )}

                  {targetCountryCode === "US" && (
                    <label className="space-y-1">
                      <span className="font-semibold text-white">Target US State (Optional)</span>
                      <input
                        type="text"
                        value={targetState}
                        onChange={(e) => setTargetState(e.target.value)}
                        placeholder="e.g. Texas, New York, California"
                        className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-emerald-700">
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Strict Privilege &amp; Security Policy:</strong> Account role is permanently locked to{" "}
                  <code>student</code>, password is never created or viewed by staff (an inbox verification + password setup flow is sent), and email stays unverified until student confirmation.
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="font-semibold text-white">Assign Clinical Mentor (Optional)</span>
                  <select
                    value={assignedMentorId}
                    onChange={(e) => setAssignedMentorId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                  >
                    <option value="">No mentor assigned yet</option>
                    {mentors.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.fullName}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    checked={sendInviteEmail}
                    onChange={(e) => setSendInviteEmail(e.target.checked)}
                  />
                  <span className="font-semibold text-white">
                    Send Verification &amp; Onboarding Email Immediately
                  </span>
                </label>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-white">Assign Initial CRM Tags</span>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map((t) => {
                    const active = selectedTags.includes(t.slug);
                    return (
                      <button
                        key={t.slug}
                        type="button"
                        onClick={() => handleToggleTag(t.slug)}
                        className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                          active
                            ? "bg-[#163D73] text-white"
                            : "border border-white/15 text-slate-400 hover:bg-slate-500/10"
                        }`}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold text-white">
                  Confidential Staff Onboarding Note (Never Exposed to Student)
                </span>
                <textarea
                  rows={3}
                  value={onboardingNote}
                  onChange={(e) => setOnboardingNote(e.target.value)}
                  placeholder="Optional internal counselling summary..."
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#050E1D] p-5 space-y-2">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <ShieldCheck className="h-4 w-4" />
                  <strong className="text-sm text-white">Pre-Creation Profile Review</strong>
                </div>
                <p>
                  <strong>Name:</strong> {fullName || "—"} · <strong>Email:</strong> {email || "—"}
                </p>
                <p>
                  <strong>Mobile:</strong> {phoneCountryCode} {phoneNumber || "—"} ·{" "}
                  <strong>Residential Country:</strong> {residentialCountry}
                </p>
                <p>
                  <strong>Academic:</strong> {qualification} · {university || "University N/A"} (
                  {graduationYear})
                </p>
                <p>
                  <strong>Destination:</strong>{" "}
                  {destinationDecision === "decided"
                    ? `${targetCountryCode}${targetCountryCode === "AE" ? ` · ${targetAuthorityCode}` : ""}${targetState ? ` (${targetState})` : ""}`
                    : "Not Decided (Career Discovery)"}
                </p>
                <p>
                  <strong>Student ID:</strong> Generated atomically on backend (<code>PS-2026-XXXXXX</code>) ·{" "}
                  <strong>Email Status:</strong> Pending Student Inbox Verification
                </p>
              </div>
              {errorMsg && <p className="text-rose-400 font-semibold">{errorMsg}</p>}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="rounded-xl border border-white/15 px-4 py-2 font-semibold disabled:opacity-40"
            >
              Previous Step
            </button>
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(4, s + 1))}
                className="btn-cerulean rounded-xl px-5 py-2 font-semibold"
              >
                Next Step →
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || !fullName || !email || !phoneNumber || !residentialAddress}
                onClick={() => void handleCreateStudent()}
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-6 py-2 font-semibold disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" />
                <span>{submitting ? "Provisioning Account..." : "Create Student Account"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </AdminPortalShell>
  );
}
