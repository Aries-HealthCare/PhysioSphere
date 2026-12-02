import React, { useId } from "react";
import type { FlagCode } from "@/data/pathways";

interface CountryFlagProps {
  code: FlagCode;
  size?: number;
  className?: string;
}

export function CountryFlag({
  code,
  size = 24,
  className = "",
}: CountryFlagProps) {
  const uid = useId();
  const clipId = `flag-clip-${code}-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 rounded-full ring-1 ring-white/25 ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {code === "ae" && (
          <>
            <rect x="6" y="0" width="18" height="8" fill="#00732F" />
            <rect x="6" y="8" width="18" height="8" fill="#FFFFFF" />
            <rect x="6" y="16" width="18" height="8" fill="#111111" />
            <rect x="0" y="0" width="7" height="24" fill="#CE1126" />
          </>
        )}
        {code === "us" && (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            <rect y="0" width="24" height="2.4" fill="#B22234" />
            <rect y="4.8" width="24" height="2.4" fill="#B22234" />
            <rect y="9.6" width="24" height="2.4" fill="#B22234" />
            <rect y="14.4" width="24" height="2.4" fill="#B22234" />
            <rect y="19.2" width="24" height="2.4" fill="#B22234" />
            <rect width="11.5" height="12" fill="#3C3B6E" />
            <circle cx="3.2" cy="3.2" r="0.9" fill="#FFFFFF" />
            <circle cx="6.2" cy="3.2" r="0.9" fill="#FFFFFF" />
            <circle cx="9.2" cy="3.2" r="0.9" fill="#FFFFFF" />
            <circle cx="4.7" cy="6" r="0.9" fill="#FFFFFF" />
            <circle cx="7.7" cy="6" r="0.9" fill="#FFFFFF" />
            <circle cx="3.2" cy="8.8" r="0.9" fill="#FFFFFF" />
            <circle cx="6.2" cy="8.8" r="0.9" fill="#FFFFFF" />
            <circle cx="9.2" cy="8.8" r="0.9" fill="#FFFFFF" />
          </>
        )}
        {code === "ca" && (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            <rect x="0" width="6.2" height="24" fill="#D80621" />
            <rect x="17.8" width="6.2" height="24" fill="#D80621" />
            <path
              d="M12 6.5L13.1 9.4L15.4 8.7L14.4 11.4L16.3 12.2L14.2 13.7L14.6 15.2L12.5 14.8V17.6H11.5V14.8L9.4 15.2L9.8 13.7L7.7 12.2L9.6 11.4L8.6 8.7L10.9 9.4L12 6.5Z"
              fill="#D80621"
            />
          </>
        )}
        {code === "au" && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <rect x="0" y="0" width="12" height="10" fill="#012169" />
            <path d="M0 0L12 10M12 0L0 10" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M0 0L12 10M12 0L0 10" stroke="#C8102E" strokeWidth="1" />
            <path d="M6 0V10M0 5H12" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M6 0V10M0 5H12" stroke="#C8102E" strokeWidth="1.6" />
            <circle cx="6" cy="16.5" r="2" fill="#FFFFFF" />
            <circle cx="17.5" cy="7.5" r="1.2" fill="#FFFFFF" />
            <circle cx="19.5" cy="12" r="1.2" fill="#FFFFFF" />
            <circle cx="16.5" cy="15.5" r="1.2" fill="#FFFFFF" />
            <circle cx="18.2" cy="19" r="1" fill="#FFFFFF" />
          </>
        )}
        {code === "gb" && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4.8" />
            <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
            <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6.4" />
            <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.6" />
          </>
        )}
        {code === "ie" && (
          <>
            <rect x="0" width="8" height="24" fill="#169B62" />
            <rect x="8" width="8" height="24" fill="#FFFFFF" />
            <rect x="16" width="8" height="24" fill="#FF883E" />
          </>
        )}
        {code === "de" && (
          <>
            <rect y="0" width="24" height="8" fill="#111111" />
            <rect y="8" width="24" height="8" fill="#DD0000" />
            <rect y="16" width="24" height="8" fill="#FFCE00" />
          </>
        )}
      </g>
    </svg>
  );
}
