"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  DigitalStudentIdCard,
  type StudentIdCardData,
} from "@/components/student/DigitalStudentIdCard";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

function IdCardContent() {
  const [card, setCard] = useState<StudentIdCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState(false);

  const loadCard = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{ card: StudentIdCardData }>("/students/me/id-card");
      setCard(res.card);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCard();
  }, []);

  const handleRotate = async () => {
    setRotating(true);
    try {
      const res = await apiClient.post<{
        qrVerificationCode: string;
        verificationUrl: string;
      }>("/students/me/id-card/rotate-qr");
      setCard((prev) =>
        prev
          ? {
              ...prev,
              qrVerificationCode: res.qrVerificationCode,
              verificationUrl: res.verificationUrl,
            }
          : null
      );
    } finally {
      setRotating(false);
    }
  };

  if (loading || !card) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
          My Digital Student ID Card
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Interactive 3D educational membership card with revocable QR verification.
        </p>
      </div>
      <DigitalStudentIdCard card={card} onRotateQr={handleRotate} rotating={rotating} />
    </div>
  );
}

export default function StudentIdCardPage() {
  return (
    <PageShell
      currentPath="/student/id-card/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Digital Student ID", path: "/student/id-card/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <IdCardContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
