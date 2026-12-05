export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: "choose-country",
    question: "How do I choose the right country and licensure pathway for my profile?",
    answer:
      "Every journey at PhysioSphere starts with a personalized evaluation of your academic background, clinical experience, and career goals. Dr. Khyati M. Shah helps you compare pathways across UAE (DHA, DOH, MOH), UK (HCPC), Ireland (CORU), USA (NPTE), Canada (CPTE), Australia (APC), and Germany so you invest time in the most rewarding route for you.",
  },
  {
    id: "exam-vs-registration",
    question: "What is the difference between exam-based pathways and registration-based pathways?",
    answer:
      "Pathways such as DHA, DOH (HAAD), MOH, NPTE, CPTE, and APC require clearing structured licensure examinations, for which we provide targeted exam coaching and mock practice. Pathways such as HCPC (UK) and CORU (Ireland) center on thorough qualification recognition and registration dossiers, where we provide step-by-step registration assistance.",
  },
  {
    id: "one-to-one-mentorship",
    question: "Is PhysioSphere coaching personalized or generic?",
    answer:
      "PhysioSphere follows a student-centered approach built around one-to-one guidance. Rather than leaving you to navigate dense reference books alone, mentorship is tailored to your academic foundation, target exam timeline, and weak clinical areas—supporting you from application through exam and job readiness.",
  },
  {
    id: "mock-tests-access",
    question: "How can I access full mock tests and targeted exam preparation?",
    answer:
      "You can try our 5-question Sample Mock Test Lab right here on the website to experience exam-style clinical reasoning. For full mock test access, batch/mentorship schedules, and a custom study roadmap for your specific exam, message us directly on WhatsApp (+91 97699 40263) or email Physiosphereinc@gmail.com.",
  },
  {
    id: "books-by-founder",
    question: "Which of Dr. Khyati M. Shah's books should I start with?",
    answer:
      "If you are starting licensure preparation or revising high-yield facts quickly, 'Physiotherapy Licensure Essentials — The Must Knows' consolidates 17 subject areas into tabular notes and mnemonics. Pair it with the 'Question Bank for Physiotherapy Licensure & Entrance Exam' (2,000+ MCQs) or the 'Advanced Question Bank' for clinical MCQ mastery.",
  },
  {
    id: "get-started",
    question: "How do I book my initial evaluation with PhysioSphere?",
    answer:
      "Use the Quick Consultation Builder in the Contact section below to send your qualification and target country directly via WhatsApp or Email, or call +91 97699 40263. We will guide you through your exact next steps.",
  },
];
