"use client";

import React, { useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { BookItem } from "@/data/books";
import { buildWhatsAppUrl } from "@/lib/contact";

interface Book3DCardProps {
  book: BookItem;
}

export function Book3DCard({ book }: Book3DCardProps) {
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
    <article className="group flex flex-col justify-between rounded-3xl border border-slate-200/85 bg-white p-6 shadow-[0_16px_40px_-22px_rgba(11,23,42,0.16)] transition-all hover:border-[#C99A3B]/55 hover:shadow-[0_26px_54px_-24px_rgba(11,23,42,0.24)]">
      <div>
        {/* Interactive 3D Standing Hardcover Stage */}
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="book-stage relative mx-auto flex h-64 items-center justify-center py-4"
        >
          {/* Soft Realistic Shelf Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 h-6 w-40 rounded-full bg-[#0B172A]/22 blur-xl transition-transform duration-300"
            style={{
              transform: hovered ? "scale(1.1) translateY(3px)" : "scale(1)",
            }}
          />

          <div
            className="book-3d relative h-[212px] w-[150px]"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${
                hovered ? -8 : 0
              }px)`,
            }}
          >
            {/* Front Cover */}
            <div className="book-front relative h-full w-full overflow-hidden rounded-r-md rounded-l-[2px] border border-slate-300/60 bg-white shadow-xl">
              <img
                src={book.coverImage}
                alt={book.coverAlt}
                className="h-full w-full object-cover"
              />
              {/* Subtle Book Crease Shadow near Spine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 via-black/10 to-transparent"
              />
              {/* Cursor-Reactive Specular Gloss Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: hovered ? 0.38 : 0.14,
                  background: `linear-gradient(115deg, transparent ${
                    tilt.sheenX - 30
                  }%, rgba(255,255,255,0.65) ${tilt.sheenX}%, transparent ${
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
                background: `linear-gradient(180deg, ${book.spineColor} 0%, #071326 100%)`,
                borderRight: `1px solid ${book.spineAccent}66`,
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

            {/* Layered Paper Block Edge */}
            <div aria-hidden="true" className="book-pages" />

            {/* Hardcover Back */}
            <div
              aria-hidden="true"
              className="book-back rounded-l-md"
              style={{ backgroundColor: book.spineColor }}
            />
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-2">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#FDF6E3] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A5D10] ring-1 ring-[#E5C16C]/55">
              {book.badge}
            </span>
            {book.isbn && (
              <span className="text-[11px] font-medium text-slate-400">
                ISBN {book.isbn}
              </span>
            )}
          </div>

          <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-[#0B172A]">
            {book.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-[#0B63A8]">
            {book.subtitle}
          </p>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            {book.highlights}
          </p>
          <p className="mt-2 text-[11px] text-slate-400">{book.publisher}</p>
        </div>
      </div>

      {/* Purchase / Inquiry CTA */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        {book.amazonUrl ? (
          <a
            href={book.amazonUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-cerulean inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold sm:text-sm"
          >
            <span>Buy on Amazon</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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
      </div>
    </article>
  );
}
