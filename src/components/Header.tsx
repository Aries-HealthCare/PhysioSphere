"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar, ChevronDown, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { CountryFlag } from "@/components/Flags";
import { PATHWAYS } from "@/data/pathways";

const NAV_LINKS = [
  { id: "pathways", href: "#pathways", label: "Pathways", hasDropdown: true },
  { id: "why-us", href: "#why-us", label: "Why Us", hasDropdown: false },
  { id: "mock-test", href: "#mock-test", label: "Mock Tests", hasDropdown: false },
  { id: "process", href: "#process", label: "Process", hasDropdown: false },
  { id: "founder", href: "#founder", label: "Founder", hasDropdown: false },
  { id: "books", href: "#books", label: "Books", hasDropdown: false },
  { id: "faq", href: "#faq", label: "FAQ", hasDropdown: false },
  { id: "contact", href: "#contact", label: "Contact", hasDropdown: false },
] as const;

interface HeaderProps {
  onBookClick?: () => void;
  onSelectPathway?: (pathwayId: string) => void;
}

export function Header({ onBookClick, onSelectPathway }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = NAV_LINKS.map((l) => l.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen]);

  const handleBook = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
    if (onBookClick) {
      onBookClick();
      return;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handlePathwayPick = (pathwayId: string) => {
    setDropdownOpen(false);
    setMenuOpen(false);
    onSelectPathway?.(pathwayId);
    document.getElementById("pathways")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 transition-all duration-300 sm:px-6 lg:px-8 ${
        compact ? "py-2" : "py-3"
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1520px] items-center justify-between rounded-2xl border border-[#E2B765]/45 bg-[#051123]/88 px-4 shadow-[0_18px_46px_-14px_rgba(0,0,0,0.9),0_1px_0_rgba(56,189,248,0.28),inset_0_1px_0_rgba(255,245,214,0.22)] backdrop-blur-2xl transition-all duration-300 sm:px-6 ${
          compact ? "h-14" : "h-16"
        }`}
      >
        <a
          href="#hero"
          aria-label="PhysioSphere Home"
          className="rounded-lg py-1 transition-opacity hover:opacity-90"
        >
          <BrandMark size={compact ? "sm" : "md"} />
        </a>

        <div
          aria-hidden="true"
          className="hidden h-5 w-px bg-white/15 lg:block"
        />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1.5 lg:flex xl:gap-2"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            const pillClass = isActive
              ? "border-[#E2B765]/80 bg-[#E2B765]/15 text-[#FFE5A0] shadow-[0_0_16px_rgba(226,183,101,0.22)]"
              : "border-transparent text-slate-200/90 hover:text-[#FFE5A0]";

            if (item.hasDropdown) {
              return (
                <div key={item.id} ref={dropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    onClick={() => setDropdownOpen((o) => !o)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium transition-all ${pillClass}`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {dropdownOpen && (
                    <div
                      role="menu"
                      aria-label="Global Licensure Pathways Menu"
                      className="glass-obsidian absolute left-0 top-full mt-3 grid w-[360px] grid-cols-2 gap-1.5 rounded-2xl p-3 shadow-2xl"
                    >
                      {PATHWAYS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handlePathwayPick(p.id)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-[#FFE5A0]"
                        >
                          <CountryFlag code={p.flag} size={18} />
                          <span className="truncate">
                            <strong className="text-white">{p.shortLabel}</strong>{" "}
                            <span className="text-slate-400">· {p.country.split(",")[0]}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <a
                key={item.id}
                href={item.href}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-all ${pillClass}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={handleBook}
            className="btn-gold inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold xl:px-5 xl:py-2.5"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2B765]/35 bg-white/5 text-[#FFE5A0] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="mx-auto mt-2 max-w-7xl rounded-2xl border border-[#E2B765]/30 bg-[#050D1A]/98 px-5 py-5 shadow-2xl backdrop-blur-2xl lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-base font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-[#FFE5A0]"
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
