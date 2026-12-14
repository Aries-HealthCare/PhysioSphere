"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, GraduationCap, Loader2, Save, ShieldCheck } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  DigitalStudentIdCard,
  type StudentIdCardData,
} from "@/components/student/DigitalStudentIdCard";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { useAuth, type StudentProfile } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";

function StudentProfileContent() {
  const { studentProfile, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(studentProfile);
  const [idCard, setIdCard] = useState<StudentIdCardData | null>(null);

  const [fullName, setFullName] = useState(studentProfile?.fullName || "");
  const [age, setAge] = useState(String(studentProfile?.age || ""));
  const [residentialAddress, setResidentialAddress] = useState(
    studentProfile?.residentialAddress || ""
  );
  const [addressLine1, setAddressLine1] = useState(studentProfile?.addressLine1 || "");
  const [streetAddress, setStreetAddress] = useState(studentProfile?.streetAddress || "");
  const [stateProvince, setStateProvince] = useState(studentProfile?.state || "");
  const [city, setCity] = useState(studentProfile?.city || "");
  const [pinCode, setPinCode] = useState(studentProfile?.pinCode || "");
  const [residentialCountry, setResidentialCountry] = useState(
    studentProfile?.residentialCountry || ""
  );
  const [phoneNumber, setPhoneNumber] = useState(studentProfile?.phoneNumber || "");
  const [targetState, setTargetState] = useState(studentProfile?.targetState || "");
  const [targetExamDate, setTargetExamDate] = useState(
    studentProfile?.targetExamDate
      ? String(studentProfile.targetExamDate).slice(0, 10)
      : ""
  );

  // Academic & Licensure Profile
  const [qualification, setQualification] = useState(
    studentProfile?.academicProfile?.qualification || ""
  );
  const [university, setUniversity] = useState(
    studentProfile?.academicProfile?.university || ""
  );
  const [college, setCollege] = useState(studentProfile?.academicProfile?.college || "");
  const [graduationYear, setGraduationYear] = useState(
    studentProfile?.academicProfile?.graduationYear
      ? String(studentProfile.academicProfile.graduationYear)
      : ""
  );
  const [internshipStatus, setInternshipStatus] = useState(
    studentProfile?.academicProfile?.internshipStatus || ""
  );
  const [experienceYears, setExperienceYears] = useState(
    studentProfile?.academicProfile?.experienceYears || ""
  );
  const [registrationNumber, setRegistrationNumber] = useState(
    studentProfile?.academicProfile?.registrationNumber || ""
  );
  const [englishTest, setEnglishTest] = useState(
    studentProfile?.academicProfile?.englishTest || ""
  );
  const [englishScore, setEnglishScore] = useState(
    studentProfile?.academicProfile?.englishScore || ""
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfileAndCard = async () => {
      try {
        const [pRes, idRes] = await Promise.all([
          apiClient.get<{ profile: StudentProfile }>("/students/me/profile"),
          apiClient.get<{ card: StudentIdCardData }>("/students/me/id-card").catch(() => ({
            card: null,
          })),
        ]);
        const p = pRes.profile;
        setProfile(p);
        setIdCard(idRes.card);
        setFullName(p.fullName);
        setAge(String(p.age));
        setResidentialAddress(p.residentialAddress);
        setAddressLine1(p.addressLine1 || "");
        setStreetAddress(p.streetAddress || "");
        setStateProvince(p.state || "");
        setCity(p.city || "");
        setPinCode(p.pinCode || "");
        setResidentialCountry(p.residentialCountry);
        setPhoneNumber(p.phoneNumber);
        setTargetState(p.targetState || "");
        setTargetExamDate(p.targetExamDate ? String(p.targetExamDate).slice(0, 10) : "");
        setQualification(p.academicProfile?.qualification || "");
        setUniversity(p.academicProfile?.university || "");
        setCollege(p.academicProfile?.college || "");
        setGraduationYear(
          p.academicProfile?.graduationYear ? String(p.academicProfile.graduationYear) : ""
        );
        setInternshipStatus(p.academicProfile?.internshipStatus || "");
        setExperienceYears(p.academicProfile?.experienceYears || "");
        setRegistrationNumber(p.academicProfile?.registrationNumber || "");
        setEnglishTest(p.academicProfile?.englishTest || "");
        setEnglishScore(p.academicProfile?.englishScore || "");
      } catch {
        // Fallback to auth context profile
      }
    };
    void loadProfileAndCard();
  }, []);

  const handleSave = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const composedSummary = [
        addressLine1.trim(),
        streetAddress.trim(),
        city.trim(),
        stateProvince.trim(),
        pinCode.trim(),
      ]
        .filter(Boolean)
        .join(", ");
      const res = await apiClient.patch<{ profile: StudentProfile }>(
        "/students/me/profile",
        {
          fullName: fullName.trim(),
          age: Number(age),
          residentialAddress: composedSummary || residentialAddress.trim(),
          addressLine1: addressLine1.trim() || null,
          streetAddress: streetAddress.trim() || null,
          city: city.trim() || null,
          state: stateProvince.trim() || null,
          pinCode: pinCode.trim() || null,
          residentialCountry: residentialCountry.trim(),
          phoneNumber: phoneNumber.trim(),
          targetState: targetState.trim() || null,
          targetExamDate: targetExamDate ? new Date(targetExamDate).toISOString() : null,
          academicProfile: {
            qualification: qualification.trim() || null,
            university: university.trim() || null,
            college: college.trim() || null,
            graduationYear: graduationYear ? Number(graduationYear) : null,
            internshipStatus: internshipStatus.trim() || null,
            experienceYears: experienceYears.trim() || null,
            registrationNumber: registrationNumber.trim() || null,
            englishTest: englishTest.trim() || null,
            englishScore: englishScore.trim() || null,
          },
        }
      );
      setProfile(res.profile);
      await refreshProfile();
      setFeedback("Personal and academic profile saved to MongoDB Atlas.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-obsidian flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 p-6">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
            Candidate Identity &amp; Credentials
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            My Profile &amp; Academic Dossier
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Maintain accurate contact, target exam timeline, and academic qualification details for your licensing pathway.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="rounded-full border border-emerald-400/35 bg-emerald-950/40 px-3 py-1 font-semibold text-emerald-300">
            <ShieldCheck className="mr-1 inline h-3.5 w-3.5" />
            Profile: {profile?.profileVerificationStatus || "pending"}
          </span>
          <span className="rounded-full border border-[#38BDF8]/35 bg-[#102B50] px-3 py-1 font-semibold text-[#7DD3FC]">
            Academic: {profile?.academicVerificationStatus || "pending"}
          </span>
          <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/15 px-3 py-1 font-semibold text-[#FFE5A0]">
            Registration: {profile?.registrationVerificationStatus || "pending"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive 3D Digital ID Card */}
        <div className="space-y-4 lg:col-span-5">
          {idCard ? (
            <DigitalStudentIdCard card={idCard} />
          ) : (
            <div className="glass-sapphire-card rounded-3xl p-6 text-xs text-slate-300">
              <p className="font-bold text-[#D4AF37] uppercase">Educational Membership</p>
              <p className="mt-2 text-lg font-semibold text-white">{profile?.fullName}</p>
              <p className="font-mono text-[#38BDF8]">{profile?.studentId}</p>
              <Link
                href="/student/id-card/"
                className="btn-cerulean mt-4 inline-block rounded-xl px-4 py-2 font-semibold"
              >
                Open Digital Student ID →
              </Link>
            </div>
          )}
        </div>

        {/* Complete Profile & Academic Form */}
        <form
          onSubmit={handleSave}
          className="glass-obsidian space-y-6 rounded-3xl border border-white/10 p-6 sm:p-8 lg:col-span-7"
        >
          {feedback && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div>
            <h2 className="font-serif text-lg font-semibold text-white">
              Personal &amp; Contact Information
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-300 uppercase">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-age" className="block text-xs font-semibold text-slate-300 uppercase">
                  Age
                </label>
                <input
                  id="prof-age"
                  type="number"
                  min={17}
                  max={100}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-300 uppercase">
                  Mobile ({profile?.phoneCountryCode})
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-address-line1" className="block text-xs font-semibold text-slate-300 uppercase">
                  Address
                </label>
                <input
                  id="prof-address-line1"
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Flat / House No., Building"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-street-address" className="block text-xs font-semibold text-slate-300 uppercase">
                  Street Address
                </label>
                <input
                  id="prof-street-address"
                  type="text"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="Street, Road, Locality"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-country" className="block text-xs font-semibold text-slate-300 uppercase">
                  Country
                </label>
                <input
                  id="prof-country"
                  type="text"
                  required
                  value={residentialCountry}
                  onChange={(e) => setResidentialCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-res-state" className="block text-xs font-semibold text-slate-300 uppercase">
                  State / Province
                </label>
                <input
                  id="prof-res-state"
                  type="text"
                  value={stateProvince}
                  onChange={(e) => setStateProvince(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-city" className="block text-xs font-semibold text-slate-300 uppercase">
                  City
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-pin-code" className="block text-xs font-semibold text-slate-300 uppercase">
                  PIN / Postal Code
                </label>
                <input
                  id="prof-pin-code"
                  type="text"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-address" className="block text-xs font-semibold text-slate-300 uppercase">
                  Full Address Summary
                </label>
                <input
                  id="prof-address"
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-exam-date" className="block text-xs font-semibold text-slate-300 uppercase">
                  Target Examination Date
                </label>
                <input
                  id="prof-exam-date"
                  type="date"
                  value={targetExamDate}
                  onChange={(e) => setTargetExamDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              {profile?.targetCountryCode === "US" && (
                <div className="sm:col-span-2">
                  <label htmlFor="prof-state" className="block text-xs font-semibold text-slate-300 uppercase">
                    Target US State Board (Optional)
                  </label>
                  <input
                    id="prof-state"
                    type="text"
                    value={targetState}
                    onChange={(e) => setTargetState(e.target.value)}
                    placeholder="e.g. New York, Texas, California"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-white/10 pt-5">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-white">
              <GraduationCap className="h-5 w-5 text-[#D4AF37]" />
              <span>Academic &amp; Professional Physiotherapy Profile</span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Qualification (BPT / MPT / DPT)
                </label>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. BPT, MPT Orthopedics"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  University
                </label>
                <input
                  type="text"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="Awarding University"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Physiotherapy College
                </label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Graduation Year
                </label>
                <input
                  type="number"
                  min={1970}
                  max={2035}
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Internship Status
                </label>
                <input
                  type="text"
                  value={internshipStatus}
                  onChange={(e) => setInternshipStatus(e.target.value)}
                  placeholder="e.g. Completed (6 months)"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Clinical Experience
                </label>
                <input
                  type="text"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="e.g. 2.5 years"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Home Registration Number
                </label>
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="e.g. GSCPT / IAP / State Council"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  English Proficiency (Test &amp; Score)
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={englishTest}
                    onChange={(e) => setEnglishTest(e.target.value)}
                    placeholder="IELTS / OET"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={englishScore}
                    onChange={(e) => setEnglishScore(e.target.value)}
                    placeholder="Score (e.g. 7.5)"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save All Profile Changes</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="My Profile & Academic Dossier"
        subtitle="Identity card preview, verification tiers, and physiotherapy academic records"
      >
        <StudentProfileContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
