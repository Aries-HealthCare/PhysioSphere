"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronDown, LogIn, Menu, UserPlus, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { CountryFlag } from "@/components/Flags";
import { useOptionalAuth } from "@/context/AuthContext";
import { PATHWAYS } from "@/data/pathways";
import { trackEvent, trackRegistrationFunnelEvent } from "@/lib/analytics";
import { saveRegistrationUniverseAttribution } from "@/lib/registrationAttribution";

const HOME_NAV_LINKS = [
  { id: "pathways", href: "#pathways", pageHref: "/pathways/", label: "Pathways", hasDropdown: true },
  { id: "why-us", href: "#why-us", pageHref: "/country-comparison/", label: "Why Us", hasDropdown: false },
  { id: "mock-test", href: "#mock-test", pageHref: "/mock-tests/", label: "Mock Tests", hasDropdown: false },
  { id: "process", href: "#process", pageHref: "/physiotherapy-licensing-abroad/", label: "Process", hasDropdown: false },
  { id: "founder", href: "#founder", pageHref: "/founder/", label: "Founder", hasDropdown: false },
  { id: "books", href: "#books", pageHref: "/books/", label: "Books", hasDropdown: false },
  { id: "faq", href: "#faq", pageHref: "/faq/", label: "FAQ", hasDropdown: false },
  { id: "contact", href: "#contact", pageHref: "/contact/", label: "Contact", hasDropdown: false },
] as const;

const SUBPAGE_NAV_LINKS = [
  { id: "pathways", href: "/pathways/", label: "Pathways", hasDropdown: true },
  { id: "compare", href: "/country-comparison/", label: "Compare", hasDropdown: false },
  { id: "mock-test", href: "/mock-tests/", label: "Mock Tests", hasDropdown: false },
  { id: "books", href: "/books/", label: "Books", hasDropdown: false },
  { id: "resources", href: "/blog/", label: "Resources", hasDropdown: false },
  { id: "founder", href: "/founder/", label: "Founder", hasDropdown: false },
  { id: "faq", href: "/faq/", label: "FAQ", hasDropdown: false },
  { id: "contact", href: "/contact/", label: "Contact", hasDropdown: false },
] as const;

interface HeaderProps {
  onBookClick?: () => void;
  onSelectPathway?: (pathwayId: string) => void;
  mode?: "home" | "subpage";
  currentPath?: string;
}

