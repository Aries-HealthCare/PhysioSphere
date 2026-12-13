"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

interface NotificationItem {
  _id: string;
  channel?: string;
  category: "transactional" | "marketing";
  eventType: string;
  title: string;
  body: string;
  actionUrl: string | null;
  deliveryStatus: "pending" | "sent" | "failed" | "read";
  createdAt: string;
}

function NotificationsContent() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiClient.get<{ notifications: NotificationItem[]; unreadCount: number }>(
        "/notifications/me"
      );
      setItems(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    await apiClient.patch("/notifications/read-all", {});
    await loadNotifications();
  };

  const handleMarkRead = async (id: string) => {
    await apiClient.patch(`/notifications/${id}/read`, {});
    await loadNotifications();
  };

  return (
    <div className="space-y-6">
      <div className="ps-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[var(--ps-accent)] uppercase">
            Notifications Centre
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ps-text-primary)]">
            Account &amp; Licensing Alerts ({unreadCount} unread)
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void handleMarkAllRead()}
          className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <CheckCheck className="h-4 w-4 text-[var(--ps-blue)]" />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="ps-card rounded-2xl p-6">
        {items.length === 0 ? (
          <p className="text-xs text-[var(--ps-text-secondary)]">No notifications recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {items.map((n) => {
              const unread = n.deliveryStatus !== "read";
              return (
                <div
                  key={n._id}
                  className={`rounded-2xl border p-4 text-xs transition-colors ${
                    unread
                      ? "border-[var(--ps-badge-gold-border)] bg-[var(--ps-badge-gold-bg)]"
                      : "ps-card-muted"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Bell className="h-4 w-4 text-[var(--ps-accent)]" />
                      <strong className="text-[var(--ps-text-primary)]">{n.title}</strong>
                      <span className="rounded-full bg-[var(--ps-badge-slate-bg)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--ps-badge-slate-text)]">
                        {n.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {n.actionUrl && (
                        <Link
                          href={n.actionUrl}
                          className="font-semibold text-[var(--ps-blue)] hover:underline"
                        >
                          Open
                        </Link>
                      )}
                      {unread && (
                        <button
                          type="button"
                          onClick={() => void handleMarkRead(n._id)}
                          className="ps-btn-secondary rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-[var(--ps-text-secondary)]">{n.body}</p>
                  <p className="mt-1.5 text-[11px] text-[var(--ps-text-muted)]">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentNotificationsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Notifications"
        subtitle="Transactional updates on verifications, payments, reviews, support & examinations"
      >
        <NotificationsContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
