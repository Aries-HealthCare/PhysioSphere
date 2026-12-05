export interface BookItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  publisher: string;
  isbn?: string;
  coverImage: string;
  coverAlt: string;
  spineColor: string;
  spineAccent: string;
  amazonUrl: string | null;
  highlights: string;
}

export const BOOKS: BookItem[] = [
  {
    id: "question-bank-licensure",
    title: "Question Bank for Physiotherapy Licensure & Entrance Exam",
    subtitle: "NPTE • CPTE • APC • DHA • HAAD • Prometric • MPT",
    badge: "2,000+ Questions",
    publisher: "Bhalani Publishers / Clever Pen Publishing",
    coverImage: "/images/books/book-1-question-bank.jpg",
    coverAlt:
      "Front cover of Question Bank for Physiotherapy Licensure and Entrance Exam by Dr. Khyati M. Shah",
    spineColor: "#143A6B",
    spineAccent: "#E5C16C",
    amazonUrl: "https://www.amazon.in/dp/9383794100",
    highlights: "Covers 14 high-yield physiotherapy subject areas with exam-focused MCQs.",
  },
  {
    id: "licensure-essentials",
    title: "Physiotherapy Licensure Essentials — 'The Must Knows'",
    subtitle: "Complete Prometric & International Licensure Revision Guide",
    badge: "17 Subject Areas",
    publisher: "Clever Pen Publishing",
    isbn: "978-93-92215-90-2",
    coverImage: "/images/books/book-2-essentials.jpg",
    coverAlt:
      "Front cover of Physiotherapy Licensure Essentials — The Must Knows by Dr. Khyati M. Shah",
    spineColor: "#2C5E67",
    spineAccent: "#E5C16C",
    amazonUrl: "https://www.amazon.in/dp/9392215908",
    highlights: "Concise tabular facts, mnemonics, and clinical scales for rapid final revision.",
  },
  {
    id: "final-bpth-companion",
    title: "Question Bank with Answer Key for Final BPTH",
    subtitle: "'The Ultimate Companion' — Part I (MSK+CBR) & Part II (Neuro+CVRS)",
    badge: "Part I & II Set",
    publisher: "Clever Pen Publishing",
    coverImage: "/images/books/book-3-final-bpth.jpg",
    coverAlt:
      "Front cover of Question Bank with Answer Key for Final BPTH by Dr. Khyati M. Shah",
    spineColor: "#1B4C72",
    spineAccent: "#E5C16C",
    amazonUrl: "https://www.amazon.in/dp/9392215487",
    highlights: "10 years of university Q&A structured in crisp tabular and bullet templates.",
  },
  {
    id: "advanced-question-bank",
    title: "Advanced Question Bank for Physiotherapy Licensure & Entrance Exam",
    subtitle: "Conquer Physiotherapy MCQs with Precision — Part I & II",
    badge: "2,200+ MCQs",
    publisher: "Clever Pen Publishing",
    coverImage: "/images/books/book-4-advanced-qb.jpg",
    coverAlt:
      "Front cover of Advanced Question Bank for Physiotherapy Licensure and Entrance Exam by Dr. Khyati M. Shah",
    spineColor: "#0F294A",
    spineAccent: "#E5C16C",
    amazonUrl: null,
    highlights: "Detailed answer explanations, clinical vignettes, and evidence-based scenarios.",
  },
];
