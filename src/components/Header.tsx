"use client";

import React, { useState } from "react";
import { Calendar, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const NAV_LINKS = [
  { href: "#pathways", label: "Pathways" },
  { href: "#mock-test", label: "Mock Tests" },
  { href: "#process", label: "Process" },
  { href: "#founder", label: "Founder" },
  { href: "#books", label: "Books" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
] as const;

interface HeaderProps {
  onBookClick?: () => void;
}

export function Header({ onBookClick }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleBook = () => {
    setMenuOpen(false);
    if (onBookClick) {
      onBookClick();
      return;
    }
    const target = document.getElementById("contact");
    target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 px-3 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl border border-[#E5C16C]/30 bg-[#061224]/88 px-4 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:px-6">
        <a
          href="#hero"
          aria-label="PhysioSphere Home"
          className="rounded-lg py-1 transition-opacity hover:opacity-90"
        >
          <BrandMark size="md" />
        </a>

        <div
          aria-hidden="true"
          className="hidden h-5 w-px bg-white/15 lg:block"
        />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 xl:gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-200/90 transition-colors hover:text-[#F5DF9E]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={handleBook}
            className="btn-gold inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Book Free Evaluation</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5C16C]/30 bg-white/5 text-[#F5DF9E] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="mx-auto mt-2 max-w-7xl rounded-2xl border border-[#E5C16C]/25 bg-[#050D1A]/98 px-5 py-5 shadow-2xl backdrop-blur-2xl lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-base font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-[#F5DF9E]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleBook}
              className="btn-gold mt-2 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Free Evaluation</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
