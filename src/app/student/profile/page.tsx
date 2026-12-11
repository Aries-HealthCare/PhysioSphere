"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, QrCode, Save } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth, type StudentProfile } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";

function StudentProfileContent() {
  const { studentProfile, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(studentProfile);
  const [fullName, setFullName] = useState(studentProfile?.fullName || "");
  const [age, setAge] = useState(String(studentProfile?.age || ""));
  const [residentialAddress, setResidentialAddress] = useState(
    studentProfile?.residentialAddress || ""
  );
  const [residentialCountry, setResidentialCountry] = useState(
    studentProfile?.residentialCountry || ""
  );
  const [phoneNumber, setPhoneNumber] = useState(studentProfile?.phoneNumber || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await apiClient.get<{ profile: StudentProfile }>(
          "/students/me/profile"
        );
        setProfile(res.profile);
        setFullName(res.profile.fullName);
        setAge(String(res.profile.age));
        setResidentialAddress(res.profile.residentialAddress);
        setResidentialCountry(res.profile.residentialCountry);
        setPhoneNumber(res.profile.phoneNumber);
      } catch {
        // Fallback to auth context profile
      }
    };
    void loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.patch<{ profile: StudentProfile }>(
        "/students/me/profile",
        {
          fullName: fullName.trim(),
          age: Number(age),
          residentialAddress: residentialAddress.trim(),
          residentialCountry: residentialCountry.trim(),
          phoneNumber: phoneNumber.trim(),
        }
      );
      setProfile(res.profile);
      await refreshProfile();
      setFeedback("Profile updated in MongoDB Atlas.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex items-center justify-between">
        <Link
          href="/student/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Student Dashboard</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Educational Membership Card Preview */}
        <div className="lg:col-span-5">
          <div className="glass-sapphire-card rounded-3xl p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
                Educational Membership ID
              </span>
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                Active
              </span>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#D4AF37]/60 bg-[#071426]">
                {profile?.avatarDataUrl ? (
                  <img
                    src={profile.avatarDataUrl}
                    alt={profile.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-serif text-2xl font-bold text-[#D4AF37]">
                    {(profile?.fullName || "PS").slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <h1 className="font-serif text-lg font-semibold text-white">
                  {profile?.fullName}
                </h1>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#38BDF8]">
                  {profile?.studentId}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Target:{" "}
                  {profile?.destinationDecision === "decided"
                    ? `${profile.targetCountryCode} (${profile.targetAuthorityCode || "Pathway"})`
                    : "Exploring Destinations"}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-[#071426]/80 p-3.5 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <QrCode className="h-5 w-5 text-[#D4AF37]" />
                <div>
                  <p className="font-semibold text-white">Opaque Verification Code</p>
                  <p className="font-mono text-[11px] text-[#38BDF8]">
                    {profile?.qrVerificationCode}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
              Educational membership identification only. Not a government identity document or professional physiotherapy licence.
            </p>
          </div>
        </div>

        {/* Profile Edit Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSave} className="glass-obsidian rounded-3xl p-6 sm:p-8">
            <h2 className="font-serif text-xl font-semibold text-white">
              Personal Profile Details
            </h2>

            {feedback && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
            {error && (
              <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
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
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-300 uppercase">
                  Mobile Number ({profile?.phoneCountryCode})
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-address" className="block text-xs font-semibold text-slate-300 uppercase">
                  Residential Address
                </label>
                <input
                  id="prof-address"
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-country" className="block text-xs font-semibold text-slate-300 uppercase">
                  Residential Country
                </label>
                <input
                  id="prof-country"
                  type="text"
                  required
                  value={residentialCountry}
                  onChange={(e) => setResidentialCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-gold mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Save Profile</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <PageShell
      currentPath="/student/profile/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "My Profile", path: "/student/profile/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-12 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="student">
          <StudentProfileContent />
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
