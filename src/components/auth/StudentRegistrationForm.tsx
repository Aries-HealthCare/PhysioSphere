"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Crop,
  Globe2,
  Loader2,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { trackRegistrationFunnelEvent } from "@/lib/analytics";
import { PhotoCropperModal } from "@/components/auth/PhotoCropperModal";
import { CALLING_CODES } from "@/lib/callingCodes";
import {
  clearLeadRegistrationPrefill,
  peekLeadRegistrationPrefill,
} from "@/lib/leads";
import {
  clearRegistrationUniverseAttribution,
  peekRegistrationUniverseAttribution,
} from "@/lib/registrationAttribution";

const COUNTRY_OPTIONS = [
  { code: "UK", label: "United Kingdom (HCPC)" },
  { code: "US", label: "United States (NPTE)" },
  { code: "CA", label: "Canada (CPTE Written)" },
  { code: "AU", label: "Australia (APC Written)" },
  { code: "IE", label: "Ireland (CORU)" },
  { code: "AE", label: "United Arab Emirates (DHA / DOH / MOHAP)" },
] as const;

const UAE_AUTHORITIES = [
  { code: "DHA", label: "DHA – Dubai" },
  { code: "DOH", label: "DOH – Abu Dhabi" },
  { code: "MOHAP", label: "MOHAP – UAE" },
] as const;

const RESIDENTIAL_COUNTRIES = [
  "India",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Canada",
  "Australia",
  "Ireland",
  "New Zealand",
  "Singapore",
  "Saudi Arabia",
  "Qatar",
  "Oman",
  "Kuwait",
  "Bahrain",
  "Germany",
  "Other",
] as const;

interface RegisterResponse {
  studentId: string;
  email: string;
  destinationDecision: "decided" | "not_decided";
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  verificationRequired: boolean;
  message: string;
}

