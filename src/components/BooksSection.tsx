"use client";

import React from "react";
import { BOOKS } from "@/data/books";
import { Book3DCard } from "@/components/Book3DCard";

export function BooksSection() {
  return (
    <section
      id="books"
      className="bg-white pb-20 pt-12 text-[#0B172A] sm:pb-24 sm:pt-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="hidden h-px w-14 bg-gradient-to-r from-transparent to-[#C99A3B] sm:block"
            />
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#0B172A] sm:text-4xl">
              Published Books by Dr. Khyati M. Shah
            </h2>
            <span
              aria-hidden="true"
              className="hidden h-px w-14 bg-gradient-to-l from-transparent to-[#C99A3B] sm:block"
            />
          </div>
          <p className="mt-3 text-base text-slate-600 sm:text-lg">
            Trusted licensure essentials and high-yield MCQ banks published by
            Clever Pen Publishing &amp; Bhalani Publishers. Hover any volume to
            inspect it in 3D.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKS.map((book) => (
            <Book3DCard key={book.id} book={book} />
          ))}
        </div>
      </div>
    </section>
  );
}
