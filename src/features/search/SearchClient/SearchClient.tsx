"use client";

import Image from 'next/image';
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  CaretLeftIcon, CaretRightIcon, ChatCircleIcon, CircleNotchIcon, HashIcon, MagnifyingGlassIcon,
  SlidersHorizontalIcon, UserIcon, XIcon,
} from '@phosphor-icons/react';
import Avatar from '@/components/ui/avatar';
import { Link } from '@/i18n/routing';
import { useApi } from '@/lib/hooks/use-api';
import type { SearchMessage, SearchResults, SearchRoom, SearchUser } from '@/lib/types/user';

const PER_PAGE = 10;
const TABS = ["all", "users", "rooms", "messages"] as const;
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
const LANGUAGES = ["es", "en", "pt"] as const;

/* ─── Page ───────────────────────────────────────────────── */
export default function SearchClient() {
  const t = useTranslations("Search");
  const searchParams = useSearchParams();

  // The address is only the starting point (and what is copied to share the search)
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [inputVal, setInputVal] = useState(query);
  const [tab, setTab] = useState(() => TABS.find(id => id === searchParams.get("type")) ?? "all");
  const [page, setPage] = useState(1);
  const [filterLanguage, setFilterLanguage] = useState(searchParams.get("language") ?? "");
  const [filterCountry, setFilterCountry] = useState(searchParams.get("country") ?? "");
  const [filterLevel, setFilterLevel] = useState(searchParams.get("level") ?? "");
  const [showFilters, setShowFilters] = useState(false);

  // A new search from the header while this page is open
  const fromAddress = searchParams.get("q") ?? "";
  const [address, setAddress] = useState(fromAddress);
  if (fromAddress !== address) {
    setAddress(fromAddress);
    if (fromAddress !== query) { setQuery(fromAddress); setInputVal(fromAddress); setPage(1); }
  }

  const search = new URLSearchParams({
    q: query, type: tab,
    ...(filterLanguage && { language: filterLanguage }), ...(filterCountry && { country: filterCountry }), ...(filterLevel && { level: filterLevel }),
  }).toString();
  useEffect(() => { window.history.replaceState(null, "", `?${search}`); }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => { setQuery(inputVal.trim()); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [inputVal]);

  const enough = query.length >= 2;
  const { data: results, error } = useApi<SearchResults & { total?: number }>(enough ? `/api/search?${search}&page=${page}&per_page=${PER_PAGE}` : null);
  const loading = enough && !results && !error;

  function clearFilters() {
    setFilterLanguage("");
    setFilterCountry("");
    setFilterLevel("");
    setPage(1);
  }

  /* ── Derived totals ──────────────────────────────────────── */
  const usersTotal = results?.users?.length ?? 0;
  const roomsTotal = results?.rooms?.length ?? 0;
  const msgsTotal = results?.messages?.length ?? 0;
  const totalItems =
    results?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE));

  const tabs: { id: (typeof TABS)[number]; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: t("all"), icon: <MagnifyingGlassIcon size={14} /> },
    { id: "users", label: t("users"), icon: <UserIcon size={14} /> },
    { id: "rooms", label: t("rooms"), icon: <HashIcon size={14} /> },
    { id: "messages", label: t("messages"), icon: <ChatCircleIcon size={14} /> },
  ];

  const hasFilters = !!(filterLanguage || filterCountry || filterLevel);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* ── Header ─────────────────────────────────────── */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4" style={{ color: "var(--text)" }}>
            {t("searchGlobal")}
          </h1>

          {/* Search bar */}
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-2xl border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "0 2px 8px var(--shadow)",
            }}
          >
            <MagnifyingGlassIcon size={18} style={{ color: "var(--text3)" }} />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              aria-label={t("typeToSearch")}
              placeholder={t("typeToSearch")}
              className="flex-1 min-w-0 !bg-transparent text-base outline-none"
              style={{ color: "var(--text)" }}
              autoFocus
            />
            {inputVal && (
              <button aria-label={t("clearFilters")} onClick={() => setInputVal("")}>
                <XIcon size={16} style={{ color: "var(--text3)" }} />
              </button>
            )}
            <button
              onClick={() => setShowFilters((s) => !s)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={{
                background: showFilters || hasFilters ? "var(--primary-light)" : "var(--surface2)",
                color: showFilters || hasFilters ? "var(--primary)" : "var(--text2)",
              }}
            >
              <SlidersHorizontalIcon size={14} />
              <span className="max-sm:sr-only">{t("advancedFilters")}</span>
              {hasFilters && (
                <span
                  className="w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold"
                  style={{ background: "var(--primary)", color: "#fff" }}
                >
                  {[filterLanguage, filterCountry, filterLevel].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>

          {/* Filters panel */}
          {showFilters && (
            <div
              className="mt-3 p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-3 gap-3"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              {/* Language */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text3)" }}>
                  {t("filterLanguage")}
                </label>
                <select
                  value={filterLanguage}
                  onChange={(e) => { setFilterLanguage(e.target.value); setPage(1); }}
                  className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
                  style={{ background: "var(--surface2)", borderColor: "var(--border)", color: "var(--text)" }}
                >
                  <option value="">{t("filterAny")}</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              {/* Country */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text3)" }}>
                  {t("filterCountry")}
                </label>
                <input
                  type="text"
                  value={filterCountry}
                  onChange={(e) => { setFilterCountry(e.target.value); setPage(1); }}
                  placeholder={t("filterAny")}
                  className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
                  style={{ background: "var(--surface2)", borderColor: "var(--border)", color: "var(--text)" }}
                />
              </div>

              {/* Level */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text3)" }}>
                  {t("filterLevel")}
                </label>
                <select
                  value={filterLevel}
                  onChange={(e) => { setFilterLevel(e.target.value); setPage(1); }}
                  className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
                  style={{ background: "var(--surface2)", borderColor: "var(--border)", color: "var(--text)" }}
                >
                  <option value="">{t("filterAny")}</option>
                  {LEVELS.map((lv) => (
                    <option key={lv} value={lv}>{lv}</option>
                  ))}
                </select>
              </div>

              {hasFilters && (
                <div className="sm:col-span-3 flex justify-end">
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors duration-150"
                    style={{ color: "var(--text2)", background: "var(--surface2)" }}
                  >
                    <XIcon size={13} />
                    {t("clearFilters")}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Tabs ─────────────────────────────────────────── */}
        <div
          className="flex gap-1 mb-5 p-1 rounded-xl w-fit max-w-full overflow-x-auto"
          style={{ background: "var(--surface2)" }}
        >
          {tabs.map((tb) => (
            <button
              key={tb.id}
              onClick={() => { setTab(tb.id); setPage(1); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={
                tab === tb.id
                  ? { background: "var(--surface)", color: "var(--primary-text)", boxShadow: "0 1px 4px var(--shadow)" }
                  : { color: "var(--text2)" }
              }
            >
              {tb.icon}
              {tb.label}
            </button>
          ))}
        </div>

        {/* ── Results heading ───────────────────────────────── */}
        {query && (
          <p className="text-sm mb-4" style={{ color: "var(--text3)" }}>
            {t("resultsFor")} &ldquo;<span style={{ color: "var(--text)", fontWeight: 600 }}>{query}</span>&rdquo;
          </p>
        )}

        {/* ── Loading ───────────────────────────────────────── */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-sm" style={{ color: "var(--text3)" }}>
            <CircleNotchIcon size={20} className="animate-spin" />
            {t("searching")}
          </div>
        )}

        {/* ── Error ─────────────────────────────────────────── */}
        {error && !loading && (
          <div className="py-10 text-center text-sm" style={{ color: "#ef4444" }}>{t("error")}</div>
        )}

        {/* ── No results ───────────────────────────────────── */}
        {!loading && !error && results && !loading &&
          usersTotal === 0 && roomsTotal === 0 && msgsTotal === 0 && (
            <div className="py-16 text-center" style={{ color: "var(--text3)" }}>
              <Image src="/brand/empty-search.webp" alt="" width={400} height={400} className="w-44 h-auto mx-auto" />
              <p className="text-sm">{t("noResults")} &ldquo;{query}&rdquo;</p>
            </div>
          )}

        {/* ── Results ──────────────────────────────────────── */}
        {!loading && !error && results && (
          <div className="space-y-6">
            {/* Users */}
            {(tab === "all" || tab === "users") && usersTotal > 0 && (
              <Section label={t("users")} icon={<UserIcon size={15} />}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {results.users!.map((u) => (
                    <UserCard key={u.id} user={u} />
                  ))}
                </div>
              </Section>
            )}

            {/* Rooms */}
            {(tab === "all" || tab === "rooms") && roomsTotal > 0 && (
              <Section label={t("rooms")} icon={<HashIcon size={15} />}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {results.rooms!.map((r) => (
                    <RoomCard key={r.id} room={r} />
                  ))}
                </div>
              </Section>
            )}

            {/* Messages */}
            {(tab === "all" || tab === "messages") && msgsTotal > 0 && (
              <Section label={t("messages")} icon={<ChatCircleIcon size={15} />}>
                <div className="space-y-2">
                  {results.messages!.map((m) => (
                    <MessageCard key={m.id} msg={m} />
                  ))}
                </div>
              </Section>
            )}
          </div>
        )}

        {/* ── Pagination ───────────────────────────────────── */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-40"
              style={{ background: "var(--surface)", color: "var(--text2)", border: "1px solid var(--border)" }}
            >
              <CaretLeftIcon size={15} />
              {t("prev")}
            </button>

            <span className="text-sm px-2" style={{ color: "var(--text3)" }}>
              {t("page")} <strong style={{ color: "var(--text)" }}>{page}</strong> {t("of")}{" "}
              <strong style={{ color: "var(--text)" }}>{totalPages}</strong>
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-40"
              style={{ background: "var(--surface)", color: "var(--text2)", border: "1px solid var(--border)" }}
            >
              {t("next")}
              <CaretRightIcon size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Section wrapper ──────────────────────────────────────── */
function Section({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div
        className="flex items-center gap-2 mb-3 pb-2 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        <span style={{ color: "var(--primary-text)" }}>{icon}</span>
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--text2)" }}>
          {label}
        </h2>
      </div>
      {children}
    </div>
  );
}

/* ─── User Card ─────────────────────────────────────────────── */
function UserCard({ user }: { user: SearchUser }) {
  return (
    <Link
      href={`/chat?user=${user.id}`}
      className="flex items-center gap-3 p-3 rounded-xl border text-left w-full transition-all duration-150 hover:border-[var(--primary)] hover:shadow-sm"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        boxShadow: "0 1px 3px var(--shadow)",
      }}
    >
      <Avatar name={user.name} image={user.image} size={44} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-sm truncate" style={{ color: "var(--text)" }}>{user.name}</p>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {user.country && (
            <Tag>{user.country}</Tag>
          )}
          {user.level && (
            <Tag accent>{user.level}</Tag>
          )}
          {user.nativelang && (
            <Tag>{user.nativelang.toUpperCase()}</Tag>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ─── Room Card ─────────────────────────────────────────────── */
function RoomCard({ room }: { room: SearchRoom }) {
  return (
    <Link
      href={`/chat?room=${room.id}`}
      className="flex items-center gap-3 p-3 rounded-xl border text-left w-full transition-all duration-150 hover:border-[var(--primary)] hover:shadow-sm"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        boxShadow: "0 1px 3px var(--shadow)",
      }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "var(--primary-light)" }}
      >
        <HashIcon size={20} style={{ color: "var(--primary-text)" }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-sm truncate" style={{ color: "var(--text)" }}>{room.name}</p>
        <div className="flex gap-1.5 mt-1">
          {room.language && <Tag>{room.language.toUpperCase()}</Tag>}
          {room.members_count != null && <Tag>{room.members_count} 👥</Tag>}
        </div>
      </div>
    </Link>
  );
}

/* ─── Message Card ──────────────────────────────────────────── */
function MessageCard({ msg }: { msg: SearchMessage }) {
  return (
    <Link
      href={`/chat?room=${msg.room_id}`}
      className="flex items-start gap-3 p-3 rounded-xl border text-left w-full transition-all duration-150 hover:border-[var(--primary)] hover:shadow-sm"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        boxShadow: "0 1px 3px var(--shadow)",
      }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: "var(--surface2)" }}
      >
        <ChatCircleIcon size={15} style={{ color: "var(--text2)" }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm truncate" style={{ color: "var(--text)" }}>{msg.content}</p>
        <div className="flex gap-2 mt-1">
          {msg.room_name && <Tag>#{msg.room_name}</Tag>}
          {msg.author && <Tag>{msg.author}</Tag>}
        </div>
      </div>
    </Link>
  );
}

/* ─── Tag ────────────────────────────────────────────────────── */
function Tag({ children, accent }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-medium"
      style={{
        background: accent ? "var(--primary-light)" : "var(--surface2)",
        color: accent ? "var(--primary-text)" : "var(--text3)",
      }}
    >
      {children}
    </span>
  );
}
