export interface MockQuestion {
  id: string;
  domain: string;
  vignette: string;
  options: [string, string, string, string];
  correctIndex: number;
  rationale: string;
}

/**
 * Illustrative textbook-standard physiotherapy clinical practice questions
 * designed for easy editing/expansion by Dr. Khyati M. Shah.
 */
export const MOCK_QUESTIONS: MockQuestion[] = [
  {
    id: "q-msk-acl",
    domain: "Musculoskeletal",
    vignette:
      "A 26-year-old football player reports an audible 'pop' with immediate knee swelling after a non-contact pivoting deceleration. Which special test has the highest sensitivity for confirming an anterior cruciate ligament (ACL) tear?",
    options: [
      "McMurray test",
      "Lachman test",
      "Posterior drawer test",
      "Valgus stress test at 30°",
    ],
    correctIndex: 1,
    rationale:
      "The Lachman test (performed at 20°–30° knee flexion) minimizes hamstring guarding and meniscal block, making it the gold-standard clinical test with the highest sensitivity for ACL rupture.",
  },
  {
    id: "q-neuro-bells",
    domain: "Neurology",
    vignette:
      "A patient presents with acute unilateral facial paralysis affecting both the forehead (unable to wrinkle brow) and the lower face, accompanied by difficulty closing the ipsilateral eye. This pattern indicates:",
    options: [
      "Upper motor neuron lesion of the contralateral motor cortex",
      "Lower motor neuron lesion of the facial nerve (CN VII)",
      "Trigeminal nerve (CN V) motor branch neuropathy",
      "Cerebellar hemisphere infarction",
    ],
    correctIndex: 1,
    rationale:
      "Involvement of both upper and lower ipsilateral facial muscles indicates a peripheral (lower motor neuron) CN VII lesion such as Bell's palsy; upper motor neuron strokes typically spare the forehead due to bilateral cortical innervation.",
  },
  {
    id: "q-safety-ces",
    domain: "Clinical Safety & Red Flags",
    vignette:
      "A 48-year-old patient referred for low back pain reports new-onset saddle anesthesia, bilateral leg weakness, and urinary retention over the past 12 hours. What is the physiotherapist's IMMEDIATE priority?",
    options: [
      "Begin gentle lumbar flexion exercises and reassess in 48 hours",
      "Apply interferential therapy for acute pain modulation",
      "Arrange urgent emergency medical referral for suspected Cauda Equina Syndrome",
      "Perform lumbar traction to decompress the nerve roots",
    ],
    correctIndex: 2,
    rationale:
      "Saddle anesthesia paired with acute urinary retention and bilateral neurological deficits are hallmark red flags of Cauda Equina Syndrome—a surgical emergency requiring immediate medical referral.",
  },
  {
    id: "q-cardio-copd",
    domain: "Cardiopulmonary",
    vignette:
      "During pulmonary rehabilitation for a patient with moderate COPD experiencing exertional dyspnea, why is pursed-lip breathing prescribed?",
    options: [
      "To increase inspiratory flow velocity and respiratory rate",
      "To create positive back-pressure that prevents premature small-airway collapse during expiration",
      "To induce mild hyperventilation and lower arterial CO₂ rapidly",
      "To strengthen the intercostal muscles against inspiratory resistance",
    ],
    correctIndex: 1,
    rationale:
      "Pursed-lip breathing generates gentle positive expiratory airway pressure, splinting open compliant small airways, reducing air trapping, and improving ventilation efficiency.",
  },
  {
    id: "q-biomech-gait",
    domain: "Biomechanics & Gait",
    vignette:
      "During single-leg stance on the RIGHT lower extremity, a patient's LEFT hemipelvis drops noticeably downward. Weakness of which muscle group primarily explains this positive Trendelenburg sign?",
    options: [
      "Left hip adductors",
      "Right gluteus medius and minimus",
      "Left quadratus lumborum",
      "Right iliopsoas",
    ],
    correctIndex: 1,
    rationale:
      "The stance-side (right) hip abductors—chiefly gluteus medius and minimus—stabilize the pelvis in the frontal plane. Weakness on the right stance limb causes the contralateral (left) pelvis to drop.",
  },
];

export interface MockScoreSummary {
  correct: number;
  total: number;
  percentage: number;
  readinessLabel: string;
}

export function scoreMockTest(
  answers: Record<string, number>
): MockScoreSummary {
  const total = MOCK_QUESTIONS.length;
  let correct = 0;

  for (const q of MOCK_QUESTIONS) {
    const selected = answers[q.id];
    if (typeof selected === "number" && selected === q.correctIndex) {
      correct += 1;
    }
  }

  const percentage = Math.round((correct / total) * 100);
  let readinessLabel = "Strong Starting Point — Build Strategy First";
  if (percentage >= 80) {
    readinessLabel = "High Clinical Readiness — Ready for Targeted Exam Prep";
  } else if (percentage >= 60) {
    readinessLabel = "Solid Clinical Base — Sharpen Exam Technique";
  }

  return { correct, total, percentage, readinessLabel };
}
