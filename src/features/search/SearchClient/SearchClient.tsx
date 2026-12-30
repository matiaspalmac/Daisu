"use client";

import Image from 'next/image';
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  CaretLeftIcon, CaretRightIcon, ChatCircleIcon, CircleNotchIcon, HashIcon, MagnifyingGlassIcon,
  SlidersHorizontalIcon, UserIcon, UsersIcon, XIcon,
} from '@phosphor-icons/react';
import Languages from '@/components/languages';
import Avatar from '@/components/ui/avatar';
import Flag, { LANGUAGES } from '@/components/ui/flag';
import { Link } from '@/i18n/routing';
import { useApi } from '@/lib/hooks/use-api';
import { useSession } from '@/lib/session';
import type { SearchResults } from '@/lib/types/user';

const PER_PAGE = 10;
const TABS = ["all", "users", "rooms", "messages"] as const;
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

/* ─── Page ───────────────────────────────────────────────── */
export default function SearchClient() {
  const t = useTranslations("Search");
  const tl = useTranslations("Languages");
  const searchParams = useSearchParams();

  // The address is only the starting point (and what is copied to share the search)
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [inputVal, setInputVal] = useState(query);
  const [tab, setTab] = useState(() => TABS.find(id => id === searchParams.get("type")) ?? "all");
  const [page, setPage] = useState(1);
  const [speaks, setSpeaks] = useState(searchParams.get("speaks") ?? "");
  const [learns, setLearns] = useState(searchParams.get("learns") ?? "");
  const [filterCountry, setFilterCountry] = useState(searchParams.get("country") ?? "");
  const [filterLevel, setFilterLevel] = useState(searchParams.get("level") ?? "");
  const [showFilters, setShowFilters] = useState(!query);
  const { data: session } = useSession();

  // A new search from the header while this page is open
  const fromAddress = searchParams.get("q") ?? "";
  const [address, setAddress] = useState(fromAddress);
  if (fromAddress !== address) {
    setAddress(fromAddress);
    if (fromAddress !== query) { setQuery(fromAddress); setInputVal(fromAddress); setPage(1); }
  }

  // Without a name, people can still be found by what they speak and learn
  const browsing = !query && (tab === "all" || tab === "users");
  const search = new URLSearchParams({
    ...(query && { q: query }), type: browsing ? "users" : tab,
    ...(speaks && { speaks }), ...(learns && { learns }), ...(filterCountry && { country: filterCountry }), ...(filterLevel && { level: filterLevel }),
  }).toString();
  useEffect(() => { window.history.replaceState(null, "", `?${search}`); }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => { setQuery(inputVal.trim()); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [inputVal]);

  const enough = query.length >= 2 || browsing;
  const { data: results, error, reload } = useApi<SearchResults & { total?: number }>(enough ? `/api/search?${search}&page=${page}&per_page=${PER_PAGE}` : null);
  const loading = enough && !results && !error;

  function clearFilters() {
    setSpeaks("");
    setLearns("");
    setFilterCountry("");
    setFilterLevel("");
    setPage(1);
  }

  /* ── Derived totals ──────────────────────────────────────── */
  const usersTotal = results?.users?.length ?? 0;
  const roomsTotal = results?.rooms?.length ?? 0;
  const msgsTotal = results?.messages?.length ?? 0;
  const found = usersTotal + roomsTotal + msgsTotal > 0;
  const totalItems = results?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE));

  const tabs: { id: (typeof TABS)[number]; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: t("all"), icon: <MagnifyingGlassIcon size={14} /> },
    { id: "users", label: t("users"), icon: <UserIcon size={14} /> },
    { id: "rooms", label: t("rooms"), icon: <HashIcon size={14} /> },
    { id: "messages", label: t("messages"), icon: <ChatCircleIcon size={14} /> },
  ];

  const filters = [speaks, learns, filterCountry, filterLevel].filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-extrabold mb-5">{t("title")}</h1>

      <div className="flex gap-2 mb-3">
        <label className="relative flex-1 min-w-0">
          <MagnifyingGlassIcon size={20} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
          <input type="search" value={inputVal} onChange={(e) => setInputVal(e.target.value)} aria-label={t("typeToSearch")} placeholder={t("typeToSearch")} autoFocus
            className="input min-h-12 pl-11 !text-base bg-[var(--surface)]" />
        </label>
        <button onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} className="btn btn-quiet min-h-12">
          <SlidersHorizontalIcon size={18} />
          <span className="max-sm:sr-only">{t("advancedFilters")}</span>
          {filters > 0 && <span className="tag tone-primary">{filters}</span>}
        </button>
      </div>

      {showFilters && (
        <div className="panel p-4 mb-3 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4">
          {([["speaks", speaks, setSpeaks], ["learns", learns, setLearns]] as const).map(([name, value, set]) => (
            <label key={name}>
              <span className="label">{t(name)}</span>
              <select value={value} onChange={(e) => { set(e.target.value); setPage(1); }} className="input">
                <option value="">{t("filterAny")}</option>
                {LANGUAGES.map((l) => <option key={l} value={l}>{tl(l)}</option>)}
              </select>
            </label>
          ))}
          <label>
            <span className="label">{t("filterCountry")}</span>
            <input value={filterCountry} onChange={(e) => { setFilterCountry(e.target.value); setPage(1); }} placeholder={t("filterAny")} className="input" />
          </label>
          <label>
            <span className="label">{t("filterLevel")}</span>
            <select value={filterLevel} onChange={(e) => { setFilterLevel(e.target.value); setPage(1); }} className="input">
              <option value="">{t("filterAny")}</option>
              {LEVELS.map((lv) => <option key={lv}>{lv}</option>)}
            </select>
          </label>
          {filters > 0 && <button onClick={clearFilters} className="btn btn-quiet col-span-full justify-self-end"><XIcon size={14} /> {t("clearFilters")}</button>}
        </div>
      )}

      <div role="group" aria-label={t("show")} className="flex flex-wrap gap-2 mb-6">
        {tabs.map((tb) => <button key={tb.id} onClick={() => { setTab(tb.id); setPage(1); }} aria-pressed={tab === tb.id} className="chip">{tb.icon} {tb.label}</button>)}
      </div>

      {browsing && (
        <div className="mb-4">
          <h2 className="text-xl font-bold">{t("peopleTitle")}</h2>
          <p className="text-sm text-[var(--text2)]">
            {session && (!session.user.nativelang || !session.user.targetLang)
              ? t.rich("peopleHintProfile", { link: text => <Link href="/profile" className="font-semibold underline text-[var(--primary-text)]">{text}</Link> })
              : t("peopleHint")}
          </p>
        </div>
      )}

      <div role="status">
        {!enough ? <p className="py-16 text-center text-[var(--text2)]">{t("writeMore")}</p>
          : loading ? <p className="flex items-center justify-center gap-2 py-16 text-[var(--text2)]"><CircleNotchIcon size={20} className="animate-spin" /> {t("searching")}</p>
          : results && !found && !error ? (
            <div className="py-12 text-center text-[var(--text2)]">
              <Image src="/brand/empty-search.webp" alt="" width={400} height={400} className="w-44 h-auto mx-auto" />
              <p className="break-words">{query ? t("noResults", { query }) : t("nobody")}</p>
            </div>
          ) : query && results && <p className="sr-only">{t("found", { count: totalItems || usersTotal + roomsTotal + msgsTotal })}</p>}
      </div>
      {error && (
        <div role="alert" className="panel py-12 px-4 text-center">
          <p className="mb-4 text-[var(--text2)]">{t("error")}</p>
          <button onClick={reload} className="btn btn-primary">{t("retry")}</button>
        </div>
      )}

      {!error && results && found && (
        <div className="space-y-8">
          {usersTotal > 0 && (
            <Section title={browsing ? undefined : t("users")}>
              {results.users!.map((u) => (
                <Result key={u.id} href={`/chat?user=${u.id}`} picture={<Avatar id={u.id} name={u.name} image={u.image} size={48} />} title={u.name}>
                  <Languages speaks={u.nativelang} learns={u.target_lang || u.learninglang} size={18} />
                  {u.level && <span className="tag tone-primary">{u.level}</span>}
                  {u.country && <span className="tag max-w-full break-words">{u.country}</span>}
                </Result>
              ))}
            </Section>
          )}
          {roomsTotal > 0 && (
            <Section title={t("rooms")}>
              {results.rooms!.map((r) => (
                <Result key={r.id} href={`/chat?room=${r.id}`} title={r.name}
                  picture={<span className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[var(--primary-light)] text-[var(--primary-text)]">{r.language ? <Flag code={r.language} size={24} /> : <HashIcon size={22} />}</span>}>
                  {r.members_count != null && <span className="tag"><UsersIcon size={12} /> {t("members", { count: r.members_count })}</span>}
                </Result>
              ))}
            </Section>
          )}
          {msgsTotal > 0 && (
            <Section title={t("messages")}>
              {results.messages!.map((m) => (
                <Result key={m.id} href={`/chat?room=${m.room_id}`} title={m.content}
                  picture={<span className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[var(--surface2)] text-[var(--text2)]"><ChatCircleIcon size={22} /></span>}>
                  <span className="text-sm text-[var(--text2)] break-words min-w-0">{[m.author, m.room_name].filter(Boolean).join(" · ")}</span>
                </Result>
              ))}
            </Section>
          )}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <nav aria-label={t("pages")} className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} className="btn btn-quiet"><CaretLeftIcon size={16} /> {t("prev")}</button>
          <span className="text-sm text-[var(--text2)]">{t("pageOf", { page, total: totalPages })}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages} className="btn btn-quiet">{t("next")} <CaretRightIcon size={16} /></button>
        </nav>
      )}
    </div>
  );
}

function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section>
      {title && <h2 className="text-xl font-bold mb-3">{title}</h2>}
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</ul>
    </section>
  );
}

function Result({ href, picture, title, children }: { href: string; picture: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="panel h-full flex items-center gap-3 p-3.5 transition-colors hover:border-[var(--primary-text)]">
        {picture}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold truncate">{title}</span>
          <span className="flex flex-wrap items-center gap-1.5 mt-1">{children}</span>
        </span>
      </Link>
    </li>
  );
}
