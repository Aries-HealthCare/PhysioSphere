import React from "react";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandMark({ size = "md", className = "" }: BrandMarkProps) {
  const heightClass =
    size === "sm"
      ? "h-7 sm:h-9"
      : size === "lg"
      ? "h-11 sm:h-14"
      : "h-8 sm:h-11";

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/physiosphere-logo.webp"
        alt="PhysioSphere"
        width={922}
        height={180}
        decoding="async"
        className={`${heightClass} w-auto object-contain drop-shadow-[0_2px_10px_rgba(133,202,203,0.28)]`}
      />
    </span>
  );
}
