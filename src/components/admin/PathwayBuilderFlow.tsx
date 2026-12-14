"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  addEdge,
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AlertCircle, CheckCircle2, Plus, Rocket, Save } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";

export interface PathwayTemplateItem {
  _id: string;
  templateKey: string;
  countryCode: string;
  authorityCode: string;
  name: string;
  version: number;
  status: "draft" | "published" | "archived";
  officialReferenceUrl: string;
  scopeLimitationNote: string;
  stages: {
    stageKey: string;
    name: string;
    order: number;
    description: string;
    category: string;
    position: { x: number; y: number };
  }[];
  dependencies: { fromStageKey: string; toStageKey: string; condition?: string }[];
}

export function PathwayBuilderFlow() {
  const [templates, setTemplates] = useState<PathwayTemplateItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [newStageName, setNewStageName] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadTemplates = useCallback(async (preferId?: string) => {
    const res = await apiClient.get<{ templates: PathwayTemplateItem[] }>(
      "/pathways/admin/templates"
    );
    setTemplates(res.templates);
    const chosen =
      res.templates.find((t) => t._id === (preferId || selectedId)) || res.templates[0];
    if (chosen) {
      setSelectedId(chosen._id);
    }
  }, [selectedId]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  const activeTemplate = templates.find((t) => t._id === selectedId) || null;

  useEffect(() => {
    if (!activeTemplate) return;
    setNodes(
      activeTemplate.stages.map((s) => ({
        id: s.stageKey,
        position: s.position || { x: (s.order - 1) * 260, y: 100 },
        data: { label: `${s.order}. ${s.name}` },
        style: {
          background: "#071426",
          border: "1.5px solid #D4AF37",
          borderRadius: "12px",
          color: "#FAFAFC",
          padding: "10px 14px",
          fontSize: "12px",
        },
      }))
    );
    setEdges(
      activeTemplate.dependencies.map((d, idx) => ({
        id: `${d.fromStageKey}->${d.toStageKey}-${idx}`,
        source: d.fromStageKey,
        target: d.toStageKey,
        markerEnd: { type: MarkerType.ArrowClosed, color: "#38BDF8" },
        style: { stroke: "#38BDF8" },
      }))
    );
  }, [activeTemplate, setEdges, setNodes]);

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            markerEnd: { type: MarkerType.ArrowClosed, color: "#38BDF8" },
            style: { stroke: "#38BDF8" },
          },
          eds
        )
      ),
    [setEdges]
  );

  const handleAddStage = () => {
    if (!newStageName.trim()) return;
    const slug = `${newStageName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}_${nodes.length + 1}`;
    const newNode: Node = {
      id: slug,
      position: { x: nodes.length * 240, y: 240 },
      data: { label: `${nodes.length + 1}. ${newStageName.trim()}` },
      style: {
        background: "#102B50",
        border: "1.5px solid #38BDF8",
        borderRadius: "12px",
        color: "#FAFAFC",
        padding: "10px 14px",
        fontSize: "12px",
      },
    };
    setNodes((prev) => [...prev, newNode]);
    setNewStageName("");
  };

  const handleSaveDraft = async () => {
    if (!activeTemplate) return;
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const updatedStages = nodes.map((n, idx) => {
        const existing = activeTemplate.stages.find((s) => s.stageKey === n.id);
        return {
          ...(existing || {
            stageKey: n.id,
            name: String(n.data.label).replace(/^\d+\.\s*/, ""),
            order: idx + 1,
            description: "Custom administrative pathway stage",
            category: "administrative",
          }),
          order: idx + 1,
          position: n.position,
        };
      });

      const updatedDeps = edges.map((e) => ({
        fromStageKey: e.source,
        toStageKey: e.target,
      }));

      const res = await apiClient.patch<{
        template: PathwayTemplateItem;
        forkedNewVersion: boolean;
      }>(`/pathways/templates/${activeTemplate._id}`, {
        stages: updatedStages,
        dependencies: updatedDeps,
      });

      await loadTemplates(res.template._id);
      setStatusMessage(
        res.forkedNewVersion
          ? `Forked new draft v${res.template.version} (active student pathways preserved).`
          : `Saved draft v${res.template.version}.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Failed to save pathway template."
      );
    }
  };

  const handlePublish = async () => {
    if (!activeTemplate) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await apiClient.post<{ template: PathwayTemplateItem }>(
        `/pathways/templates/${activeTemplate._id}/publish`
      );
      await loadTemplates(res.template._id);
      setStatusMessage(`Published ${res.template.templateKey} v${res.template.version}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Failed to publish template."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="ps-card-muted flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <p
            className="text-xs font-bold tracking-wider uppercase"
            style={{ color: "var(--ps-accent)" }}
          >
            Visual Pathway Builder
          </p>
          <h1
            className="mt-1 font-serif text-2xl font-semibold"
            style={{ color: "var(--ps-text)" }}
          >
            Country &amp; Authority Pathway Editor
          </h1>
        </div>

        <select
          aria-label="Select pathway template"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="ps-input rounded-xl px-4 py-2.5 text-xs"
        >
          {templates.map((t) => (
            <option key={t._id} value={t._id}>
              {t.countryCode} – {t.authorityCode} (v{t.version} · {t.status})
            </option>
          ))}
        </select>
      </div>

      {statusMessage && (
        <div
          className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium"
          style={{
            borderColor: "var(--ps-emerald)",
            background: "var(--ps-emerald-soft)",
            color: "var(--ps-emerald)",
          }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div
          className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium"
          style={{
            borderColor: "var(--ps-rose)",
            background: "var(--ps-rose-soft)",
            color: "var(--ps-rose)",
          }}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={newStageName}
          onChange={(e) => setNewStageName(e.target.value)}
          placeholder="New stage title…"
          className="ps-input rounded-xl px-4 py-2 text-xs"
        />
        <button
          type="button"
          onClick={handleAddStage}
          className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Stage</span>
        </button>
        <button
          type="button"
          onClick={() => void handleSaveDraft()}
          className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save / Fork Draft</span>
        </button>
        {activeTemplate?.status === "draft" && (
          <button
            type="button"
            onClick={() => void handlePublish()}
            className="btn-emerald inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>Publish Draft v{activeTemplate.version}</span>
          </button>
        )}
      </div>

      <div className="h-120 w-full overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-[#050D1A]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Background color="rgba(212,175,55,0.12)" gap={20} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}
