import React, { useId } from "react";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandMark({ size = "md", className = "" }: BrandMarkProps) {
  const uid = useId();
  const gradId = `ps-gold-grad-${uid}`;
  const iconDim = size === "sm" ? 28 : size === "lg" ? 42 : 34;
  const textSize =
    size === "sm"
      ? "text-xl"
      : size === "lg"
      ? "text-3xl"
      : "text-2xl";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="24"
          cy="24"
          r="20"
          stroke={`url(#${gradId})`}
          strokeWidth="1.75"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="9.5"
          ry="20"
          stroke={`url(#${gradId})`}
          strokeWidth="1.25"
          opacity="0.9"
        />
        <ellipse
          cx="24"
          cy="24"
          rx="16"
          ry="20"
          stroke={`url(#${gradId})`}
          strokeWidth="0.9"
          opacity="0.55"
        />
        <path
          d="M4.5 24H43.5"
          stroke={`url(#${gradId})`}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <path
          d="M8 15C13.5 17.8 34.5 17.8 40 15"
          stroke={`url(#${gradId})`}
          strokeWidth="1.1"
          opacity="0.7"
        />
        <path
          d="M8 33C13.5 30.2 34.5 30.2 40 33"
          stroke={`url(#${gradId})`}
          strokeWidth="1.1"
          opacity="0.7"
        />
        <path
          d="M9 30C16 18 31 13 40.5 17"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="40.5" cy="17" r="2.2" fill="#38BDF8" />
        <defs>
          <linearGradient
            id={gradId}
            x1="4"
            y1="4"
            x2="44"
            y2="44"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F6E2A8" />
            <stop offset="0.5" stopColor="#E5C16C" />
            <stop offset="1" stopColor="#C49333" />
          </linearGradient>
        </defs>
      </svg>
      <span
        className={`font-serif font-semibold tracking-tight text-gold-gradient ${textSize}`}
      >
        PhysioSphere
      </span>
    </span>
  );
}
