import React, { useId } from "react";
import type { LandmarkKey } from "@/data/pathways";

interface LandmarkProps {
  landmark: LandmarkKey;
  className?: string;
}

export function LandmarkSilhouette({
  landmark,
  className = "",
}: LandmarkProps) {
  const uid = useId();
  const gradId = `lm-${landmark}-${uid}`;

  return (
    <svg
      viewBox="0 0 120 88"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B63A8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {landmark === "dubai" && (
        <path
          d="M12 86V62H22V86M26 86V48H38V86M46 86L52 46L56 26L58 8L60 26L64 46L70 86M76 86V52H88V86M93 86V60H108V86M4 86H116"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "abudhabi" && (
        <path
          d="M16 86V36L20 20L24 36V86M30 86V60C30 46 42 40 48 40C54 40 60 32 60 24C60 32 66 40 72 40C78 40 90 46 90 60V86M96 86V36L100 20L104 36V86M8 86H112"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "uae" && (
        <path
          d="M14 86V54H28V86M32 86V34L42 26L52 34V86M58 86V42H74V86M78 86V22L86 14L94 22V86M98 86V58H110V86M6 86H116"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "usa" && (
        <path
          d="M14 86V64H32V52H42C44 36 52 26 60 24C68 26 76 36 78 52H88V64H106V86M60 12V24M38 64V86M48 64V86M60 64V86M72 64V86M82 64V86M6 86H114"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "canada" && (
        <path
          d="M16 86V58H30V86M36 86V46H48V86M57 86L59 38H53L56 31H64L67 38H61L63 86M60 8V31M72 86V52H86V86M92 86V62H106V86M8 86H114"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "australia" && (
        <path
          d="M10 86L24 58C34 52 44 58 46 72L56 38C70 36 84 48 86 68L98 54C106 58 112 68 114 86M6 86H116"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "uk" && (
        <path
          d="M16 86V60H44V86M50 86V32L56 14L62 32V86M56 44A4 4 0 1 0 56 52A4 4 0 1 0 56 44M68 86V54H88V86M92 86V64H108V86M8 86H114"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "ireland" && (
        <path
          d="M10 86V70C26 42 94 42 110 70V86M10 74H110M34 54V74M60 48V74M86 54V74M6 86H114"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}

      {landmark === "germany" && (
        <path
          d="M18 86V44H102V86M26 44V86M40 44V86M54 44V86M66 44V86M80 44V86M94 44V86M22 36H98V44H22ZM46 24H74V36H46ZM10 86H110"
          fill={`url(#${gradId})`}
          stroke="#0B63A8"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}
