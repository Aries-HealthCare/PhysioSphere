"use client";

import React from "react";
import { GLOBE_HUBS, PATHWAYS } from "@/data/pathways";

interface GlobeFallbackProps {
  activePathwayId: string;
  onSelectPathway: (pathwayId: string) => void;
}

const HUB_XY: Record<string, { x: number; y: number }> = {
  uae: { x: 245, y: 176 },
  uk: { x: 170, y: 108 },
  ireland: { x: 156, y: 112 },
  germany: { x: 196, y: 114 },
  usa: { x: 98, y: 138 },
  canada: { x: 106, y: 112 },
  australia: { x: 306, y: 268 },
};

export function GlobeFallback({
  activePathwayId,
  onSelectPathway,
}: GlobeFallbackProps) {
  const active =
    PATHWAYS.find((p) => p.id === activePathwayId) ?? PATHWAYS[0];

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center">
      <svg
        viewBox="0 0 400 420"
        className="h-full w-full drop-shadow-[0_0_45px_rgba(56,189,248,0.28)]"
        role="img"
        aria-label="Interactive Global Licensure Sphere showing routes from Mumbai to 9 global physiotherapy pathways"
      >
        <defs>
          <radialGradient id="sphere-fill" cx="42%" cy="35%" r="62%">
            <stop offset="0%" stopColor="#143A6B" />
            <stop offset="55%" stopColor="#081A36" />
            <stop offset="100%" stopColor="#040B16" />
          </radialGradient>
          <radialGradient id="gold-pedestal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5DF9E" stopOpacity="0.6" />
            <stop offset="65%" stopColor="#E5C16C" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#E5C16C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Gold Pedestal Glow */}
        <ellipse cx="200" cy="364" rx="116" ry="26" fill="url(#gold-pedestal)" />
        <ellipse
          cx="200"
          cy="362"
          rx="86"
          ry="16"
          fill="none"
          stroke="#E5C16C"
          strokeWidth="2.5"
          opacity="0.85"
        />
        <ellipse
          cx="200"
          cy="366"
          rx="112"
          ry="21"
          fill="none"
          stroke="#E5C16C"
          strokeWidth="1"
          opacity="0.45"
        />

        {/* Core Sphere & Rim */}
        <circle
          cx="200"
          cy="185"
          r="146"
          fill="url(#sphere-fill)"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeOpacity="0.7"
        />

        {/* Meridians */}
        <ellipse cx="200" cy="185" rx="52" ry="146" fill="none" stroke="#38BDF8" strokeOpacity="0.16" />
        <ellipse cx="200" cy="185" rx="104" ry="146" fill="none" stroke="#38BDF8" strokeOpacity="0.16" />
        <ellipse cx="200" cy="185" rx="146" ry="48" fill="none" stroke="#38BDF8" strokeOpacity="0.16" />
        <ellipse cx="200" cy="185" rx="146" ry="96" fill="none" stroke="#38BDF8" strokeOpacity="0.14" />

        {/* Stylized Continent Silhouettes */}
        <path
          d="M155 100 C175 88, 218 86, 245 106 C272 122, 300 132, 304 164 C284 182, 270 202, 258 190 C248 178, 232 184, 224 198 C210 198, 198 228, 206 254 C194 268, 180 250, 174 222 C164 202, 152 186, 166 164 C178 148, 150 124, 155 100 Z"
          fill="#38BDF8"
          fillOpacity="0.22"
          stroke="#7DD3FC"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M78 124 C95 102, 122 104, 128 128 C124 150, 108 164, 114 188 C128 206, 134 236, 116 254 C102 246, 98 218, 92 194 C78 174, 70 148, 78 124 Z"
          fill="#38BDF8"
          fillOpacity="0.18"
          stroke="#7DD3FC"
          strokeOpacity="0.38"
          strokeWidth="1"
        />
        <path
          d="M284 246 C302 238, 322 248, 320 270 C312 284, 290 282, 282 266 Z"
          fill="#38BDF8"
          fillOpacity="0.24"
          stroke="#7DD3FC"
          strokeOpacity="0.45"
          strokeWidth="1"
        />

        {/* Gold Orbital Ring */}
        <ellipse
          cx="200"
          cy="185"
          rx="178"
          ry="56"
          transform="rotate(-18 200 185)"
          fill="none"
          stroke="#E5C16C"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />

        {/* Flight Arcs from Mumbai (266, 188) */}
        {GLOBE_HUBS.map((hub) => {
          const pt = HUB_XY[hub.hubId];
          if (!pt) return null;
          const isActive = hub.hubId === active.hubId;
          const mx = (266 + pt.x) / 2;
          const my = Math.min(188, pt.y) - 44;
          return (
            <g key={hub.hubId}>
              <path
                d={`M266 188 Q ${mx} ${my} ${pt.x} ${pt.y}`}
                fill="none"
                stroke={isActive ? "#F7E4AD" : "#E5C16C"}
                strokeWidth={isActive ? 2.4 : 1.1}
                strokeOpacity={isActive ? 0.95 : 0.4}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 6.5 : 4.5}
                fill={isActive ? "#FFF4CC" : "#38BDF8"}
                className="cursor-pointer"
                onClick={() => onSelectPathway(hub.pathwayIds[0])}
              />
            </g>
          );
        })}

        {/* Mumbai Origin */}
        <circle cx="266" cy="188" r="6" fill="#FFF4CC" />
        <rect
          x="244"
          y="198"
          width="60"
          height="20"
          rx="10"
          fill="#050D1A"
          fillOpacity="0.88"
          stroke="#E5C16C"
          strokeOpacity="0.7"
        />
        <text
          x="274"
          y="212"
          textAnchor="middle"
          fill="#F5DF9E"
          fontSize="10"
          fontWeight="600"
        >
          Mumbai
        </text>
      </svg>
    </div>
  );
}