export function Header({
  onBookClick,
  onSelectPathway,
  mode = "home",
  currentPath = "/",
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const auth = useOptionalAuth();
  const portalHref = auth?.user?.accountType === "admin" ? "/admin/" : "/student/";

  const isHome = mode === "home";

  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome || typeof IntersectionObserver === "undefined") return;
    const ids = HOME_NAV_LINKS.map((l) => l.id);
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
  }, [isHome]);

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
    trackEvent("evaluation_start", { label: "header_cta" });
    if (onBookClick) {
      onBookClick();
      return;
    }
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth" });
    } else if (typeof window !== "undefined") {
      window.location.href = "/physiotherapy-career-evaluation/";
    }
  };

  const navItems = isHome ? HOME_NAV_LINKS : SUBPAGE_NAV_LINKS;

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
        {isHome ? (
          <a
            href="#hero"
            aria-label="PhysioSphere Home"
            className="rounded-lg py-1 transition-opacity hover:opacity-90"
          >
            <BrandMark size={compact ? "sm" : "md"} />
          </a>
        ) : (
          <Link
            href="/"
            aria-label="PhysioSphere Home"
            className="rounded-lg py-1 transition-opacity hover:opacity-90"
          >
            <BrandMark size={compact ? "sm" : "md"} />
          </Link>
        )}

        <div
          aria-hidden="true"
          className="hidden h-5 w-px bg-white/15 lg:block"
        />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1.5 lg:flex xl:gap-2"
        >
          {navItems.map((item) => {
            const isActive = isHome
              ? activeSection === item.id
              : currentPath === item.href ||
                (item.id === "pathways" &&
                  PATHWAYS.some((p) => p.slug === currentPath));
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
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-sm font-medium transition-all xl:px-3 ${pillClass}`}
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
                      className="glass-obsidian absolute left-0 top-full mt-3 w-[380px] rounded-2xl p-3 shadow-2xl"
                    >
                      <div className="grid grid-cols-2 gap-1.5">
                        {PATHWAYS.map((p) => (
                          <Link
                            key={p.id}
                            href={p.slug}
                            role="menuitem"
                            onClick={() => {
                              setDropdownOpen(false);
                              setMenuOpen(false);
                              onSelectPathway?.(p.id);
                              trackEvent("pathway_card_click", {
                                pathway: p.code,
                                label: "header_dropdown",
                              });
                            }}
                            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-[#FFE5A0]"
                          >
                            <CountryFlag code={p.flag} size={18} />
                            <span className="truncate">
                              <strong className="text-white">{p.shortLabel}</strong>{" "}
                              <span className="text-slate-400">
                                · {p.country.split(",")[0]}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                        <Link
                          href="/pathways/"
                          onClick={() => setDropdownOpen(false)}
                          className="font-semibold text-[#FFE5A0] hover:underline"
                        >
                          All 9 Pathways →
                        </Link>
                        <Link
                          href="/country-comparison/"
                          onClick={() => setDropdownOpen(false)}
                          className="font-medium text-sky-300 hover:underline"
                        >
                          Compare Countries
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (isHome) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-sm font-medium transition-all xl:px-3 ${pillClass}`}
                >
                  {item.label}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-sm font-medium transition-all xl:px-3 ${pillClass}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {auth?.isAuthenticated ? (
            <Link
              href={portalHref}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#38BDF8]/45 bg-[#38BDF8]/10 px-3.5 py-2 text-sm font-medium text-[#7DD3FC] transition-colors hover:bg-[#38BDF8]/20"
            >
              <span>{auth.user?.accountType === "admin" ? "Admin Portal" : "Student Portal"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login/"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-[#E2B765]/50 hover:text-[#FFE5A0]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Login</span>
              </Link>
              <Link
                href="/register/"
                onClick={() => {
                  saveRegistrationUniverseAttribution({
                    component: "Header Register CTA",
                    originatingPage: currentPath,
                  });
                  trackRegistrationFunnelEvent("free_registration_cta_clicked", {
                    originatingPage: currentPath,
                    label: "header_register_free",
                  });
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#F2D99C]/65 bg-[#D4AF70]/18 px-3.5 py-2 text-sm font-semibold text-[#F2D99C] transition-colors hover:bg-[#D4AF70]/30"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Register Free</span>
              </Link>
            </>
          )}
          {isHome ? (
            <button
              type="button"
              onClick={handleBook}
              className="btn-gold inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold xl:px-5 xl:py-2.5"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Evaluation</span>
            </button>
          ) : (
            <Link
              href="/physiotherapy-career-evaluation/"
              onClick={() => trackEvent("evaluation_start", { label: "subpage_header_cta" })}
              className="btn-gold inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold xl:px-5 xl:py-2.5"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Evaluation</span>
            </Link>
          )}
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
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) =>
              isHome ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-base font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-[#FFE5A0]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-base font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-[#FFE5A0]"
                >
                  {item.label}
                </Link>
              )
            )}
            <div className="mt-2 border-t border-white/10 pt-2">
              <p className="px-3 text-[11px] font-semibold tracking-wider text-[#E2B765] uppercase">
                Tools &amp; Country Guides
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                <Link
                  href="/physiotherapy-career-evaluation/"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-sky-300 hover:bg-white/5"
                >
                  Eligibility Checker
                </Link>
                <Link
                  href="/country-comparison/"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-sky-300 hover:bg-white/5"
                >
                  Country Compare
                </Link>
                <Link
                  href="/pathways/"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5"
                >
                  All 9 Pathways
                </Link>
                <Link
                  href="/blog/"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5"
                >
                  Guides &amp; Blog
                </Link>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              {auth?.isAuthenticated ? (
                <Link
                  href={portalHref}
                  onClick={() => setMenuOpen(false)}
                  className="col-span-2 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-3 py-2 text-center text-sm font-semibold text-[#7DD3FC]"
                >
                  Open {auth.user?.accountType === "admin" ? "Admin Portal" : "Student Portal"}
                </Link>
              ) : (
                <>
                  <Link
                    href="/login/"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-center text-sm font-medium text-slate-200"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register/"
                    onClick={() => {
                      setMenuOpen(false);
                      saveRegistrationUniverseAttribution({
                        component: "Header Register CTA",
                        originatingPage: currentPath,
                      });
                      trackRegistrationFunnelEvent("free_registration_cta_clicked", {
                        originatingPage: currentPath,
                        label: "mobile_drawer_register_free",
                      });
                    }}
                    className="rounded-xl border border-[#F2D99C]/60 bg-[#D4AF70]/18 px-3 py-2 text-center text-sm font-semibold text-[#F2D99C]"
                  >
                    Register Free
                  </Link>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={handleBook}
              className="btn-gold mt-3 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Evaluation</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
