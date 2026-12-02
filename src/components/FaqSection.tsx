"use client";

import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { FAQS } from "@/data/faqs";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="border-t border-slate-200/80 bg-[#F4F7FB] py-18 text-[#0B172A] sm:py-22"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="hidden h-px w-14 bg-gradient-to-r from-transparent to-[#C99A3B] sm:block"
            />
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#0B172A] sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <span
              aria-hidden="true"
              className="hidden h-px w-14 bg-gradient-to-l from-transparent to-[#C99A3B] sm:block"
            />
          </div>
          <p className="mt-3 text-base text-slate-600">
            Clear answers about country selection, 1-to-1 mentorship, mock
            tests, and licensure registration.
          </p>
        </div>

        <div className="mt-10 divide-y divide-slate-200/90 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_38px_-22px_rgba(11,23,42,0.16)]">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50/80 sm:px-8"
                >
                  <span className="font-serif text-base font-semibold text-[#0B172A] sm:text-lg">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? "border-[#C99A3B] bg-[#FDF6E3] text-[#8A5D10]"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${faq.id}`}
                    className="px-6 pb-6 pr-12 text-sm leading-relaxed text-slate-600 sm:px-8 sm:text-base"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
