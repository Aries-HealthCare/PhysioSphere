"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, RefreshCw, RotateCw, ShieldCheck } from "lucide-react";

export interface StudentIdCardData {
  studentId: string;
  fullName: string;
  avatarDataUrl: string | null;
  destinationLabel: string;
  targetExamination: string;
  memberSince: string;
  accountVerificationStatus: string;
  qrVerificationCode: string;
  verificationUrl: string;
  supportEmail: string;
  website: string;
  disclaimer: string;
}

interface DigitalStudentIdCardProps {
  card: StudentIdCardData;
  onRotateQr?: () => Promise<void>;
  rotating?: boolean;
}

export function DigitalStudentIdCard({
  card,
  onRotateQr,
  rotating = false,
}: DigitalStudentIdCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      reducedMotionRef.current = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
    }
  }, []);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(card.verificationUrl, {
      width: 180,
      margin: 1,
      color: { dark: "#071426", light: "#FAFAFC" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [card.verificationUrl]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - yPct) * 14,
      ry: (xPct - 0.5) * 18,
      gx: Math.round(xPct * 100),
      gy: Math.round(yPct * 100),
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 900, 540);
    grad.addColorStop(0, "#071426");
    grad.addColorStop(0.55, "#102B50");
    grad.addColorStop(1, "#050D1A");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 540);

    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 864, 504);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 24px Inter, sans-serif";
    ctx.fillText("PHYSIOSPHERE INTERNATIONAL", 48, 72);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 16px Inter, sans-serif";
    ctx.fillText("EDUCATIONAL MEMBERSHIP CARD", 48, 102);

    ctx.fillStyle = "#FAFAFC";
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillText(card.fullName, 48, 200);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "bold 28px monospace";
    ctx.fillText(card.studentId, 48, 250);

    ctx.fillStyle = "#E5E7EB";
    ctx.font = "18px Inter, sans-serif";
    ctx.fillText(`Destination: ${card.destinationLabel}`, 48, 315);
    ctx.fillText(`Target Exam: ${card.targetExamination}`, 48, 350);
    ctx.fillText(`Status: ${card.accountVerificationStatus}`, 48, 385);
    ctx.fillText(
      `Member Since: ${new Date(card.memberSince).toLocaleDateString()}`,
      48,
      420
    );

    ctx.fillStyle = "#94A3B8";
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText(card.disclaimer.slice(0, 95), 48, 492);

    const finalize = () => {
      const link = document.createElement("a");
      link.download = `${card.studentId}-PhysioSphere-ID.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    if (qrDataUrl) {
      const qrImg = new Image();
      qrImg.onload = () => {
        ctx.fillStyle = "#FAFAFC";
        ctx.fillRect(674, 154, 172, 172);
        ctx.drawImage(qrImg, 682, 162, 156, 156);
        finalize();
      };
      qrImg.src = qrDataUrl;
    } else {
      finalize();
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="mx-auto w-full max-w-[520px] [perspective:1400px]"
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
      >
        <div
          className="relative min-h-[320px] w-full transition-transform duration-500 [transform-style:preserve-3d]"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
          }}
        >
          {/* FRONT FACE */}
          <div
            className="ps-dark-surface relative flex min-h-[320px] w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#D4AF37]/70 p-6 text-white shadow-[0_28px_60px_-15px_rgba(0,0,0,0.85)] [backface-visibility:hidden]"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(56,189,248,0.22), transparent 45%), linear-gradient(135deg, #071426 0%, #102B50 55%, #050D1A 100%)`,
            }}
          >
            <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/physiosphere-logo.webp"
                  alt="PhysioSphere"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                <span>{card.accountVerificationStatus}</span>
              </span>
            </div>

            <div className="my-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#D4AF37]/70 bg-[#071426]">
                  {card.avatarDataUrl ? (
                    <img
                      src={card.avatarDataUrl}
                      alt={card.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-serif text-xl font-bold text-[#D4AF37]">
                      {card.fullName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
                    Educational Membership Card
                  </p>
                  <h2 className="mt-0.5 font-serif text-xl font-semibold text-[#FAFAFC]">
                    {card.fullName}
                  </h2>
                  <p className="font-mono text-sm font-bold text-[#38BDF8]">
                    {card.studentId}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    {card.destinationLabel} · {card.targetExamination}
                  </p>
                </div>
              </div>

              <div className="shrink-0 rounded-xl border border-[#D4AF37]/50 bg-[#FAFAFC] p-1.5">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Opaque Student Verification QR Code"
                    className="h-20 w-20"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center text-[10px] text-slate-700">
                    QR Ready
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-slate-300">
              <span>Member Since: {new Date(card.memberSince).toLocaleDateString()}</span>
              <span className="text-[#FFE5A0]">Educational Membership ID Only</span>
            </div>
          </div>

          {/* REVERSE FACE */}
          <div
            className="ps-dark-surface absolute inset-0 flex min-h-[320px] w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#D4AF37]/70 p-6 text-white shadow-[0_28px_60px_-15px_rgba(0,0,0,0.85)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={{
              background: "linear-gradient(145deg, #050D1A 0%, #102B50 55%, #071426 100%)",
            }}
          >
            <div className="flex items-center justify-between border-b border-[#D4AF37]/30 pb-3">
              <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
                Membership Verification Details
              </span>
              <span className="font-mono text-xs text-[#38BDF8]">{card.studentId}</span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <p>
                <strong className="text-white">Official Website:</strong> {card.website}
              </p>
              <p>
                <strong className="text-white">Student Support:</strong> {card.supportEmail}
              </p>
              <p>
                <strong className="text-white">Verification Token:</strong>{" "}
                <code className="text-[#38BDF8]">{card.qrVerificationCode}</code>
              </p>
              <p className="leading-relaxed text-slate-400">
                Scan the QR code on the front face to confirm active PhysioSphere educational membership status without exposing personal contact details.
              </p>
            </div>

            <div className="rounded-xl border border-amber-300/35 bg-amber-950/35 p-3 text-[11px] leading-relaxed text-amber-100">
              {card.disclaimer}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="btn-cerulean inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <RotateCw className="h-4 w-4" />
          <span>{flipped ? "Show Front Face" : "Flip to Reverse Side"}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Download className="h-4 w-4" />
          <span>Download Card PNG</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/10"
        >
          <Printer className="h-4 w-4" />
          <span>Print Card</span>
        </button>

        {onRotateQr && (
          <button
            type="button"
            disabled={rotating}
            onClick={() => void onRotateQr()}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${rotating ? "animate-spin" : ""}`} />
            <span>Rotate QR Identifier</span>
          </button>
        )}
      </div>
    </div>
  );
}