export function StudentRegistrationForm() {
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("female");
  const [addressLine1, setAddressLine1] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [residentialCountry, setResidentialCountry] = useState("India");
  const [customResidentialCountry, setCustomResidentialCountry] = useState("");
  const [stateProvince, setStateProvince] = useState("");
  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [originalPhotoSource, setOriginalPhotoSource] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);

  const [destinationDecision, setDestinationDecision] = useState<"decided" | "not_decided">(
    "decided"
  );
  const [targetCountryCode, setTargetCountryCode] = useState<string>("UK");
  const [targetAuthorityCode, setTargetAuthorityCode] = useState<string>("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [registrationResult, setRegistrationResult] = useState<RegisterResponse | null>(null);
  const [prefillInfo, setPrefillInfo] = useState<{ leadId: string; enquiryRef?: string } | null>(
    null
  );
  const formStartedTrackedRef = React.useRef(false);

  const handleFormInteractionStart = () => {
    if (formStartedTrackedRef.current) return;
    formStartedTrackedRef.current = true;
    const attr = peekRegistrationUniverseAttribution();
    trackRegistrationFunnelEvent("registration_form_started", {
      originatingPage: attr?.originatingPage || "/register/",
      sphereKey: attr?.careerInterest || undefined,
      label: attr?.component || "direct_register_page",
    });
  };

  const phoneCodeOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: { code: string; label: string }[] = [];
    for (const c of CALLING_CODES) {
      if (!seen.has(c.code)) {
        seen.add(c.code);
        list.push({ code: c.code, label: `${c.code} (${c.iso})` });
      }
    }
    if (phoneCountryCode && !seen.has(phoneCountryCode)) {
      list.unshift({ code: phoneCountryCode, label: phoneCountryCode });
    }
    return list;
  }, [phoneCountryCode]);

  useEffect(() => {
    const prefill = peekLeadRegistrationPrefill();
    if (!prefill) return;
    if (prefill.fullName) setFullName(prefill.fullName);
    if (prefill.callingCode) setPhoneCountryCode(prefill.callingCode);
    if (prefill.localPhone) setPhoneNumber(prefill.localPhone);
    if (prefill.email) setEmail(prefill.email);
    setDestinationDecision(prefill.destinationDecision);
    if (prefill.destinationDecision === "decided" && prefill.targetCountryCode) {
      setTargetCountryCode(prefill.targetCountryCode);
      setTargetAuthorityCode(prefill.targetAuthorityCode || "");
    } else {
      setTargetCountryCode("");
      setTargetAuthorityCode("");
    }
    setPrefillInfo({ leadId: prefill.leadId, enquiryRef: prefill.enquiryRef });
  }, []);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid JPEG, PNG, or WebP photograph.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setOriginalPhotoSource(reader.result);
        setCropSource(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDecisionChange = (decision: "decided" | "not_decided") => {
    setDestinationDecision(decision);
    if (decision === "not_decided") {
      setTargetCountryCode("");
      setTargetAuthorityCode("");
    } else if (!targetCountryCode) {
      setTargetCountryCode("UK");
    }
  };

  const handleCountryChange = (code: string) => {
    setTargetCountryCode(code);
    if (code !== "AE") {
      setTargetAuthorityCode("");
    }
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const resolvedCountry =
        residentialCountry === "Other"
          ? customResidentialCountry.trim()
          : residentialCountry;
      const clientAddressErrors: Record<string, string[]> = {};
      if (addressLine1.trim().length < 2) {
        clientAddressErrors.addressLine1 = ["Address (flat / house / building) is required."];
      }
      if (streetAddress.trim().length < 2) {
        clientAddressErrors.streetAddress = ["Street address is required."];
      }
      if (!resolvedCountry || resolvedCountry.length < 2) {
        clientAddressErrors.residentialCountry = ["Please specify your country."];
      }
      if (stateProvince.trim().length < 2) {
        clientAddressErrors.state = ["State / Province is required."];
      }
      if (city.trim().length < 2) {
        clientAddressErrors.city = ["City is required."];
      }
      const trimmedPin = pinCode.trim();
      if (!/^[A-Za-z0-9\s-]{3,12}$/.test(trimmedPin)) {
        clientAddressErrors.pinCode = ["Enter a valid PIN / Postal code."];
      } else if (
        resolvedCountry.toLowerCase() === "india" &&
        !/^\d{6}$/.test(trimmedPin)
      ) {
        clientAddressErrors.pinCode = ["Enter a valid 6-digit Indian PIN code."];
      }

      if (Object.keys(clientAddressErrors).length > 0) {
        setFieldErrors(clientAddressErrors);
        setErrorMessage("Please complete all required residential address fields accurately.");
        setSubmitting(false);
        return;
      }

      const composedResidentialAddress = [
        addressLine1.trim(),
        streetAddress.trim(),
        city.trim(),
        stateProvince.trim(),
        trimmedPin,
      ].join(", ");

      const regAttr = peekRegistrationUniverseAttribution();
      const payload = {
        fullName: fullName.trim(),
        age: Number(age),
        gender,
        residentialAddress: composedResidentialAddress,
        addressLine1: addressLine1.trim(),
        streetAddress: streetAddress.trim(),
        city: city.trim(),
        state: stateProvince.trim(),
        pinCode: trimmedPin,
        residentialCountry: resolvedCountry,
        phoneCountryCode,
        phoneNumber: phoneNumber.trim(),
        email: email.trim().toLowerCase(),
        ...(avatarDataUrl ? { avatarDataUrl } : {}),
        destinationDecision,
        targetCountryCode: destinationDecision === "decided" ? targetCountryCode || null : null,
        targetAuthorityCode:
          destinationDecision === "decided" && targetCountryCode === "AE"
            ? targetAuthorityCode || null
            : null,
        password,
        confirmPassword,
        termsAccepted,
        privacyAccepted,
        marketingConsent,
        ...(regAttr ? { registrationAttribution: regAttr } : {}),
      };

      const res = await apiClient.post<RegisterResponse>("/auth/register", payload, {
        skipAuth: true,
      });
      trackRegistrationFunnelEvent("registration_completed", {
        originatingPage: regAttr?.originatingPage || "/register/",
        sphereKey: regAttr?.careerInterest || undefined,
        countryContext: destinationDecision === "decided" ? targetCountryCode : "UNDECIDED",
        label: regAttr?.component || "student_registration",
      });
      clearLeadRegistrationPrefill();
      clearRegistrationUniverseAttribution();
      setRegistrationResult(res);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        if (err.details) setFieldErrors(err.details);
      } else {
        setErrorMessage("Unable to complete registration right now. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (registrationResult) {
    return (
      <div className="glass-sapphire-card mx-auto max-w-2xl rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300">
          <MailCheck className="h-8 w-8" />
        </div>
        <h2 className="mt-5 font-serif text-2xl font-semibold text-[#FAFAFC] sm:text-3xl">
          Verify Your Email to Activate Your Student ID
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {registrationResult.message}
        </p>

        <div className="mt-6 rounded-2xl border border-[#D4AF37]/45 bg-[#071426]/80 p-5">
          <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
            Reserved PhysioSphere Student ID
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#38BDF8]">
            {registrationResult.studentId}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Sent verification email to <strong className="text-white">{registrationResult.email}</strong>
          </p>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Note: Email verification activates your PhysioSphere educational membership account and does not constitute academic or professional qualification verification.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/verify-email/" className="btn-cerulean rounded-xl px-5 py-2.5 text-sm font-semibold">
            Enter Verification Token
          </Link>
          <Link
            href="/login/"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {cropSource && (
        <PhotoCropperModal
          imageSrc={cropSource}
          onCancel={() => setCropSource(null)}
          onConfirm={(cropped) => {
            setAvatarDataUrl(cropped);
            setCropSource(null);
          }}
        />
      )}

      <form
        onSubmit={handleSubmit}
        onFocus={handleFormInteractionStart}
        className="glass-obsidian mx-auto max-w-4xl rounded-3xl p-6 shadow-2xl sm:p-10"
        noValidate
      >
        {prefillInfo && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2B765]/45 bg-[#0A1E3D]/85 p-4 text-xs text-slate-200">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#FFE5A0]" aria-hidden="true" />
              <p className="leading-relaxed">
                We prefilled your contact details and career preference from your recent enquiry (Ref:{" "}
                <strong className="font-mono text-[#FFE5A0]">
                  {prefillInfo.enquiryRef || prefillInfo.leadId}
                </strong>
                ). Complete your remaining profile details and set a password to activate your free Student Portal account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPrefillInfo(null)}
              className="text-slate-400 underline-offset-4 hover:text-white hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-400/50 bg-rose-950/50 p-4 text-sm text-rose-100"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
            <div>
              <p className="font-semibold">{errorMessage}</p>
              {Object.keys(fieldErrors).length > 0 && (
                <ul className="mt-1 list-disc pl-4 text-xs text-rose-200">
                  {Object.entries(fieldErrors).map(([field, msgs]) => (
                    <li key={field}>
                      <span className="font-medium">{field}:</span> {msgs.join(", ")}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Profile Photograph */}
        <div className="mb-8 flex flex-col items-start gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-center">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#D4AF37]/60 bg-[#102B50]/60">
            {avatarDataUrl ? (
              <Image
                src={avatarDataUrl}
                alt="Student profile preview"
                fill
                unoptimized
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <Camera className="h-8 w-8 text-[#D4AF37]/80" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#FAFAFC]">
              Profile Photograph (Optional for Registration, Used on 3D Student ID)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Upload a clear headshot (JPEG, PNG, or WebP). Drag to reposition and zoom to adjust before saving.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="btn-cerulean cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold">
                <span>Upload &amp; Crop Photo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoFileChange}
                  className="sr-only"
                />
              </label>
              {avatarDataUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => setCropSource(originalPhotoSource || avatarDataUrl)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-3 py-2 text-xs font-semibold text-[#FFE5A0] hover:bg-[#D4AF37]/20"
                  >
                    <Crop className="h-3.5 w-3.5" />
                    <span>Adjust Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarDataUrl(null);
                      setOriginalPhotoSource(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="reg-full-name" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Full Name *
            </label>
            <input
              id="reg-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Dr. Ananya Kulkarni"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-age" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Age *
            </label>
            <input
              id="reg-age"
              type="number"
              min={17}
              max={100}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="24"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-gender" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Gender *
            </label>
            <select
              id="reg-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="non_binary">Non-binary</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          {/* Structured Full Residential Address */}
          <div className="sm:col-span-2 rounded-2xl border border-white/12 bg-[#061120]/75 p-4 sm:p-5">
            <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
              Full Residential Address *
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Used for verified student records and regional fee currency accuracy (never shares with public marketing).
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="reg-address-line1" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
                  Address *
                </label>
                <input
                  id="reg-address-line1"
                  type="text"
                  autoComplete="address-line1"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Flat / House No., Building / Apartment Name"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="reg-street-address" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
                  Street Address *
                </label>
                <input
                  id="reg-street-address"
                  type="text"
                  autoComplete="address-line2"
                  required
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="Street Name, Road, Area / Locality"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-res-country" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
                  Country *
                </label>
                <select
                  id="reg-res-country"
                  autoComplete="country-name"
                  value={residentialCountry}
                  onChange={(e) => setResidentialCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                >
                  {RESIDENTIAL_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {residentialCountry === "Other" && (
                  <input
                    id="reg-res-country-other"
                    type="text"
                    required
                    value={customResidentialCountry}
                    onChange={(e) => setCustomResidentialCountry(e.target.value)}
                    placeholder="Enter your country name"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                )}
              </div>

              <div>
                <label htmlFor="reg-state" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
                  State / Province *
                </label>
                <input
                  id="reg-state"
                  type="text"
                  autoComplete="address-level1"
                  required
                  value={stateProvince}
                  onChange={(e) => setStateProvince(e.target.value)}
                  placeholder="e.g., Maharashtra, Gujarat, Ontario"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-city" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
                  City *
                </label>
                <input
                  id="reg-city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Pune, Mumbai, Toronto"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-pin-code" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
                  PIN / Postal Code *
                </label>
                <input
                  id="reg-pin-code"
                  type="text"
                  autoComplete="postal-code"
                  inputMode={residentialCountry === "India" ? "numeric" : "text"}
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder={
                    residentialCountry === "India"
                      ? "e.g., 411001"
                      : "e.g., M5V 2T6 / SW1A 1AA"
                  }
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="reg-mobile" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Mobile Number *
            </label>
            <div className="mt-1.5 flex gap-2">
              <select
                aria-label="Country calling code"
                value={phoneCountryCode}
                onChange={(e) => setPhoneCountryCode(e.target.value)}
                className="w-28 shrink-0 rounded-xl border border-white/15 bg-[#071426] px-2 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
              >
                {phoneCodeOptions.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <input
                id="reg-mobile"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="9876543210"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="reg-email" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        {/* Target Destination Decision */}
        <div className="mt-8 rounded-2xl border border-[#D4AF37]/35 bg-[#102B50]/35 p-5">
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="text-sm font-semibold text-[#FAFAFC]">
              International Destination Decision *
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Keep your current residential country separate from your intended licensing destination.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/15 bg-[#071426]/80 p-3.5 hover:border-[#D4AF37]/60">
              <input
                type="radio"
                name="destinationDecision"
                value="decided"
                checked={destinationDecision === "decided"}
                onChange={() => handleDecisionChange("decided")}
                className="h-4 w-4 accent-[#D4AF37]"
              />
              <div>
                <span className="block text-sm font-semibold text-white">Decided</span>
                <span className="block text-xs text-slate-400">
                  I know my target licensing country
                </span>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/15 bg-[#071426]/80 p-3.5 hover:border-[#38BDF8]/60">
              <input
                type="radio"
                name="destinationDecision"
                value="not_decided"
                checked={destinationDecision === "not_decided"}
                onChange={() => handleDecisionChange("not_decided")}
                className="h-4 w-4 accent-[#38BDF8]"
              />
              <div>
                <span className="block text-sm font-semibold text-white">Not Decided</span>
                <span className="block text-xs text-slate-400">
                  Help me compare countries first
                </span>
              </div>
            </label>
          </div>

          {destinationDecision === "decided" && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-target-country"
                  className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase"
                >
                  Target Destination Country *
                </label>
                <select
                  id="reg-target-country"
                  value={targetCountryCode}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                >
                  {COUNTRY_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {targetCountryCode === "AE" && (
                <div>
                  <label
                    htmlFor="reg-target-authority"
                    className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase"
                  >
                    UAE Licensing Authority *
                  </label>
                  <select
                    id="reg-target-authority"
                    value={targetAuthorityCode}
                    onChange={(e) => setTargetAuthorityCode(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                  >
                    <option value="">Select UAE authority…</option>
                    {UAE_AUTHORITIES.map((authOpt) => (
                      <option key={authOpt.code} value={authOpt.code}>
                        {authOpt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Password */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Password *
            </label>
            <input
              id="reg-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 10 chars, upper, lower, number, symbol"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="reg-confirm-password" className="block text-xs font-semibold tracking-wide text-[#E5E7EB] uppercase">
              Confirm Password *
            </label>
            <input
              id="reg-confirm-password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        {/* Consents */}
        <div className="mt-6 space-y-3 text-xs text-slate-300">
          <label className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#D4AF37]"
            />
            <span>
              I accept the{" "}
              <Link href="/terms-and-conditions/" className="text-[#38BDF8] hover:underline">
                Terms and Conditions
              </Link>{" "}
              *
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#D4AF37]"
            />
            <span>
              I accept the{" "}
              <Link href="/privacy-policy/" className="text-[#38BDF8] hover:underline">
                Privacy Policy
              </Link>{" "}
              *
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#38BDF8]"
            />
            <span>
              Send me optional licensing updates and coaching schedule announcements (you can unsubscribe anytime).
            </span>
          </label>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="inline-flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
            <span>Generates a unique verified PhysioSphere Student ID (PS-YYYY-XXXXXX)</span>
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Student Account…</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Register</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link href="/login/" className="font-semibold text-[#FFE5A0] hover:underline">
            Sign in to your account
          </Link>
        </p>
      </form>
    </>
  );
}
