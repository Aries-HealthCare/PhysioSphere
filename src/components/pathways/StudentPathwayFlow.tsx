"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Calendar, Clock, FileText, FolderLock, GraduationCap, HelpCircle, IndianRupee, Package } from "lucide-react";

export interface StudentStageNodeData {
  stageKey: string;
  name: string;
  order: number;
  description: string;
  category: string;
  stageStatus: string;
  paymentStatus: string;
  serviceStatus: string;
  regulatoryOutcomeStatus: string;
  servicePriceMinorUnits: number;
  regulatorFeeDisplay: string;
  currency: string;
  estimatedDuration: string;
  requiredDocuments: string[];
  studentInstructions: string;
  studentVisibleNotes: string;
  position: { x: number; y: number };
}

interface StudentPathwayFlowProps {
  stages: StudentStageNodeData[];
  dependencies: { fromStageKey: string; toStageKey: string; condition?: string }[];
}

const STATUS_BORDER: Record<string, string> = {
  Completed: "#22C55E",
  Verified: "#10B981",
  "In Progress": "#38BDF8",
  Available: "#D4AF37",
  "Correction Required": "#F43F5E",
  "Payment Required": "#F59E0B",
};

export function StudentPathwayFlow({
  stages,
  dependencies,
}: StudentPathwayFlowProps) {
  const [selectedStageKey, setSelectedStageKey] = useState<string>(
    stages[0]?.stageKey || ""
  );

  const selectedStage =
    stages.find((s) => s.stageKey === selectedStageKey) || stages[0] || null;

  const nodes: Node[] = useMemo(
    () =>
      stages.map((s) => {
        const borderColor = STATUS_BORDER[s.stageStatus] || "rgba(148,163,184,0.35)";
        return {
          id: s.stageKey,
          position: s.position || { x: (s.order - 1) * 280, y: 120 },
          data: {
            label: (
              <div className="min-w-[200px] text-left">
                <div className="flex items-center justify-between text-[10px] font-bold text-[#D4AF37] uppercase">
                  <span>Step {s.order}</span>
                  <span className="text-[#38BDF8]">{s.stageStatus}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-white">{s.name}</p>
                <p className="mt-1 text-[10px] text-slate-300">
                  {s.estimatedDuration} ·{" "}
                  {s.servicePriceMinorUnits > 0
                    ? `${s.currency} ${(s.servicePriceMinorUnits / 100).toLocaleString()}`
                    : "Included / Configurable"}
                </p>
              </div>
            ),
          },
          style: {
            background: "linear-gradient(145deg, #071426 0%, #102B50 100%)",
            border: `1.5px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "10px 12px",
            color: "#FAFAFC",
            boxShadow:
              s.stageKey === selectedStageKey
                ? "0 0 0 2px rgba(56,189,248,0.65)"
                : "0 12px 24px -10px rgba(0,0,0,0.7)",
          },
        };
      }),
    [selectedStageKey, stages]
  );

  const edges: Edge[] = useMemo(
    () =>
      dependencies.map((dep, idx) => ({
        id: `${dep.fromStageKey}-${dep.toStageKey}-${idx}`,
        source: dep.fromStageKey,
        target: dep.toStageKey,
        label: dep.condition,
        animated: true,
        style: { stroke: "#38BDF8", strokeWidth: 1.75 },
        labelStyle: { fill: "#E5E7EB", fontSize: 10 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#38BDF8" },
      })),
    [dependencies]
  );

  return (
    <div className="space-y-6">
      <div className="h-[460px] w-full overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-[#050D1A]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={(_event, node) => setSelectedStageKey(node.id)}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
        >
          <Background color="rgba(56,189,248,0.12)" gap={20} />
          <Controls />
          <MiniMap
            nodeColor="#102B50"
            maskColor="rgba(5,13,26,0.75)"
            style={{ background: "#071426" }}
          />
        </ReactFlow>
      </div>

      {selectedStage && (
        <div className="glass-obsidian rounded-3xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-[#D4AF37] uppercase">
                Stage {selectedStage.order} · {selectedStage.category.replace("_", " ")}
              </span>
              <h2 className="mt-1 font-serif text-xl font-semibold text-white">
                {selectedStage.name}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-3 py-1 text-[#7DD3FC]">
                Stage: {selectedStage.stageStatus}
              </span>
              <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-[#FFE5A0]">
                Payment: {selectedStage.paymentStatus}
              </span>
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-emerald-300">
                Service: {selectedStage.serviceStatus}
              </span>
              <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-slate-200">
                Regulator Outcome: {selectedStage.regulatoryOutcomeStatus}
              </span>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-300">{selectedStage.description}</p>

          {selectedStage.studentInstructions && (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#071426]/80 p-3.5 text-xs text-slate-200">
              <strong className="text-[#D4AF37]">Step-by-Step Candidate Instructions:</strong>{" "}
              {selectedStage.studentInstructions}
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-4 text-xs text-slate-300 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#071426] p-3">
              <p className="flex items-center gap-1.5 font-semibold text-white">
                <Clock className="h-4 w-4 text-[#38BDF8]" />
                <span>Estimated Duration</span>
              </p>
              <p className="mt-1">{selectedStage.estimatedDuration}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#071426] p-3">
              <p className="flex items-center gap-1.5 font-semibold text-white">
                <IndianRupee className="h-4 w-4 text-[#D4AF37]" />
                <span>PhysioSphere &amp; Regulator Fees</span>
              </p>
              <p className="mt-1">
                {selectedStage.servicePriceMinorUnits > 0
                  ? `Service: ${selectedStage.currency} ${(selectedStage.servicePriceMinorUnits / 100).toLocaleString()} · `
                  : ""}
                {selectedStage.regulatorFeeDisplay}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#071426] p-3">
              <p className="flex items-center gap-1.5 font-semibold text-white">
                <FileText className="h-4 w-4 text-[#38BDF8]" />
                <span>Required Documents</span>
              </p>
              <p className="mt-1">
                {selectedStage.requiredDocuments.length > 0
                  ? selectedStage.requiredDocuments.join(", ")
                  : "None required at this step"}
              </p>
            </div>
          </div>

          {selectedStage.studentVisibleNotes && (
            <div className="mt-4 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/10 p-3.5 text-xs text-sky-100">
              <strong>Mentor / Admin Guidance:</strong> {selectedStage.studentVisibleNotes}
            </div>
          )}

          {/* Direct Stage Action Controls */}
          <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4 text-xs">
            {selectedStage.requiredDocuments.length > 0 && (
              <Link
                href="/student/documents/"
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                <FolderLock className="h-3.5 w-3.5" />
                <span>Upload Documents</span>
              </Link>
            )}
            {selectedStage.servicePriceMinorUnits > 0 && selectedStage.paymentStatus !== "paid" && (
              <Link
                href="/student/packages/"
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                <Package className="h-3.5 w-3.5" />
                <span>Purchase Service Pack</span>
              </Link>
            )}
            {(selectedStage.category.includes("exam") ||
              selectedStage.name.toLowerCase().includes("exam") ||
              selectedStage.name.toLowerCase().includes("mock")) && (
              <Link
                href="/student/exams/"
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Open Exam Centre</span>
              </Link>
            )}
            <Link
              href="/student/appointments/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 font-semibold text-slate-200 hover:bg-white/10"
            >
              <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Book Review Call</span>
            </Link>
            <Link
              href="/student/support/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 font-semibold text-slate-200 hover:bg-white/10"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Contact Support</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
