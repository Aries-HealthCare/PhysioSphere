"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Layers,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { BOOKS, type BookItem } from "@/data/books";
import { buildWhatsAppUrl } from "@/lib/contact";
import { Book3DCard } from "@/components/Book3DCard";
import {
  GoldWaveDivider,
  LaurelHeading,
  useGsapStagger,
} from "@/components/LuxuryPrimitives";

const BOOK_PILLARS = [
  { icon: ShieldCheck, label: "Exam-Focused Content" },
  { icon: Layers, label: "High-Yield MCQs" },
  { icon: Globe2, label: "International Licensure Ready" },
  { icon: BookOpen, label: "Evidence-Based & Clinical" },
  { icon: GraduationCap, label: "Trusted by Physiotherapists" },
] as const;

export function BooksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useGsapStagger(sectionRef, "[data-book-card]");

  const openBook = (book: BookItem) => {
    openerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelectedBook(book);
  };

  const closeBook = () => {
    setSelectedBook(null);
    openerRef.current?.focus();
    openerRef.current = null;
  };

  useEffect(() => {
    if (!selectedBook) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBook();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedBook]);

  return (
    <section
      id="books"
      ref={sectionRef}
      className="relative overflow-hidden bg-white"
    >
      {/* Dark Luxury Showroom Stage */}
      <div className="stage-sapphire-dark relative overflow-hidden pt-16 text-white sm:pt-20">
        {/* Left Library Showroom Flank (Backlit Bookshelves, Plant, Hardcover Stack & Stethoscope) */}
        <img
          src="/images/env/books-left-studio.jpg"
          alt=""
          aria-hidden="true"
          className="env-fade-right pointer-events-none absolute bottom-12 left-0 top-6 hidden w-[118px] select-none object-cover object-left opacity-90 xl:block 2xl:w-[148px]"
        />
        {/* Right Library Showroom Flank (Backlit Bookshelves & Luminous Sapphire Globe on Brass Stand) */}
        <img
          src="/images/env/books-right-studio.jpg"
          alt=""
          aria-hidden="true"
          className="env-fade-left pointer-events-none absolute bottom-12 right-0 top-6 hidden w-[130px] select-none object-cover object-right opacity-90 xl:block 2xl:w-[162px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <LaurelHeading
            showBookCrest
            prefix="Published Books by"
            highlight="Dr. Khyati M. Shah"
            subtitle="Trusted licensure essentials and high-yield MCQ banks published by Clever Pen Publishing & Bhalani Publishers. Hover any volume to inspect it in 3D."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKS.map((book) => (
              <Book3DCard key={book.id} book={book} onInspect={openBook} />
            ))}
          </div>
        </div>

        <GoldWaveDivider fill="#FFFFFF" />
      </div>

      {/* Porcelain-White 5-Pillar Book Trust Strip */}
      <div className="bg-white pb-16 pt-6 text-[#060D1A] sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {BOOK_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className={`flex flex-col items-center text-center ${
                    idx < BOOK_PILLARS.length - 1
                      ? "lg:border-r lg:border-slate-200 lg:pr-4"
                      : ""
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2B765]/55 bg-[#FDF7E7] text-[#9A6B16]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 text-sm font-semibold leading-snug text-[#060D1A]">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Book Inspection Detail Modal */}
      {selectedBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050D1A]/80 p-4 backdrop-blur-md"
          onClick={closeBook}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="glass-obsidian relative grid w-full max-w-2xl grid-cols-1 gap-6 rounded-3xl border-[#E2B765]/50 p-6 text-white shadow-2xl sm:grid-cols-12 sm:p-8"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeBook}
              aria-label="Close book details"
              className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center sm:col-span-5">
              <img
                src={selectedBook.coverImage}
                alt={selectedBook.coverAlt}
                className="w-44 rounded-lg border border-white/20 shadow-2xl"
              />
            </div>

            <div className="flex flex-col justify-between sm:col-span-7">
              <div>
                <span className="inline-block rounded-full border border-[#E2B765]/50 bg-[#E2B765]/15 px-3 py-0.5 text-xs font-semibold text-[#FFE5A0]">
                  {selectedBook.badge}
                </span>
                <h3
                  id="book-modal-title"
                  className="mt-3 font-serif text-2xl font-bold text-white"
                >
                  {selectedBook.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#38BDF8]">
                  {selectedBook.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {selectedBook.highlights}
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>Author: Dr. Khyati M. Shah</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>Publisher: {selectedBook.publisher}</span>
                  </li>
                  {selectedBook.isbn && (
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                      <span>ISBN: {selectedBook.isbn}</span>
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-6">
                {selectedBook.amazonUrl ? (
                  <a
                    href={selectedBook.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
                  >
                    <span>Buy on Amazon</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href={buildWhatsAppUrl(
                      `Hello Dr. Khyati, I would like to inquire about ordering "${selectedBook.title}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-emerald inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Inquire on WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
