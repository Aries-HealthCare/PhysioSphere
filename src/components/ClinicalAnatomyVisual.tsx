"use client";

import React, { useId } from "react";

interface ClinicalAnatomyVisualProps {
  domain: string;
}

export function ClinicalAnatomyVisual({ domain }: ClinicalAnatomyVisualProps) {
  const uid = useId();
  const glowId = `anat-glow-${uid}`;
  const lower = domain.toLowerCase();

  // Clinical Safety / Spine uses our photorealistic 3D glowing spine visual
  if (lower.includes("safety") || lower.includes("spine") || lower === "overview") {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-[#38BDF8]/35 bg-[#040C1A] shadow-[0_14px_34px_rgba(0,0,0,0.7)]">
        <img
          src="/images/mock-test-spine.jpg"
          alt="3D anatomical human back and luminous gold spinal column visualization"
          className="aspect-[4/3] w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
        />
        <div className="absolute bottom-2.5 left-2.5 rounded-full border border-[#E2B765]/50 bg-[#050D1A]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FFE5A0] uppercase backdrop-blur-md">
          {lower === "overview" ? "3D Clinical Anatomy" : "Spinal Red Flags"}
        </div>
      </div>
    );
  }

  // Musculoskeletal uses our photorealistic glowing 3D knee joint visual
  if (lower.includes("musculoskeletal")) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-[#38BDF8]/35 bg-[#040C1A] shadow-[0_14px_34px_rgba(0,0,0,0.7)]">
        <img
          src="/images/mock-test-knee.jpg"
          alt="3D anatomical translucent blue knee joint with illuminated articular structures"
          className="aspect-[4/3] w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
        />
        <div className="absolute bottom-2.5 left-2.5 rounded-full border border-[#E2B765]/50 bg-[#050D1A]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FFE5A0] uppercase backdrop-blur-md">
          Musculoskeletal
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#38BDF8]/35 bg-gradient-to-b from-[#071A34] via-[#051024] to-[#030A17] p-4 shadow-[0_14px_34px_rgba(0,0,0,0.7)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(56,189,248,0.22),transparent_65%)]"
      />

      {lower.includes("musculoskeletal") && (
        <svg viewBox="0 0 180 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE5A0" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Translucent Femur */}
          <path
            d="M78 10 C78 38, 72 52, 68 58 C64 64, 72 68, 90 66 C108 68, 114 62, 110 56 C105 48, 100 36, 100 10"
            fill="#38BDF8"
            fillOpacity="0.18"
            stroke="#7DD3FC"
            strokeWidth="1.8"
          />
          {/* Translucent Tibia */}
          <path
            d="M70 80 C72 74, 108 74, 110 80 C112 88, 104 96, 102 132 L78 132 C76 96, 68 88, 70 80 Z"
            fill="#38BDF8"
            fillOpacity="0.18"
            stroke="#7DD3FC"
            strokeWidth="1.8"
          />
          {/* Highlighted ACL Ligament Focus */}
          <circle cx="90" cy="70" r="22" fill={`url(#${glowId})`} />
          <path
            d="M80 62 L99 78"
            stroke="#FFE5A0"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M99 62 L81 78"
            stroke="#38BDF8"
            strokeWidth="1.8"
            strokeDasharray="3 3"
          />
          <circle cx="90" cy="70" r="4" fill="#FFF7D6" />
        </svg>
      )}

      {lower.includes("neuro") && (
        <svg viewBox="0 0 180 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE5A0" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Stylized Brain & Brainstem */}
          <path
            d="M52 72 C42 46, 64 20, 94 22 C122 24, 138 44, 132 68 C128 84, 114 92, 102 90 L98 124 L84 124 L82 88 C68 92, 56 84, 52 72 Z"
            fill="#38BDF8"
            fillOpacity="0.16"
            stroke="#7DD3FC"
            strokeWidth="1.8"
          />
          {/* Cranial Nerve VII Branches */}
          <circle cx="96" cy="76" r="18" fill={`url(#${glowId})`} />
          <path
            d="M94 76 C108 66, 126 54, 146 48 M94 76 C112 74, 130 74, 148 72 M94 76 C110 86, 128 96, 144 104"
            stroke="#FFE5A0"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="94" cy="76" r="4" fill="#FFF4CC" />
        </svg>
      )}

      {lower.includes("cardio") && (
        <svg viewBox="0 0 180 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Trachea & Bronchial Tree */}
          <path d="M90 16 V52" stroke="#FFE5A0" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M90 48 L64 72 M90 48 L116 72 M64 72 L52 94 M64 72 L72 98 M116 72 L128 94 M116 72 L108 98"
            stroke="#FFE5A0"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Left & Right Lung Fields */}
          <path
            d="M82 40 C58 44, 42 70, 44 106 C46 118, 66 120, 80 112 Z"
            fill="#38BDF8"
            fillOpacity="0.18"
            stroke="#7DD3FC"
            strokeWidth="1.6"
          />
          <path
            d="M98 40 C122 44, 138 70, 136 106 C134 118, 114 120, 100 112 Z"
            fill="#38BDF8"
            fillOpacity="0.18"
            stroke="#7DD3FC"
            strokeWidth="1.6"
          />
          <circle cx="90" cy="76" r="34" fill={`url(#${glowId})`} />
        </svg>
      )}

      {lower.includes("biomech") && (
        <svg viewBox="0 0 180 140" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE5A0" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Pelvis & Bilateral Femoral Heads */}
          <path
            d="M44 46 C48 26, 72 28, 90 42 C108 28, 132 26, 136 46 C140 66, 124 84, 108 82 L90 72 L72 82 C56 84, 40 66, 44 46 Z"
            fill="#38BDF8"
            fillOpacity="0.18"
            stroke="#7DD3FC"
            strokeWidth="1.8"
          />
          <path d="M62 82 L56 128 M118 82 L124 128" stroke="#7DD3FC" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.55" />
          {/* Right Hip Abductor Stabilization Highlight */}
          <circle cx="62" cy="70" r="20" fill={`url(#${glowId})`} />
          <path
            d="M52 44 L62 76"
            stroke="#FFE5A0"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M40 58 H140"
            stroke="#E2B765"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </svg>
      )}

      <div className="absolute bottom-2.5 left-2.5 rounded-full border border-[#E2B765]/50 bg-[#050D1A]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FFE5A0] uppercase backdrop-blur-md">
        {domain}
      </div>
    </div>
  );
}
