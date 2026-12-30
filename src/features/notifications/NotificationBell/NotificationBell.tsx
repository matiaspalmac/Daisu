"use client";

import { useEffect, useRef, useState } from "react";
import {
  AtIcon, BellIcon, CalendarIcon, ChatCircleIcon, CheckIcon, InfoIcon, TrashIcon, TrophyIcon, UserPlusIcon, UsersIcon,
} from '@phosphor-icons/react';
import { useFormatter, useNow, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { apiFetch } from "@/lib/api/client";
import { useSession } from "@/lib/session";
import { socket } from "@/lib/socket";
import type { Notification } from "@/lib/types/notifications";

const KINDS = {
  mention: { icon: AtIcon, href: (d: Notification["data"]) => `/chat?room=${d.roomId}` },
  follow: { icon: UserPlusIcon, href: (d: Notification["data"]) => `/chat?user=${d.followerId}` },
  dm_invite: { icon: ChatCircleIcon, href: (d: Notification["data"]) => `/messages?conversation=${d.conversationId}` },
  room_invite: { icon: UsersIcon, href: () => "/chat?invites=1" },
  achievement: { icon: TrophyIcon, href: () => "/profile" },
  event_reminder: { icon: CalendarIcon, href: () => "/events" },
} as const;

// ─── Component ────────────────────────────────────────────────────────────────

export default function NotificationBell() {
  const { data: session } = useSession();
  const t = useTranslations("Notifications");
  const tAchievements = useTranslations('Achievements');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });

  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const signedIn = !!session;

  useEffect(() => {
    if (!signedIn) return;
    const count = async () => {
      const res = await apiFetch("/api/notifications/unread-count");
      if (res.ok) setUnreadCount((await res.json()).count);
    };
    // Counted on every connection: whatever arrived while disconnected is included
    const offs = [
      socket.onReady(() => { count().catch(() => { }); }),
      socket.on("notification", (n: Notification) => {
        setUnreadCount(c => c + 1);
        setNotifications(prev => [n, ...prev]);
      }),
    ];
    return () => offs.forEach(off => off());
  }, [signedIn]);

  const toggle = async () => {
    setOpen(!open);
    if (open) return;
    setLoading(true);
    try {
      const res = await apiFetch("/api/notifications?unread_only=true");
      if (res.ok) setNotifications(await res.json());
    } catch {
      // the list stays as it was
    } finally {
      setLoading(false);
    }
  };

  // ── Close on outside click ──────────────────────────────────────────────────

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const discard = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    setUnreadCount(c => Math.max(0, c - 1));
  };

  const markRead = async (id: number) => {
    if ((await apiFetch(`/api/notifications/${id}/read`, { method: "POST" })).ok) discard(id);
  };

  const deleteNotification = async (id: number) => {
    if ((await apiFetch(`/api/notifications/${id}`, { method: "DELETE" })).ok) discard(id);
  };

  const markAllRead = async () => {
    if (!(await apiFetch("/api/notifications/read-all", { method: "POST" })).ok) return;
    setNotifications([]);
    setUnreadCount(0);
  };

  if (!session?.user) return null;

  const displayCount = unreadCount > 99 ? "99+" : unreadCount > 0 ? String(unreadCount) : null;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button */}
      <button
        onClick={toggle}
        aria-label={t("bell")}
        aria-expanded={open}
        className="relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 bg-[var(--surface2)] text-[var(--text2)] hover:bg-[var(--surface3)] hover:text-[var(--text)]"
      >
        <BellIcon size={18} />
        {displayCount && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center bg-[var(--primary)] text-white leading-none">
            {displayCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="rise fixed inset-x-3 top-[calc(var(--nav-h)+8px)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80 rounded-2xl border border-[var(--border)] bg-[var(--surface)] z-50 overflow-hidden"
          style={{ boxShadow: "0 8px 32px var(--shadow)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
            <span className="font-semibold text-sm text-[var(--text)]">{t("title")}</span>
            {notifications.length > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-[var(--primary-text)] hover:opacity-75 transition-opacity flex items-center gap-1"
              >
                <CheckIcon size={12} />
                {t("markAllRead")}
              </button>
            )}
          </div>

          {/* Body */}
          <div className="max-h-[360px] overflow-y-auto">
            {loading && !notifications.length ? (
              <div className="py-8 text-center text-sm text-[var(--text3)]">{t("loading")}</div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center">
                <BellIcon size={28} className="mx-auto mb-2 text-[var(--text3)] opacity-40" />
                <p className="text-sm text-[var(--text3)]">{t("empty")}</p>
              </div>
            ) : (
              <ul>
                {notifications.map((n) => {
                  const kind = n.type in KINDS ? KINDS[n.type as keyof typeof KINDS] : null;
                  const Icon = kind?.icon ?? InfoIcon;
                  return (
                    <li
                      key={n.id}
                      className="flex items-start gap-3 px-4 py-3 border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--surface2)]"
                    >
                      {/* Icon */}
                      <span className="mt-0.5 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-[var(--surface3)] text-[var(--primary-text)]">
                        <Icon size={15} />
                      </span>

                      {/* Content */}
                      <Link
                        href={kind ? kind.href(n.data) : "/"}
                        onClick={() => { markRead(n.id); setOpen(false); }}
                        className="flex-1 min-w-0"
                      >
                        <span className="block text-sm text-[var(--text)] leading-snug line-clamp-3 break-words">
                          {kind ? t(`text.${n.type as keyof typeof KINDS}`, n.type === 'achievement' ? { achievement: tAchievements(`${n.data.achievementId}.name` as 'first_message.name') } : n.data) : `${n.title}. ${n.body}`}
                        </span>
                        <span className="block text-xs text-[var(--text3)] mt-1">{format.relativeTime(new Date(n.created_at), now)}</span>
                      </Link>

                      {/* Actions */}
                      <div className="flex-shrink-0 flex flex-col gap-1 mt-0.5">
                        <button
                            onClick={() => markRead(n.id)}
                            aria-label={t("markRead")}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--primary-text)] hover:bg-[var(--surface3)] transition-colors"
                          >
                            <CheckIcon size={13} />
                          </button>
                        <button
                          onClick={() => deleteNotification(n.id)}
                          aria-label={t("delete")}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--text3)] hover:text-[#ef4444] hover:bg-[var(--surface3)] transition-colors"
                        >
                          <TrashIcon size={13} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
