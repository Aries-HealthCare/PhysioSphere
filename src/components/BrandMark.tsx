import React from "react";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandMark({ size = "md", className = "" }: BrandMarkProps) {
  const heightClass =
    size === "sm"
      ? "h-8 sm:h-9"
      : size === "lg"
      ? "h-12 sm:h-14"
      : "h-10 sm:h-11";

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/physiosphere-logo.webp"
        alt="PhysioSphere"
        width={972}
        height={247}
        decoding="async"
        className={`${heightClass} w-auto object-contain drop-shadow-[0_2px_14px_rgba(229,193,108,0.28)]`}
      />
    </span>
  );
}
