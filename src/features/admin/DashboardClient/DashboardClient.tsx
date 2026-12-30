/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { VoiceNote } from '@/components/voice-note';
import { useState } from 'react';
import {
  ChartBarIcon, ChatCircleIcon, CheckCircleIcon, CircleNotchIcon, FlagIcon, HashIcon,
  MagnifyingGlassIcon, NotePencilIcon, ShieldIcon, ShieldSlashIcon, TrashIcon, UsersIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import { useLocale, useTranslations } from 'next-intl';
import Avatar from '@/components/ui/avatar';
import Modal from '@/components/ui/modal';
import { apiFetch, uploadImage } from '@/lib/api/client';
import { useApi } from '@/lib/hooks/use-api';
import { useSession } from '@/lib/session';
import { toast } from '@/lib/toast';

interface User {
  id: number; name: string; email: string; image: string;
  isAdmin: boolean; bio: string; nativelang: string;
  learninglang: string; targetLang: string; level: string;
  country: string; interests: string[]; created_at: string; banned_at: string | null;
}
interface Room { id: number; is_direct: boolean; name: string; language: string; level: string; type: string; description: string; daily_prompt: string; message_count: number; created_at: string; }
interface Report { id: number; reason: string; status: string; created_at: string; notes: string; message_content: string; message_id: number | null; voice: number; reporter_name: string; reporter_id: number; author_name: string; author_id: number; message_deleted: boolean }
interface Stats { users: number; rooms: number; messages: number; }


const LEVEL_COLORS: Record<string, string> = { 'A1-A2': '#10b981', 'A1': '#10b981', 'B1-B2': '#3b82f6', 'B1': '#3b82f6', 'C1-C2': '#8b5cf6', 'C1': '#8b5cf6' };
const LANG_FLAGS: Record<string, string> = { es: '🇪🇸', en: '🇬🇧', pt: '🇧🇷', '': '' };

type Tab = 'overview' | 'users' | 'rooms' | 'messages' | 'reports' | 'moderation';

interface RecentMessage { id: number; username: string; content: string; sent_at: string; flagged: boolean; room_name: string }
interface Analytics {
  topUsers: { id: number; name: string; message_count: number }[];
  messagesPerRoom: { id: number; name: string; message_count: number }[];
  activeUsersTimeline: Record<string, number>;
  languageStats: { language: string; message_count: number }[];
  floodDetection: { id: number; name: string; room_name: string; recent_messages: number }[];
  auditLog: { id: number; mod_name: string; action: string; target_name: string | null; room_name: string | null; created_at: string }[];
  bannedWords: string[];
}
const NOTHING: Analytics = { topUsers: [], messagesPerRoom: [], activeUsersTimeline: {}, languageStats: [], floodDetection: [], auditLog: [], bannedWords: [] };

export default function DashboardClient() {
  const { data: session } = useSession();
  const t = useTranslations('Dashboard');
  const locale = useLocale();
  const [tab, setTab] = useState<Tab>('overview');
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editRoom, setEditRoom] = useState<Room | null>(null);

  const admin = !!session?.user.isAdmin;
  const from = (path: string) => (admin ? path : null);
  const usersApi = useApi<User[]>(from('/api/getusers'));
  const roomsApi = useApi<Room[]>(from('/api/rooms'));
  const statsApi = useApi<Stats>(from('/api/stats'));
  const reportsApi = useApi<Report[]>(from('/api/reports'));
  const analyticsApi = useApi<Analytics>(from('/api/analytics'));
  const messagesApi = useApi<RecentMessage[]>(tab === 'messages' ? from('/api/chats') : null);
  const all = [usersApi, roomsApi, statsApi, reportsApi, analyticsApi, messagesApi];

  const users = usersApi.data ?? [];
  const rooms = (roomsApi.data ?? []).filter(r => !r.is_direct);
  const stats = statsApi.data ?? { users: 0, rooms: 0, messages: 0 };
  const reports = reportsApi.data ?? [];
  const analyticsData = analyticsApi.data ?? NOTHING;
  const messages = messagesApi.data ?? [];
  const loading = all.slice(0, 5).some(api => !api.data && !api.error);
  const fetchAll = () => all.forEach(api => api.reload());

  /** Does something and reads everything again. True when it worked. */
  const act = async (path: string, method: string, body?: object, message?: string) => {
    const res = await apiFetch(path, { method, body: body && JSON.stringify(body) }).catch(() => null);
    if (!res?.ok) {
      toast.error((await res?.json().catch(() => null))?.error ?? t('toast.error'));
      return false;
    }
    if (message) toast.success(message);
    fetchAll();
    return true;
  };

  const handleUserImageFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error(t('toast.invalidImage'));
    if (file.size > 5 * 1024 * 1024) return toast.error(t('toast.imageTooLarge'));
    try {
      const image = await uploadImage(file, 'avatar');
      setEditUser(p => p && { ...p, image });
    } catch {
      toast.error(t('toast.imageReadError'));
    }
  };

  const deleteUser = (id: number) => { if (window.confirm(t('users.deleteConfirm'))) act(`/api/deleteuser/${id}`, 'DELETE', undefined, t('toast.deleted')); };
  const toggleAdmin = (user: User) => { if (window.confirm(t('users.adminConfirm', { name: user.name }))) act(`/api/users/${user.id}/admin`, 'PATCH', { isAdmin: !user.isAdmin }, t('toast.updated')); };
  const banUser = (user: User) => act(`/api/users/${user.id}/ban`, 'PATCH', { ban: !user.banned_at }, t(user.banned_at ? 'toast.unbanned' : 'toast.banned'));
  const deleteRoom = (id: number) => { if (window.confirm(t('rooms.deleteConfirm'))) act(`/api/rooms/${id}`, 'DELETE', undefined, t('toast.roomDeleted')); };

  const saveEditUser = async () => {
    const { id, name, image, bio, country, nativelang, targetLang, level } = editUser!;
    if (await act('/api/updateuser', 'PUT', { id, name, image, bio, country, nativelang, targetLang, level }, t('toast.updated'))) setEditUser(null);
  };
  const saveEditRoom = async () => {
    const { id, name, description, language, level, type, daily_prompt } = editRoom!;
    if (await act(`/api/rooms/${id}`, 'PATCH', { name, description, language, level, type, daily_prompt }, t('toast.roomUpdated'))) setEditRoom(null);
  };

  const resolveReport = (id: number, status: string) => act(`/api/reports/${id}`, 'PATCH', { status });
  const deleteReported = async (r: Report) => { if (await act(`/api/messages/${r.message_id}`, 'DELETE')) resolveReport(r.id, 'resolved'); };

  const reviewFloodUser = (userId: number) => {
    const user = users.find(u => u.id === userId);
    if (user && !user.banned_at && window.confirm(t('moderation.confirmBanSpam', { name: user.name }))) banUser(user);
  };

  const addBannedWord = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const word = String(new FormData(form).get('word')).trim();
    if (await act('/api/analytics/banned-words', 'POST', { word }, t('moderation.wordAdded', { word }))) form.reset();
  };

  const announce = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    act('/api/announcement', 'POST', Object.fromEntries(new FormData(e.currentTarget)), t('toast.updated'));
  };

  if (!session) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <CircleNotchIcon className="animate-spin text-[var(--primary-text)]" size={28} />
    </div>
  );
  if (!admin) return null; // the page itself sends everybody else home

  const TABS: { id: Tab; labelKey: string; icon: any; count?: number; warn?: boolean }[] = [
    { id: 'overview', labelKey: 'tabs.overview', icon: ChartBarIcon },
    { id: 'users', labelKey: 'tabs.users', icon: UsersIcon, count: users.length },
    { id: 'rooms', labelKey: 'tabs.rooms', icon: HashIcon, count: rooms.length },
    { id: 'messages', labelKey: 'tabs.messages', icon: ChatCircleIcon },
    { id: 'reports', labelKey: 'tabs.reports', icon: FlagIcon, count: reports.filter(r => r.status === 'pending').length, warn: reports.some(r => r.status === 'pending') },
    { id: 'moderation', labelKey: 'tabs.moderation', icon: ShieldIcon, count: analyticsData.floodDetection.length, warn: analyticsData.floodDetection.length > 0 },
  ];

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const roomTypes = [
    { key: 'public', label: t('editRoom.types.public') },
    { key: 'private', label: t('editRoom.types.private') },
    { key: 'daily', label: t('editRoom.types.daily') },
  ];

  return (
    <div className="min-h-screen py-6 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>🛡 {t('title')}</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{t('subtitle')}</p>
          </div>
          <button onClick={fetchAll} disabled={loading}
            className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)' }}>
            <CircleNotchIcon size={13} className={loading ? 'animate-spin' : ''} /> {t('refresh')}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-6 flex-wrap">
          {TABS.map(tb => (
            <button key={tb.id} onClick={() => setTab(tb.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors relative"
              style={{ background: tab === tb.id ? 'var(--primary)' : 'var(--surface)', color: tab === tb.id ? '#fff' : 'var(--text2)', border: `1px solid ${tab === tb.id ? 'var(--primary)' : 'var(--border)'}` }}>
              <tb.icon size={14} />
              {t(tb.labelKey as any)}
              {tb.count !== undefined && tb.count > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                  style={{ background: tb.warn ? '#ef4444' : tab === tb.id ? 'rgba(255,255,255,0.2)' : 'var(--surface2)', color: tb.warn ? '#fff' : 'inherit' }}>
                  {tb.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { labelKey: 'overview.users', value: stats.users, icon: UsersIcon, color: '#6C4DE6' },
                { labelKey: 'overview.rooms', value: stats.rooms, icon: HashIcon, color: '#10b981' },
                { labelKey: 'overview.messages', value: stats.messages, icon: ChatCircleIcon, color: '#F56200' },
                { labelKey: 'overview.reports', value: reports.filter(r => r.status === 'pending').length, icon: FlagIcon, color: '#ef4444' },
              ].map((s, i) => (
                <div key={i} className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${s.color}20` }}>
                      <s.icon size={16} style={{ color: s.color }} />
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text3)' }}>{t(s.labelKey as any)}</span>
                  </div>
                  <p className="text-3xl font-bold" style={{ color: 'var(--text)' }}>{Number(s.value).toLocaleString(locale)}</p>
                </div>
              ))}
            </div>

            {/* Flood Detection Warning */}
            {analyticsData.floodDetection.length > 0 && (
              <div className="mb-6 p-4 rounded-2xl" style={{ background: '#ef444420', border: '1px solid #ef4444' }}>
                <div className="flex items-center gap-2 mb-2">
                  <WarningIcon size={16} style={{ color: '#ef4444' }} />
                  <span className="font-bold" style={{ color: '#ef4444' }}>⚠️ {t('moderation.floodTitle')}</span>
                </div>
                <p className="text-sm" style={{ color: '#ef4444' }}>
                  {t('moderation.floodSuspicious', { count: analyticsData.floodDetection.length })}
                </p>
                <div className="mt-2 space-y-1">
                  {analyticsData.floodDetection.slice(0, 5).map((f, idx) => (
                    <div key={idx} className="text-xs" style={{ color: '#ef4444' }}>
                      • {f.name} {t('moderation.floodRoomStat', { room: f.room_name, count: f.recent_messages })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Users */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <h3 className="font-bold mb-3" style={{ color: 'var(--text)' }}>👥 {t('overview.topUsersTitle')}</h3>
                <div className="space-y-2">
                  {analyticsData.topUsers.slice(0, 10).map((u, idx) => (
                    <div key={u.id} className="flex items-center gap-2 text-xs">
                      <span className="font-bold px-1.5 py-0.5 rounded" style={{ background: 'var(--primary)', color: '#fff' }}>{idx + 1}</span>
                      <span style={{ color: 'var(--text)' }}>{u.name}</span>
                      <span className="ml-auto font-semibold" style={{ color: 'var(--primary-text)' }}>{t('overview.msgsShort', { count: u.message_count })}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Users Timeline */}
              <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <h3 className="font-bold mb-3" style={{ color: 'var(--text)' }}>📈 {t('overview.activeUsersTitle')}</h3>
                <div className="space-y-2">
                  {[
                    { label: t('overview.period24h'), key: '24h' },
                    { label: t('overview.period7d'), key: '7d' },
                    { label: t('overview.period30d'), key: '30d' },
                  ].map(period => (
                    <div key={period.key} className="flex items-center justify-between text-xs">
                      <span style={{ color: 'var(--text2)' }}>{period.label}</span>
                      <span className="font-bold" style={{ color: 'var(--primary-text)' }}>
                        {t('overview.usersCount', { count: analyticsData.activeUsersTimeline[period.key] || 0 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Messages per Room */}
            <div className="p-5 rounded-2xl mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="font-bold mb-3" style={{ color: 'var(--text)' }}>📊 {t('overview.messagesPerRoomTitle')}</h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {analyticsData.messagesPerRoom.slice(0, 15).map(r => {
                  const maxMsg = Math.max(...analyticsData.messagesPerRoom.map(rm => rm.message_count), 1);
                  const pct = (r.message_count / maxMsg) * 100;
                  return (
                    <div key={r.id}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span style={{ color: 'var(--text2)' }}>{r.name}</span>
                        <span style={{ color: 'var(--primary-text)' }}>{t('overview.msgsShort', { count: r.message_count })}</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface2)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--primary)' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Language Distribution */}
            <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="font-bold mb-4" style={{ color: 'var(--text)' }}>🌐 {t('overview.languageDistributionTitle')}</h3>
              {analyticsData.languageStats.length > 0 ? analyticsData.languageStats.map(lang => {
                const maxMsg = Math.max(...analyticsData.languageStats.map(l => l.message_count), 1);
                const pct = (lang.message_count / maxMsg) * 100;
                return (
                  <div key={lang.language} className="mb-3">
                    <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text2)' }}>
                      <span>{LANG_FLAGS[lang.language] || '🌐'} {lang.language || t('overview.noLang')}</span>
                      <span>{t('overview.messagesPct', { count: lang.message_count, pct: Math.round(pct) })}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface2)' }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--primary)' }} />
                    </div>
                  </div>
                );
              }) : <p style={{ color: 'var(--text3)' }} className="text-xs">{t('overview.noData')}</p>}
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div>
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <MagnifyingGlassIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('users.search')}
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }} />
              </div>
            </div>
            <div className="space-y-2">
              {filteredUsers.map(u => (
                <div key={u.id} className="flex items-center gap-3 p-4 rounded-2xl"
                  style={{ background: 'var(--surface)', border: `1px solid ${u.banned_at ? '#ef444440' : 'var(--border)'}` }}>
                  <Avatar name={u.name} image={u.image} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{u.name}</p>
                      {!!u.isAdmin && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: 'rgba(108,77,230,0.15)', color: '#6C4DE6' }}>{t('users.admin')}</span>}
                      {u.banned_at && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>{t('users.banned')}</span>}
                      {u.level && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: `${LEVEL_COLORS[u.level] || '#666'}20`, color: LEVEL_COLORS[u.level] || '#666' }}>{u.level}</span>}
                    </div>
                    <p className="text-xs truncate" style={{ color: 'var(--text3)' }}>{u.email}</p>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => setEditUser(u)} title={t('users.edit')} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--surface2)' }}><NotePencilIcon size={13} style={{ color: 'var(--text2)' }} /></button>
                    <button onClick={() => toggleAdmin(u)} title={t('users.toggleAdmin')} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--surface2)' }}>
                      {u.isAdmin ? <ShieldSlashIcon size={13} style={{ color: '#f59e0b' }} /> : <ShieldIcon size={13} style={{ color: '#6C4DE6' }} />}
                    </button>
                    <button onClick={() => banUser(u)} title={u.banned_at ? t('users.unban') : t('users.ban')} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--surface2)' }}>
                      <WarningIcon size={13} style={{ color: u.banned_at ? '#10b981' : '#ef4444' }} />
                    </button>
                    <button onClick={() => deleteUser(u.id)} title={t('users.delete')} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--surface2)' }}><TrashIcon size={13} style={{ color: '#ef4444' }} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ROOMS */}
        {tab === 'rooms' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map(r => (
              <div key={r.id} className="p-4 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{LANG_FLAGS[r.language] || '🌐'}</span>
                    <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{r.name}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditRoom(r)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--surface2)' }}><NotePencilIcon size={12} style={{ color: 'var(--text2)' }} /></button>
                    <button onClick={() => deleteRoom(r.id)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--surface2)' }}><TrashIcon size={12} style={{ color: '#ef4444' }} /></button>
                  </div>
                </div>
                <div className="flex gap-1.5 flex-wrap text-[10px] mb-2">
                  {r.level && <span className="px-1.5 py-0.5 rounded font-bold" style={{ background: `${LEVEL_COLORS[r.level] || '#666'}20`, color: LEVEL_COLORS[r.level] || '#666' }}>{r.level}</span>}
                  {r.type && <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--surface2)', color: 'var(--text3)' }}>{roomTypes.find(rt => rt.key === r.type)?.label || r.type}</span>}
                  <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--surface2)', color: 'var(--text3)' }}>{t('rooms.msgs', { count: r.message_count })}</span>
                </div>
                {r.description && <p className="text-xs" style={{ color: 'var(--text3)' }}>{r.description}</p>}
                {r.daily_prompt && <p className="text-xs mt-1 italic" style={{ color: 'var(--primary-text)' }}>✨ {r.daily_prompt}</p>}
              </div>
            ))}
          </div>
        )}

        {/* MESSAGES */}
        {tab === 'messages' && (
          <div className="space-y-2">
            {messages.map(m => (
              <div key={m.id} className="p-3 rounded-xl flex gap-3 text-sm" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <span className="font-semibold text-xs flex-shrink-0" style={{ color: 'var(--primary-text)' }}>{m.username}</span>
                <span className="flex-1 min-w-0 break-words" style={{ color: 'var(--text)' }}>{m.content}</span>
                {m.flagged && <span className="self-start text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-[#ef4444]/15 text-[#dc2626] dark:text-[#f87171]">{t('messages.flagged')}</span>}
                <span className="text-xs flex-shrink-0" style={{ color: 'var(--text3)' }}>#{m.room_name}</span>
                <span className="text-xs flex-shrink-0" style={{ color: 'var(--text3)' }}>
                  {new Date(m.sent_at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 && (
              <div className="text-center py-12" style={{ color: 'var(--text3)' }}>
                <CheckCircleIcon size={40} className="mx-auto mb-2" />
                {t('reports.empty')}
              </div>
            )}
            {reports.map(r => (
              <div key={r.id} className="p-4 rounded-2xl" style={{ background: 'var(--surface)', border: `1px solid ${r.status === 'pending' ? '#ef444430' : 'var(--border)'}` }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: r.status === 'pending' ? '#ef444420' : '#10b98120', color: r.status === 'pending' ? '#ef4444' : '#10b981' }}>{r.status}</span>
                      <span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{r.reason}</span>
                    </div>
                    <p className="text-xs mb-1.5 p-2 rounded-lg break-words" style={{ background: 'var(--surface2)', color: 'var(--text2)' }}>{r.message_id === null ? t('reports.profile') : r.voice && !r.message_deleted ? <VoiceNote src={`/api/messages/${r.message_id}/voice`} seconds={r.voice} /> : r.message_content}</p>
                    <div className="text-[11px] flex flex-wrap gap-3" style={{ color: 'var(--text3)' }}>
                      <span>{t('reports.by')} <strong style={{ color: 'var(--text2)' }}>{r.reporter_name}</strong></span>
                      <span>{t('reports.author')} <strong style={{ color: 'var(--text)' }}>{r.author_name}</strong></span>
                      <span>{new Date(r.created_at).toLocaleDateString(locale)}</span>
                    </div>
                  </div>
                  {r.status === 'pending' && (
                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                      {r.message_id !== null && !r.message_deleted && <button onClick={() => deleteReported(r)} className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-[#ef4444]/15 text-[#dc2626] dark:text-[#f87171]">{t('reports.deleteMessage')}</button>}
                      <button onClick={() => resolveReport(r.id, 'resolved')} className="text-xs px-3 py-1.5 rounded-lg font-semibold" style={{ background: '#10b98120', color: '#10b981' }}>{t('reports.resolve')}</button>
                      <button onClick={() => resolveReport(r.id, 'dismissed')} className="text-xs px-3 py-1.5 rounded-lg" style={{ background: 'var(--surface2)', color: 'var(--text3)' }}>{t('reports.dismiss')}</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODERATION */}
        {tab === 'moderation' && (
          <div className="space-y-6">
            {/* Flood Detection */}
            <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 mb-4">
                <WarningIcon size={18} style={{ color: '#ef4444' }} />
                <h3 className="font-bold" style={{ color: 'var(--text)' }}>🚨 {t('moderation.floodTitle')}</h3>
                {analyticsData.floodDetection.length > 0 && (
                  <span className="ml-auto text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: '#ef444420', color: '#ef4444' }}>
                    {t('moderation.suspiciousCount', { count: analyticsData.floodDetection.length })}
                  </span>
                )}
              </div>
              {analyticsData.floodDetection.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text3)' }}>✅ {t('moderation.noSpam')}</p>
              ) : (
                <div className="space-y-2">
                  {analyticsData.floodDetection.map((f, idx) => (
                    <div key={idx} className="p-3 rounded-xl" style={{ background: 'var(--surface2)', border: '1px solid #ef444430' }}>
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <div>
                          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{f.name}</p>
                          <p className="text-xs" style={{ color: 'var(--text3)' }}>
                            #{f.room_name} • {t('moderation.messagesIn5Min', { count: f.recent_messages })}
                          </p>
                        </div>
                        <div className="flex gap-1.5 flex-shrink-0">
                          <button onClick={() => reviewFloodUser(f.id)} className="text-xs px-2.5 py-1 rounded-lg font-semibold" style={{ background: '#f59e0b20', color: '#f59e0b' }}>
                            {t('moderation.review')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Audit Log */}
            <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="font-bold mb-4" style={{ color: 'var(--text)' }}>📋 {t('moderation.auditLogTitle')}</h3>
              {analyticsData.auditLog.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text3)' }}>{t('moderation.noAudit')}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        <th className="px-3 py-2 text-left" style={{ color: 'var(--text3)' }}>{t('moderation.table.moderator')}</th>
                        <th className="px-3 py-2 text-left" style={{ color: 'var(--text3)' }}>{t('moderation.table.action')}</th>
                        <th className="px-3 py-2 text-left" style={{ color: 'var(--text3)' }}>{t('moderation.table.user')}</th>
                        <th className="px-3 py-2 text-left" style={{ color: 'var(--text3)' }}>{t('moderation.table.room')}</th>
                        <th className="px-3 py-2 text-left" style={{ color: 'var(--text3)' }}>{t('moderation.table.date')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData.auditLog.map((log, idx) => {
                        const actionColors: Record<string, string> = {
                          'ban': '#ef4444',
                          'unban': '#10b981',
                          'pin': '#8b5cf6',
                          'mention': '#3b82f6',
                          'warn': '#f59e0b',
                        };
                        const actionColor = actionColors[log.action] || 'var(--text3)';
                        return (
                          <tr key={idx} style={{ borderTop: '1px solid var(--border)' }}>
                            <td className="px-3 py-2" style={{ color: 'var(--text)' }}>{log.mod_name}</td>
                            <td className="px-3 py-2">
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold" style={{ background: `${actionColor}20`, color: actionColor }}>
                                {log.action}
                              </span>
                            </td>
                            <td className="px-3 py-2" style={{ color: 'var(--text2)' }}>{log.target_name}</td>
                            <td className="px-3 py-2" style={{ color: 'var(--text3)' }}>{log.room_name || '-'}</td>
                            <td className="px-3 py-2" style={{ color: 'var(--text3)' }}>
                              {new Date(log.created_at).toLocaleDateString(locale)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Banned Words Manager */}
            <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="font-bold mb-4" style={{ color: 'var(--text)' }}>⛔ {t('moderation.bannedWordsTitle')}</h3>
              <form onSubmit={addBannedWord} className="flex gap-2 mb-4">
                <input name="word" required minLength={2} maxLength={50} aria-label={t('moderation.bannedWordPlaceholder')} placeholder={t('moderation.bannedWordPlaceholder')}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl text-sm outline-none bg-[var(--surface2)] border border-[var(--border)]" />
                <button className="px-4 py-2 rounded-xl font-semibold text-white text-sm bg-[var(--primary)]">{t('moderation.addWordButton')}</button>
              </form>
              <p className="flex flex-wrap gap-1.5 mb-3">{analyticsData.bannedWords.map(word => <span key={word} className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface2)]">{word}</span>)}</p>
              <p className="text-xs" style={{ color: 'var(--text3)' }}>{t('moderation.bannedWordsHelp')}</p>
            </div>

            {/* Announcement */}
            <form onSubmit={announce} className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
              <h3 className="font-bold mb-4">📣 {t('announcement.title')}</h3>
              <div className="flex flex-wrap gap-2 mb-3">
                <input name="message" maxLength={500} aria-label={t('announcement.title')} placeholder={t('announcement.placeholder')}
                  className="flex-1 min-w-60 px-3 py-2 rounded-xl text-sm outline-none bg-[var(--surface2)] border border-[var(--border)]" />
                <select name="type" aria-label={t('announcement.type')} className="px-3 py-2 rounded-xl text-sm bg-[var(--surface2)] border border-[var(--border)]">
                  {(['info', 'success', 'warning', 'error'] as const).map(type => <option key={type} value={type}>{t(`announcement.types.${type}`)}</option>)}
                </select>
                <button className="px-4 py-2 rounded-xl font-semibold text-white text-sm bg-[var(--primary)]">{t('announcement.publish')}</button>
              </div>
              <p className="text-xs text-[var(--text3)]">{t('announcement.help')}</p>
            </form>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editUser && (
        <Modal title={t('editUser.title')} closeLabel={t('close')} onClose={() => setEditUser(null)} className="max-w-md">
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t('editUser.image')}</label>
                <div className="flex items-center gap-3 mb-2">
                  <Avatar name={editUser.name} image={editUser.image} size={48} />
                  <label className="text-xs px-3 py-2 rounded-xl cursor-pointer" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text2)' }}>
                    {t('editUser.imageUpload')}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => handleUserImageFile(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
              {([
                { labelKey: 'editUser.name', key: 'name', type: 'text' },
                { labelKey: 'editUser.bio', key: 'bio', type: 'text' },
                { labelKey: 'editUser.country', key: 'country', type: 'text' },
                { labelKey: 'editUser.nativeLang', key: 'nativelang', type: 'text' },
                { labelKey: 'editUser.targetLang', key: 'targetLang', type: 'text' },
              ] as const).map(f => (
                <div key={f.key}>
                  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t(f.labelKey as any)}</label>
                  <input type={f.type} value={(editUser as any)[f.key] || ''} onChange={e => setEditUser(p => ({ ...p!, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t('editUser.level')}</label>
                <select value={editUser.level || 'A1'} onChange={e => setEditUser(p => ({ ...p!, level: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                  {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <button onClick={saveEditUser} className="w-full mt-4 py-2.5 rounded-xl font-semibold text-white text-sm" style={{ background: 'var(--primary)' }}>{t('editUser.save')}</button>
        </Modal>
      )}

      {/* Edit Room Modal */}
      {editRoom && (
        <Modal title={t('editRoom.title')} closeLabel={t('close')} onClose={() => setEditRoom(null)} className="max-w-md">
            <div className="space-y-3">
              {([
                { labelKey: 'editRoom.name', key: 'name' },
                { labelKey: 'editRoom.description', key: 'description' },
                { labelKey: 'editRoom.prompt', key: 'daily_prompt' },
              ] as const).map(f => (
                <div key={f.key}>
                  <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t(f.labelKey as any)}</label>
                  <input value={(editRoom as any)[f.key] || ''} onChange={e => setEditRoom(p => ({ ...p!, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t('editRoom.language')}</label>
                <select value={editRoom.language || ''} onChange={e => setEditRoom(p => ({ ...p!, language: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                  <option value="">{t('editRoom.noLanguage')}</option>
                  <option value="es">{t('editRoom.languages.es')}</option>
                  <option value="en">{t('editRoom.languages.en')}</option>
                  <option value="pt">{t('editRoom.languages.pt')}</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t('editRoom.level')}</label>
                <select value={editRoom.level || ''} onChange={e => setEditRoom(p => ({ ...p!, level: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                  <option value="">{t('editRoom.noLevel')}</option>
                  {['A1-A2', 'B1-B2', 'C1-C2'].map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--text2)' }}>{t('editRoom.type')}</label>
                <select value={editRoom.type || 'public'} onChange={e => setEditRoom(p => ({ ...p!, type: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                  {roomTypes.map(rt => <option key={rt.key} value={rt.key}>{rt.label}</option>)}
                </select>
              </div>
            </div>
            <button onClick={saveEditRoom} className="w-full mt-4 py-2.5 rounded-xl font-semibold text-white text-sm" style={{ background: 'var(--primary)' }}>{t('editRoom.save')}</button>
        </Modal>
      )}
    </div>
  );
}