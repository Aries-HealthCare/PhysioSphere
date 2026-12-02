"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  MessageCircle,
  ShoppingCart,
} from "lucide-react";
import type { BookItem } from "@/data/books";
import { buildWhatsAppUrl } from "@/lib/contact";

interface Book3DCardProps {
  book: BookItem;
  onInspect?: (book: BookItem) => void;
}

export function Book3DCard({ book, onInspect }: Book3DCardProps) {
  const [tilt, setTilt] = useState({ rx: 4, ry: -18, sheenX: 30 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: -10 + (px - 0.5) * 26,
      sheenX: px * 100,
    });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 4, ry: -18, sheenX: 30 });
  };

  const inquiryHref = buildWhatsAppUrl(
    `Hello Dr. Khyati, I would like to inquire about ordering "${book.title}".`
  );

  return (
    <article
      data-book-card
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2B765]/55 bg-gradient-to-b from-[#0A1F3E] via-[#081730] to-[#FFFFFF] shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85),0_0_26px_-10px_rgba(226,183,101,0.28)] transition-all duration-300 hover:border-[#FFE5A0]"
    >
      {/* Top Dark Sapphire Illuminated 3D Pedestal Chamber */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onInspect?.(book)}
        className="book-stage relative flex h-68 cursor-pointer flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(56,189,248,0.22),rgba(7,23,48,0.92)_68%)] px-4 pt-4"
      >
        {/* Top Architectural Spotlight Cone */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-20 bg-gradient-to-b from-[#FFE5A0]/18 to-transparent blur-xl"
        />

        {/* Standing 3D Hardcover Volume */}
        <div
          className="book-3d relative z-10 h-[196px] w-[138px]"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${
              hovered ? -10 : 0
            }px)`,
          }}
        >
          <div className="book-front relative h-full w-full overflow-hidden rounded-r-md rounded-l-[2px] border border-white/25 bg-white shadow-2xl">
            <img
              src={book.coverImage}
              alt={book.coverAlt}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 via-black/10 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: hovered ? 0.42 : 0.14,
                background: `linear-gradient(115deg, transparent ${
                  tilt.sheenX - 30
                }%, rgba(255,255,255,0.7) ${tilt.sheenX}%, transparent ${
                  tilt.sheenX + 32
                }%)`,
              }}
            />
          </div>

          {/* Extruded 3D Spine */}
          <div
            aria-hidden="true"
            className="book-spine flex items-center justify-center rounded-l-[2px] px-1 shadow-inner"
            style={{
              background: `linear-gradient(180deg, ${book.spineColor} 0%, #050D1A 100%)`,
              borderRight: `1px solid ${book.spineAccent}77`,
            }}
          >
            <span
              className="truncate text-[8px] font-semibold tracking-[0.14em] uppercase"
              style={{
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                color: book.spineAccent,
              }}
            >
              Dr. Khyati M. Shah
            </span>
          </div>

          <div aria-hidden="true" className="book-pages" />
          <div
            aria-hidden="true"
            className="book-back rounded-l-md"
            style={{ backgroundColor: book.spineColor }}
          />
        </div>

        {/* 3D Metallic Champagne-Gold Circular Showcase Pedestal */}
        <div
          aria-hidden="true"
          className="relative -mt-2 flex flex-col items-center"
        >
          <div className="gold-book-pedestal h-4 w-44 rounded-[100%]" />
          <div className="-mt-1 h-2.5 w-36 rounded-full bg-black/60 blur-md" />
        </div>
      </div>

      {/* Bottom Pearl-White Editorial Product Card */}
      <div className="relative flex flex-1 flex-col justify-between rounded-t-3xl bg-white px-5 pb-5 pt-5 text-[#060D1A]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E2B765]/70 bg-gradient-to-r from-[#FFF5D6] to-[#F6E4B4] px-3 py-0.5 text-[11px] font-bold text-[#7A520C]">
              {book.badge}
            </span>
            {book.isbn && (
              <span className="text-[10px] font-medium text-slate-500">
                ISBN {book.isbn}
              </span>
            )}
          </div>

          <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-[#060D1A]">
            {book.title}
          </h3>
          <p className="mt-1 text-xs font-semibold text-[#0284C7]">
            {book.subtitle}
          </p>

          <div className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-600">
            <BookOpen
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B16]"
              aria-hidden="true"
            />
            <p>{book.highlights}</p>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-500">{book.publisher}</p>
        </div>

        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
          {book.amazonUrl ? (
            <a
              href={book.amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E2B765]/50 bg-gradient-to-r from-[#071B30] via-[#0E3158] to-[#071B30] px-4 py-2.5 text-xs font-semibold text-white shadow-md transition-all hover:border-[#FFE5A0] hover:brightness-110 sm:text-sm"
            >
              <ShoppingCart className="h-3.5 w-3.5 text-[#FFE5A0]" aria-hidden="true" />
              <span>Buy on Amazon</span>
              <ArrowUpRight className="h-4 w-4 text-[#FFE5A0]" aria-hidden="true" />
            </a>
          ) : (
            <a
              href={inquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-emerald inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Inquire on WhatsApp</span>
            </a>
          )}

          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(book)}
              className="w-full cursor-pointer py-1 text-center text-[11px] font-semibold text-slate-500 transition-colors hover:text-[#0284C7]"
            >
              Inspect Book Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
