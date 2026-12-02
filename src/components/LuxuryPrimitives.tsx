"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { BookOpen, Plane } from "lucide-react";

/**
 * Gold laurel-flanked editorial serif heading used across dark luxury showcases.
 */
export function LaurelHeading({
  prefix,
  highlight,
  suffix = "",
  eyebrow,
  subtitle,
  showBookCrest = false,
}: {
  prefix: string;
  highlight: string;
  suffix?: string;
  eyebrow?: string;
  subtitle?: string;
  showBookCrest?: boolean;
}) {
  return (
    <div className="mx-auto max-w-4xl text-center">
      {showBookCrest && (
        <div className="mb-2 flex justify-center">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2B765]/40 bg-[#E2B765]/10 text-[#FFE5A0]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      )}
      {eyebrow && (
        <div className="mb-2.5 flex items-center justify-center gap-3 text-[11px] font-bold tracking-[0.22em] text-[#FFE5A0] uppercase">
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-r from-transparent to-[#E2B765]"
          />
          <span>{eyebrow}</span>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-l from-transparent to-[#E2B765]"
          />
        </div>
      )}

      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <LaurelSvg side="left" />
        <h2 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
          {prefix}{" "}
          <span className="text-gold-gradient">{highlight}</span>
          {suffix ? ` ${suffix}` : ""}
        </h2>
        <LaurelSvg side="right" />
      </div>

      {subtitle && (
        <p className="mt-3 text-sm text-slate-300 sm:text-base">{subtitle}</p>
      )}
    </div>
  );
}

function LaurelSvg({ side }: { side: "left" | "right" }) {
  return (
    <svg
      width="28"
      height="46"
      viewBox="0 0 28 46"
      fill="none"
      aria-hidden="true"
      className={`hidden shrink-0 sm:block ${side === "right" ? "scale-x-[-1]" : ""}`}
    >
      <path
        d="M22 42 C10 34, 8 18, 19 4"
        stroke="#E2B765"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {[
        [15, 36, -32],
        [11, 29, -22],
        [9, 21, -10],
        [11, 13, 8],
        [15, 7, 25],
      ].map(([cx, cy, rot], idx) => (
        <ellipse
          key={idx}
          cx={cx}
          cy={cy}
          rx="4.6"
          ry="2.2"
          transform={`rotate(${rot} ${cx} ${cy})`}
          fill="#E2B765"
          fillOpacity="0.88"
        />
      ))}
    </svg>
  );
}

/**
 * Sweeping champagne-gold wave connecting a dark sapphire section into a porcelain band.
 */
export function GoldWaveDivider({
  fill = "#FFFFFF",
  flip = false,
}: {
  fill?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 1440 84"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`relative -mb-px block h-11 w-full sm:h-15 ${flip ? "scale-x-[-1]" : ""}`}
    >
      <path
        d="M0 44 C320 96, 860 -8, 1440 42 L1440 84 L0 84 Z"
        fill={fill}
      />
      <path
        d="M0 44 C320 96, 860 -8, 1440 42"
        stroke="#E2B765"
        strokeWidth="3"
      />
    </svg>
  );
}

/**
 * Smooth numeric count-up that respects prefers-reduced-motion.
 * Supports static rendering for non-counting labels (e.g. founding years).
 */
export function AnimatedStatValue({
  target,
  prefix = "",
  suffix = "",
  fallbackText,
  animate = true,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  fallbackText: string;
  animate?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(fallbackText);
  const startedRef = useRef(false);

  useEffect(() => {
    if (
      !animate ||
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(fallbackText);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const duration = 420;
          const startValue = Math.max(1, Math.round(target * 0.72));
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const val = Math.round(
              startValue + (target - startValue) * eased
            );
            setDisplay(`${prefix}${val.toLocaleString("en-US")}${suffix}`);
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              setDisplay(fallbackText);
            }
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, prefix, suffix, fallbackText, animate]);

  return <span ref={ref}>{display}</span>;
}

/**
 * Pure CSS + SVG 3D Academic Globe & Embossed Hardcover Books Stack
 * used as sculptural decorative props in FAQ, Contact, and Why-Choose sections
 * without creating extra WebGL contexts.
 */
export function SculpturalGlobeAndBooks({
  bookLabels = [
    "Licensing",
    "Exam Preparation",
    "Clinical Readiness",
    "International Practice",
  ],
  showAircraft = false,
  className = "",
}: {
  bookLabels?: string[];
  showAircraft?: boolean;
  className?: string;
}) {
  const uid = useId();
  const sphereGrad = `mini-sphere-${uid}`;
  const ringGrad = `mini-ring-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto flex w-full max-w-[300px] flex-col items-center select-none ${className}`}
    >
      {/* Optional soaring aircraft trail */}
      {showAircraft && (
        <div className="mb-1 flex items-center gap-2 self-end pr-6 text-[#FFE5A0]">
          <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#38BDF8] to-[#FFE5A0]" />
          <Plane className="h-5 w-5 -rotate-12 drop-shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
        </div>
      )}

      {/* Luminous Ornamental Sapphire & Gold Globe */}
      <div className="relative z-10 -mb-3 flex flex-col items-center">
        <svg
          width="176"
          height="190"
          viewBox="0 0 180 194"
          fill="none"
          className="drop-shadow-[0_0_28px_rgba(56,189,248,0.38)]"
        >
          <defs>
            <radialGradient id={sphereGrad} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#1D6CA8" />
              <stop offset="52%" stopColor="#092142" />
              <stop offset="100%" stopColor="#040C1B" />
            </radialGradient>
            <linearGradient id={ringGrad} x1="0" y1="0" x2="180" y2="180">
              <stop offset="0%" stopColor="#FFF1C2" />
              <stop offset="50%" stopColor="#E2B765" />
              <stop offset="100%" stopColor="#A6741E" />
            </linearGradient>
          </defs>
          {/* Brass meridian cradle arc */}
          <path
            d="M32 32 A76 76 0 0 0 132 152"
            stroke={`url(#${ringGrad})`}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle
            cx="92"
            cy="88"
            r="64"
            fill={`url(#${sphereGrad})`}
            stroke="#38BDF8"
            strokeWidth="1.8"
            strokeOpacity="0.8"
          />
          <ellipse cx="92" cy="88" rx="26" ry="64" stroke="#38BDF8" strokeOpacity="0.22" />
          <ellipse cx="92" cy="88" rx="50" ry="64" stroke="#38BDF8" strokeOpacity="0.18" />
          <ellipse cx="92" cy="88" rx="64" ry="24" stroke="#38BDF8" strokeOpacity="0.22" />
          {/* Golden glowing landmass highlights & arcs */}
          <path
            d="M66 56 C82 46, 114 48, 128 66 C134 80, 124 98, 112 96 C100 94, 96 112, 86 122 C74 116, 68 94, 64 80 Z"
            fill="#FFE5A0"
            fillOpacity="0.32"
            stroke="#E2B765"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <path
            d="M108 86 Q 82 52 56 76"
            stroke="#FFE5A0"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M108 86 Q 118 58 134 74"
            stroke="#38BDF8"
            strokeWidth="1.4"
            fill="none"
          />
          <circle cx="108" cy="86" r="3.5" fill="#FFF3C4" />
          <circle cx="56" cy="76" r="2.8" fill="#38BDF8" />
          <circle cx="134" cy="74" r="2.8" fill="#FFE5A0" />
          {/* Gold metallic pedestal base */}
          <rect x="85" y="152" width="14" height="16" rx="2" fill={`url(#${ringGrad})`} />
          <ellipse cx="92" cy="172" rx="40" ry="8" fill={`url(#${ringGrad})`} />
          <ellipse cx="92" cy="176" rx="46" ry="9" fill="#9E6E1B" opacity="0.65" />
        </svg>
      </div>

      {/* Stacked Leather-Navy & Gold-Embossed Academic Volumes */}
      <div className="relative z-10 w-full space-y-1.5">
        {bookLabels.map((label, idx) => {
          const widthClass =
            idx === 0
              ? "w-[86%]"
              : idx === 1
              ? "w-[92%]"
              : idx === 2
              ? "w-[96%]"
              : "w-full";
          return (
            <div
              key={label}
              className={`${widthClass} mx-auto flex items-center justify-between rounded-md border border-[#E2B765]/45 bg-gradient-to-r from-[#08172E] via-[#0F274A] to-[#07152B] px-4 py-2.5 shadow-[0_10px_22px_-8px_rgba(0,0,0,0.85)]`}
            >
              <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#FFE5A0] to-[#B68224]" />
              <span className="font-serif text-xs font-semibold tracking-wide text-[#FFE5A0]">
                {label}
              </span>
              <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#FFE5A0] to-[#B68224]" />
            </div>
          );
        })}
      </div>

      {/* Reflective Marble Floor Shadow */}
      <div className="mt-2 h-4 w-[92%] rounded-full bg-[#38BDF8]/18 blur-xl" />
    </div>
  );
}

/**
 * GSAP ScrollTrigger staggered entrance hook.
 * Gracefully degrades to instant visibility under reduced motion or non-browser tests.
 */
export function useGsapStagger(
  containerRef: React.RefObject<HTMLElement | null>,
  itemSelector: string
) {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let ctx: { revert: () => void } | undefined;
    let active = true;

    (async () => {
      try {
        const gsapMod = await import("gsap");
        const stMod = await import("gsap/ScrollTrigger");
        if (!active || !containerRef.current) return;
        const gsap = gsapMod.default;
        gsap.registerPlugin(stMod.ScrollTrigger);

        ctx = gsap.context(() => {
          const el = containerRef.current;
          if (!el) return;
          const targets = el.querySelectorAll(itemSelector);
          if (!targets || targets.length === 0) return;

          // If the section is already visible in or above the viewport on mount
          // (e.g. direct hash navigation or tall viewport), keep elements visible.
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96) return;

          gsap.from(targets, {
            y: 18,
            opacity: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: "power3.out",
            immediateRender: false,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          });
        }, containerRef);
      } catch {
        // Fallback: elements stay visible naturally
      }
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [containerRef, itemSelector]);
}
