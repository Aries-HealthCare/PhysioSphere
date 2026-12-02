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
    <header className="sticky top-0 z-50 border-b border-[#E5C16C]/15 bg-[#050D1A]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          aria-label="PhysioSphere Home"
          className="rounded-lg py-1 transition-opacity hover:opacity-90"
        >
          <BrandMark size="md" />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 lg:flex"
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
            className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5C16C]/25 bg-white/5 text-[#F5DF9E] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E5C16C]/15 bg-[#050D1A]/98 px-5 py-5 backdrop-blur-2xl lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-base font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-[#F5DF9E]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleBook}
              className="btn-gold mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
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
