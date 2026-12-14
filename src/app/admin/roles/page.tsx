"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Lock, Plus, RefreshCcw, ShieldCheck } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  ModalDialog,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface RoleRecord {
  key: string;
  name: string;
  description: string;
  requiresMfa: boolean;
  isSystem?: boolean;
  permissions: string[];
}

interface PermissionGroup {
  group: string;
  permissions: string[];
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [primaryKeys, setPrimaryKeys] = useState<string[]>([]);
  const [permissionCatalog, setPermissionCatalog] = useState<PermissionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newRequiresMfa, setNewRequiresMfa] = useState(true);
  const [newPerms, setNewPerms] = useState<string[]>(["students:read", "analytics:read"]);
  const [saving, setSaving] = useState(false);

  const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);
  const [editPerms, setEditPerms] = useState<string[]>([]);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{
        roles: RoleRecord[];
        primaryRoleKeys?: string[];
        permissionCatalog?: PermissionGroup[];
      }>("/admin/roles");
      setRoles(res.roles || []);
      setPrimaryKeys(res.primaryRoleKeys || []);
      setPermissionCatalog(res.permissionCatalog || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load RBAC roles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  const togglePermInList = (list: string[], perm: string): string[] =>
    list.includes(perm) ? list.filter((p) => p !== perm) : [...list, perm];

  const handleCreateCustomRole = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await apiClient.post("/admin/roles", {
        key: newKey.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_"),
        name: newName.trim(),
        description: newDesc.trim(),
        requiresMfa: newRequiresMfa,
        permissions: newPerms,
      });
      setCreateOpen(false);
      setNewKey("");
      setNewName("");
      setNewDesc("");
      setNewPerms(["students:read", "analytics:read"]);
      setFeedback("Custom role created and active for dynamic employee navigation.");
      await loadRoles();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to create custom role.");
    } finally {
      setSaving(false);
    }
  };

  const openEditPermissions = (role: RoleRecord) => {
    setEditingRole(role);
    setEditPerms([...role.permissions]);
  };

  const handleSaveRolePermissions = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingRole) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await apiClient.patch(`/admin/roles/${encodeURIComponent(editingRole.key)}`, {
        permissions: editPerms,
      });
      setFeedback(`Updated permissions for ${editingRole.name}; changes apply immediately on active sessions.`);
      setEditingRole(null);
      await loadRoles();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update role permissions.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPortalShell
      title="Role Management"
      subtitle="RBAC Permission Matrix, Custom Roles & Least-Privilege Employee Workspaces"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Role &amp; Permission Matrix ({roles.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Authoritative backend RBAC roles governing Admin Management and dynamic employee sidebars.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Custom Role</span>
            </button>
            <Link href="/admin/admin-management/" className="ps-btn-secondary rounded-xl px-4 py-2 text-xs font-semibold">
              Assign Roles to Staff →
            </Link>
            <button
              type="button"
              onClick={() => void loadRoles()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && <ErrorState message={error} onRetry={() => void loadRoles()} />}
        {feedback && (
          <div
            className="rounded-2xl border px-4 py-3 text-xs font-semibold"
            style={{
              backgroundColor: "var(--ps-badge-emerald-bg)",
              borderColor: "var(--ps-badge-emerald-border)",
              color: "var(--ps-badge-emerald-text)",
            }}
          >
            {feedback}
          </div>
        )}

        {loading ? (
          <PortalCard>
            <TableSkeleton rows={6} />
          </PortalCard>
        ) : roles.length === 0 ? (
          <EmptyState
            title="No roles defined"
            description="Run core RBAC role seed to inspect system and custom roles."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roles.map((r) => {
              const isCore = primaryKeys.includes(r.key);
              return (
                <PortalCard key={r.key} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                      <h2 className="text-sm font-bold">{r.name}</h2>
                      {isCore && <StatusBadge status="active" customLabel="Core Role" />}
                      {!r.isSystem && <StatusBadge status="pending" customLabel="Custom Role" />}
                    </div>
                    <code className="font-mono text-xs" style={{ color: "var(--ps-blue)" }}>
                      {r.key}
                    </code>
                  </div>
                  <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                    {r.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--ps-emerald)" }}>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{r.requiresMfa ? "MFA Mandatory" : "MFA Optional"}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span style={{ color: "var(--ps-text-secondary)" }}>
                        {r.permissions.length} permission(s)
                      </span>
                      {r.key !== "super_admin" && (
                        <button
                          type="button"
                          onClick={() => openEditPermissions(r)}
                          className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit Permissions</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div
                    className="rounded-xl border p-2.5 font-mono text-[11px]"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                      color: "var(--ps-text-secondary)",
                    }}
                  >
                    {r.permissions.join(", ")}
                  </div>
                </PortalCard>
              );
            })}
          </div>
        )}
      </div>

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Custom RBAC Role"
        subtitle="New roles dynamically adapt employee navigation and backend permissions"
      >
        <form onSubmit={handleCreateCustomRole} className="max-h-[70vh] space-y-3 overflow-y-auto pr-1 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Role Key</label>
              <input
                type="text"
                required
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="e.g. australia_advisor"
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Display Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Australia Senior Advisor"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Description</label>
            <input
              type="text"
              required
              minLength={5}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Purpose and authorised scope"
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={newRequiresMfa}
              onChange={(e) => setNewRequiresMfa(e.target.checked)}
            />
            <span>Require MFA on privileged sign-in</span>
          </label>
          <div className="space-y-2.5">
            <p className="font-semibold">Granular Permissions ({newPerms.length} selected)</p>
            {permissionCatalog.map((group) => (
              <div
                key={group.group}
                className="rounded-xl border p-2.5"
                style={{ borderColor: "var(--ps-border)", backgroundColor: "var(--ps-surface-muted)" }}
              >
                <p className="mb-1.5 text-[11px] font-bold uppercase" style={{ color: "var(--ps-accent)" }}>
                  {group.group}
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {group.permissions.map((perm) => (
                    <label key={perm} className="flex items-center gap-1.5 font-mono text-[11px]">
                      <input
                        type="checkbox"
                        checked={newPerms.includes(perm)}
                        onChange={() => setNewPerms((prev) => togglePermInList(prev, perm))}
                      />
                      <span>{perm}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="ps-btn-secondary rounded-xl px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || newPerms.length === 0}
              className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Custom Role"}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(editingRole)}
        onClose={() => setEditingRole(null)}
        title={`Edit Permissions: ${editingRole?.name || ""}`}
        subtitle="Changes apply immediately to active sessions and sidebar navigation"
      >
        <form onSubmit={handleSaveRolePermissions} className="max-h-[70vh] space-y-3 overflow-y-auto pr-1 text-xs">
          {permissionCatalog.map((group) => (
            <div
              key={group.group}
              className="rounded-xl border p-2.5"
              style={{ borderColor: "var(--ps-border)", backgroundColor: "var(--ps-surface-muted)" }}
            >
              <p className="mb-1.5 text-[11px] font-bold uppercase" style={{ color: "var(--ps-accent)" }}>
                {group.group}
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {group.permissions.map((perm) => (
                  <label key={perm} className="flex items-center gap-1.5 font-mono text-[11px]">
                    <input
                      type="checkbox"
                      checked={editPerms.includes(perm)}
                      onChange={() => setEditPerms((prev) => togglePermInList(prev, perm))}
                    />
                    <span>{perm}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingRole(null)}
              className="ps-btn-secondary rounded-xl px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || editPerms.length === 0}
              className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Permissions"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </AdminPortalShell>
  );
}
