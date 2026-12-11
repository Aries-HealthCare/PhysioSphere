"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

interface NotificationItem {
  _id: string;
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
      <div className="glass-sapphire-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
            Notifications Centre
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Account &amp; Licensing Alerts ({unreadCount} unread)
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void handleMarkAllRead()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          <CheckCheck className="h-4 w-4 text-[#38BDF8]" />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="glass-obsidian rounded-3xl p-6">
        {items.length === 0 ? (
          <p className="text-xs text-slate-400">No notifications recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div
                key={n._id}
                className={`rounded-2xl border p-4 text-xs ${
                  n.deliveryStatus === "read"
                    ? "border-white/10 bg-[#071426] text-slate-300"
                    : "border-[#D4AF37]/40 bg-[#102B50]/50 text-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#D4AF37]" />
                    <strong>{n.title}</strong>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase">
                      {n.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {n.actionUrl && (
                      <Link href={n.actionUrl} className="text-[#38BDF8] hover:underline">
                        Open
                      </Link>
                    )}
                    {n.deliveryStatus !== "read" && (
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(n._id)}
                        className="rounded-lg border border-white/15 px-2 py-1 text-[11px] hover:bg-white/10"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-slate-300">{n.body}</p>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentNotificationsPage() {
  return (
    <PageShell
      currentPath="/student/notifications/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Notifications", path: "/student/notifications/" },
      ]}
    >
      <section className="stage-sapphire-dark min-h-[70vh]">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <NotificationsContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
