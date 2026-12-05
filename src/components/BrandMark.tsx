import React from "react";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandMark({ size = "md", className = "" }: BrandMarkProps) {
  const heightClass =
    size === "sm"
      ? "h-9 sm:h-10"
      : size === "lg"
      ? "h-14 sm:h-16"
      : "h-11 sm:h-12";

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/physiosphere-logo.webp"
        alt="PhysioSphere"
        width={964}
        height={340}
        decoding="async"
        className={`${heightClass} w-auto object-contain drop-shadow-[0_4px_14px_rgba(56,189,248,0.28)]`}
      />
    </span>
  );
}
