"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Compass,
  FileCheck2,
  Globe2,
  Layers,
  MonitorCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import {
  REGISTRATION_SERVICE_SPHERES,
  type ServiceSphereMotif,
} from "@/data/registrationUniverse";

const MOTIF_ICONS: Record<ServiceSphereMotif, React.ComponentType<{ className?: string }>> = {
  consultation: Users,
  career_guidance: Compass,
  country_guidance: Globe2,
  credential_docs: FileCheck2,
  intl_mocks: MonitorCheck,
  subject_mocks: Layers,
  learning: BookOpen,
  online_lectures: Video,
};

interface RegistrationUniverseFallbackProps {
  selectedId: ServiceSphereMotif | null;
  onSelectSphere: (id: ServiceSphereMotif) => void;
  onCentralClick: () => void;
  variant?: "desktop" | "mobile";
}

export function RegistrationUniverseFallback({
  selectedId,
  onSelectSphere,
  onCentralClick,
  variant = "desktop",
}: RegistrationUniverseFallbackProps) {
  if (variant === "mobile") {
    return (
      <div className="space-y-5">
        {/* Prominent Central Registration Sphere Card (Mobile) */}
        <div className="relative mx-auto flex flex-col items-center justify-center rounded-3xl border border-[#D4AF70]/45 bg-gradient-to-b from-[#0D2647]/95 via-[#07162C] to-[#061321] p-6 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
          <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#D4AF70]/75 bg-[radial-gradient(circle_at_35%_30%,#28658A_0%,#0B1F38_55%,#061321_100%)] shadow-[0_0_55px_rgba(118,199,223,0.3)]">
            <div className="pointer-events-none absolute -inset-3 rounded-full border border-[#D4AF70]/35" />
            <div className="flex flex-col items-center px-3">
              <Image
                src="/images/physiosphere-logo.webp"
                alt="PhysioSphere Student Registration Sphere"
                width={164}
                height={32}
                style={{ width: "auto" }}
                className="h-8 object-contain opacity-95"
              />
              <span className="mt-1.5 text-[10px] font-bold tracking-[0.2em] text-[#B8C8D9] uppercase">
                Student Registration
              </span>
              <span className="mt-0.5 text-sm font-extrabold tracking-wide text-[#F2D99C]">
                100% FREE
              </span>
              <Link
                href="/register/"
                onClick={onCentralClick}
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#F2D99C] to-[#D4AF70] px-3 py-1 text-[11px] font-bold text-[#061321] shadow"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Start Free</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 8 Interactive Satellite Sphere Tiles (Mobile Touch Grid) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {REGISTRATION_SERVICE_SPHERES.map((spec) => {
            const Icon = MOTIF_ICONS[spec.id];
            const isSelected = selectedId === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectSphere(spec.id)}
                className={`group flex flex-col items-center gap-2 rounded-2xl border p-3.5 text-center transition-all ${
                  isSelected
                    ? "border-[#F2D99C] bg-[#0F2A4D] shadow-[0_0_24px_rgba(212,175,112,0.28)]"
                    : "border-[#28658A]/45 bg-[#091A33]/90 hover:border-[#76C7DF]/65"
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full border transition-transform ${
                    isSelected
                      ? "scale-105 border-[#F2D99C] bg-[radial-gradient(circle_at_30%_30%,#28658A,#061321)] text-[#F2D99C]"
                      : "border-[#D4AF70]/45 bg-[radial-gradient(circle_at_30%_30%,#1A4572,#061321)] text-[#76C7DF]"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[10px] font-semibold tracking-wider text-[#D4AF70]">
                    SPHERE {spec.indexLabel}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold leading-tight text-[#F5F7FA]">
                    {spec.shortTitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto flex min-h-[540px] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#D4AF70]/35 bg-[radial-gradient(circle_at_50%_48%,#113058_0%,#081931_52%,#061321_100%)] p-6 shadow-2xl"
      role="region"
      aria-label="PhysioSphere Registration Universe Interactive Ecosystem"
    >
      {/* Concentric Gold & Sky-Blue Orbital Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[430px] w-[760px] rounded-full border border-[#D4AF70]/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[320px] w-[580px] rounded-full border border-[#76C7DF]/25"
      />

      {/* Central Registration Sphere */}
      <Link
        href="/register/"
        onClick={onCentralClick}
        className="group relative z-20 flex h-56 w-56 flex-col items-center justify-center rounded-full border-2 border-[#D4AF70]/80 bg-[radial-gradient(circle_at_35%_28%,#28658A_0%,#0B1F38_58%,#061321_100%)] p-4 text-center shadow-[0_0_70px_rgba(118,199,223,0.32),inset_0_0_24px_rgba(242,217,156,0.22)] transition-transform duration-300 hover:scale-105"
      >
        <Image
          src="/images/physiosphere-logo.webp"
          alt="PhysioSphere Owl Logo"
          width={184}
          height={36}
          style={{ width: "auto" }}
          className="h-9 object-contain"
        />
        <span className="mt-2 text-[11px] font-bold tracking-[0.2em] text-[#B8C8D9] uppercase">
          Student Registration
        </span>
        <span className="mt-1 font-serif text-lg font-bold text-[#F2D99C]">
          100% FREE
        </span>
        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#F2D99C] to-[#D4AF70] px-3 py-1 text-[11px] font-bold text-[#061321]">
          Register Now →
        </span>
      </Link>

      {/* 8 Positioned Orbital Service Satellites (Stable & Non-Overlapping) */}
      <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 p-4 sm:p-6">
        {REGISTRATION_SERVICE_SPHERES.map((spec, idx) => {
          const Icon = MOTIF_ICONS[spec.id];
          const isSelected = selectedId === spec.id;
          // Place cleanly in the 8 perimeter cells (skipping center cell 4)
          const gridSlot = idx < 4 ? idx : idx + 1;
          const row = Math.floor(gridSlot / 3) + 1;
          const col = (gridSlot % 3) + 1;

          return (
            <div
              key={spec.id}
              style={{ gridRowStart: row, gridColumnStart: col }}
              className="flex items-center justify-center"
            >
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectSphere(spec.id)}
                className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-left transition-all ${
                  isSelected
                    ? "scale-105 border-[#F2D99C] bg-[#102E54]/95 shadow-[0_0_28px_rgba(242,217,156,0.34)]"
                    : "border-[#28658A]/65 bg-[#081A33]/92 hover:border-[#76C7DF]"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D4AF70]/55 bg-[radial-gradient(circle_at_30%_30%,#28658A,#061321)] text-[#F2D99C]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold tracking-wider text-[#D4AF70]">
                    {spec.indexLabel}
                  </span>
                  <span className="block whitespace-nowrap text-xs font-semibold text-[#F5F7FA]">
                    {spec.title}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
