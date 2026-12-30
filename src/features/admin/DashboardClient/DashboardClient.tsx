'use client'

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowsClockwiseIcon, ChartBarIcon, ChatCircleIcon, CircleNotchIcon, FlagIcon, HashIcon, LockOpenIcon,
  MagnifyingGlassIcon, NotePencilIcon, ProhibitIcon, ShieldIcon, ShieldSlashIcon, TrashIcon, UsersIcon,
} from '@phosphor-icons/react';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import { ask } from '@/components/ui/ask';
import Avatar from '@/components/ui/avatar';
import Field from '@/components/ui/field';
import Flag, { LANGUAGES } from '@/components/ui/flag';
import Modal from '@/components/ui/modal';
import { Tab as TabButton, TabPanel, Tabs } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api/client';
import { useApi } from '@/lib/hooks/use-api';
import { useSession } from '@/lib/session';
import { socket } from '@/lib/socket';
import { toast } from '@/lib/toast';
import EditUserModal, { type User } from './EditUserModal';
import ModerationTab from './ModerationTab';
import OverviewTab from './OverviewTab';
import ReportsTab, { type Report } from './ReportsTab';

interface Room { id: number; is_direct: boolean; name: string; language: string; level: string; type: string; description: string; daily_prompt: string; message_count: number }

const TABS = [
  ['overview', ChartBarIcon], ['reports', FlagIcon], ['users', UsersIcon], ['rooms', HashIcon], ['messages', ChatCircleIcon], ['moderation', ShieldIcon],
] as const;
type Tab = (typeof TABS)[number][0];
const USER_KINDS = ['all', 'new', 'admins', 'banned'] as const;

/** Does something with the API and reads everything again; true when it worked. */
export type Act = (path: string, method: string, body?: object, message?: string) => Promise<boolean>;

interface RecentMessage { id: number; username: string; content: string; sent_at: string; flagged: boolean; room_name: string }
export interface Analytics {
  topUsers: { id: number; name: string; message_count: number }[];
  messagesPerRoom: { id: number; name: string; message_count: number }[];
  activeUsersTimeline: Record<string, number>;
  languageStats: { language: string; message_count: number }[];
  floodDetection: { id: number; name: string; room_name: string; recent_messages: number }[];
  auditLog: { id: number; mod_name: string; action: string; target_name: string | null; room_name: string | null; created_at: string }[];
  bannedWords: string[];
}

const Loading = () => <CircleNotchIcon size={32} className="animate-spin mx-auto my-16 text-[var(--primary-text)]" />;

export default function DashboardClient() {
  const { data: session } = useSession();
  const t = useTranslations('Dashboard');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  // The tab is in the address, so a notification can open the reports
  const wanted = useSearchParams().get('tab');
  const tab: Tab = TABS.find(([id]) => id === wanted)?.[0] ?? 'overview';
  const setTab = (id: Tab) => window.history.replaceState(null, '', `?tab=${id}`);
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<(typeof USER_KINDS)[number]>('all');
  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editRoom, setEditRoom] = useState<Room | null>(null);

  const admin = !!session?.user.isAdmin;
  const from = (path: string) => (admin ? path : null);
  const usersApi = useApi<User[]>(from(`/api/getusers?${new URLSearchParams({ search, kind })}`));
  const roomsApi = useApi<Room[]>(from('/api/rooms?all=true'));
  const statsApi = useApi<{ users: number; rooms: number; messages: number }>(from('/api/stats'));
  const reportsApi = useApi<Report[]>(from('/api/reports'));
  const analyticsApi = useApi<Analytics>(from('/api/analytics'));
  const newUsersApi = useApi<User[]>(from('/api/getusers?kind=new'));
  const messagesApi = useApi<RecentMessage[]>(tab === 'messages' ? from('/api/chats') : null);
  const base = [statsApi, reportsApi, analyticsApi, newUsersApi];
  const fetchAll = () => [...base, usersApi, roomsApi, messagesApi].forEach(api => api.reload());
  useEffect(() => socket.on('notification', (n: { type: string }) => { if (n.type === 'report') reportsApi.reload(); }));

  const rooms = (roomsApi.data ?? []).filter(r => !r.is_direct);
  const pending = reportsApi.data?.filter(r => r.status === 'pending').length ?? 0;
  // What each tab needs before it can show anything
  const needs = { overview: base, reports: [reportsApi], users: [usersApi], rooms: [roomsApi], messages: [messagesApi], moderation: [analyticsApi] }[tab];
  const failed = needs.some(api => api.error);
  const ready = needs.every(api => api.data);

  const act: Act = async (path, method, body, message) => {
    const res = await apiFetch(path, { method, body: body && JSON.stringify(body) }).catch(() => null);
    if (!res?.ok) {
      toast.error(t('toast.error'));
      return false;
    }
    if (message) toast.success(message);
    fetchAll();
    return true;
  };

  const deleteUser = async ({ id, name }: User) => {
    if (await ask({ title: t('users.deleteTitle'), text: t('users.deleteConfirm', { name }), action: t('users.delete'), danger: true })) act(`/api/deleteuser/${id}`, 'DELETE', undefined, t('toast.deleted'));
  };
  const toggleAdmin = async ({ id, name, isAdmin }: User) => {
    const action = t(isAdmin ? 'users.removeAdmin' : 'users.makeAdmin');
    if (await ask({ title: action, text: t(isAdmin ? 'users.removeAdminConfirm' : 'users.makeAdminConfirm', { name }), action, danger: isAdmin })) act(`/api/users/${id}/admin`, 'PATCH', { isAdmin: !isAdmin }, t('toast.updated'));
  };
  const banUser = async ({ id, name, banned_at }: User) => {
    if (banned_at || await ask({ title: t('users.ban'), text: t('reports.banConfirm', { name }), action: t('users.ban'), danger: true })) act(`/api/users/${id}/ban`, 'PATCH', { ban: !banned_at }, t(banned_at ? 'toast.unbanned' : 'toast.banned'));
  };
  const deleteRoom = async ({ id, name }: Room) => {
    if (await ask({ title: t('rooms.deleteConfirm', { name }), text: t('rooms.deleteText'), action: t('rooms.delete'), danger: true })) act(`/api/rooms/${id}`, 'DELETE', undefined, t('toast.roomDeleted'));
  };
  const openUser = async (id: number) => {
    const res = await apiFetch(`/api/users/${id}`).catch(() => null);
    const user = res?.ok ? await res.json() : null;
    if (user?.email) setEditUser(user);
    else toast.error(t('toast.error')); // the account no longer exists
  };

  if (!session) return <Loading />;
  if (!admin) return null; // the page itself sends everybody else home

  const count = (id: Tab) => ({ reports: pending, moderation: analyticsApi.data?.floodDetection.length ?? 0 } as Partial<Record<Tab, number>>)[id];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{t('title')}</h1>
          <p className="mt-1 text-[var(--text2)]">{t('subtitle')}</p>
        </div>
        <button onClick={fetchAll} className="btn btn-quiet"><ArrowsClockwiseIcon size={16} /> {t('refresh')}</button>
      </div>

      <Tabs label={t('title')} className="mb-6">
        {TABS.map(([id, Icon]) => (
          <TabButton key={id} name={id} selected={tab === id} onSelect={() => setTab(id)}>
            <Icon size={16} /> {t(`tabs.${id}`)} {!!count(id) && <span className="tag tone-danger">{count(id)}</span>}
          </TabButton>
        ))}
      </Tabs>

      <TabPanel name={tab}>
        {tab === 'users' && (
          <div className="flex flex-col gap-3 mb-4">
            <label className="relative block">
              <MagnifyingGlassIcon size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
              <input type="search" value={typed} onChange={e => setTyped(e.target.value)} placeholder={t('users.search')} aria-label={t('users.search')} className="input pl-10 bg-[var(--surface)]" />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('users.show')}>
              {USER_KINDS.map(k => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className="chip">{t(`users.kinds.${k}`)}</button>)}
            </div>
          </div>
        )}
        {failed ? (
          <div role="alert" className="panel py-12 px-4 text-center">
            <p className="mb-4 text-[var(--text2)]">{t('loadError')}</p>
            <button onClick={fetchAll} className="btn btn-primary">{t('retry')}</button>
          </div>
        ) : !ready ? <Loading /> : <>
          {tab === 'overview' && <OverviewTab stats={statsApi.data!} pending={pending} newUsers={newUsersApi.data!} analytics={analyticsApi.data!} onUser={openUser} onReports={() => setTab('reports')} />}
          {tab === 'reports' && <ReportsTab reports={reportsApi.data!} act={act} onEditUser={openUser} />}
          {tab === 'moderation' && <ModerationTab analytics={analyticsApi.data!} act={act} />}

          {tab === 'users' && (usersApi.data!.length === 0 ? <p role="status" className="py-12 text-center text-[var(--text2)]">{t('users.none')}</p> : (
            <ul className="panel divide-y divide-[var(--border)]">
              {usersApi.data!.map(u => (
                <li key={u.id} className="flex flex-wrap items-center gap-3 p-4">
                  <Avatar id={u.id} name={u.name} image={u.image} size={40} />
                  <div className="flex-1 min-w-48 text-sm break-words">
                    <p className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold min-w-0">{u.name}</span>
                      {u.isAdmin && <span className="tag tone-primary">{t('users.admin')}</span>}
                      {u.banned_at && <span className="tag tone-danger">{t('users.banned')}</span>}
                      {u.level && <span className="tag">{u.level}</span>}
                    </p>
                    <p className="text-[var(--text2)]">{u.email}</p>
                    <p className="text-[var(--text3)]">{t('users.dates', { joined: format.dateTime(new Date(u.created_at), { dateStyle: 'medium' }), seen: format.relativeTime(new Date(u.last_active), now) })}</p>
                  </div>
                  <div className="flex gap-1">
                    {([
                      [t('users.edit'), () => setEditUser(u), NotePencilIcon, ''],
                      [t(u.isAdmin ? 'users.removeAdmin' : 'users.makeAdmin'), () => toggleAdmin(u), u.isAdmin ? ShieldSlashIcon : ShieldIcon, ''],
                      [t(u.banned_at ? 'users.unban' : 'users.ban'), () => banUser(u), u.banned_at ? LockOpenIcon : ProhibitIcon, u.banned_at ? 'text-[var(--success)]' : 'text-[var(--danger)]'],
                      [t('users.delete'), () => deleteUser(u), TrashIcon, 'text-[var(--danger)]'],
                    ] as const).map(([label, onClick, Icon, tone]) => (
                      <button key={label} onClick={onClick} title={label} aria-label={`${label}: ${u.name}`} className={`btn btn-icon hover:bg-[var(--surface2)] ${tone}`}><Icon size={18} /></button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          ))}

          {tab === 'rooms' && (
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {rooms.map(r => (
                <li key={r.id} className="panel p-4 text-sm break-words">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className="flex items-center gap-2 min-w-0 text-base font-bold pt-1"><Flag code={r.language} /> <span className="min-w-0">{r.name}</span></h2>
                    <span className="flex flex-shrink-0">
                      <button onClick={() => setEditRoom(r)} title={t('editRoom.title')} aria-label={`${t('editRoom.title')}: ${r.name}`} className="btn btn-icon hover:bg-[var(--surface2)]"><NotePencilIcon size={18} /></button>
                      <button onClick={() => deleteRoom(r)} title={t('rooms.delete')} aria-label={`${t('rooms.delete')}: ${r.name}`} className="btn btn-icon text-[var(--danger)] hover:bg-[var(--surface2)]"><TrashIcon size={18} /></button>
                    </span>
                  </div>
                  <p className="flex flex-wrap gap-1.5 mb-2">
                    {r.level && <span className="tag tone-primary">{r.level}</span>}
                    <span className="tag">{t(r.type === 'private' ? 'editRoom.types.private' : 'editRoom.types.public')}</span>
                    <span className="tag">{t('rooms.msgs', { count: r.message_count })}</span>
                  </p>
                  {r.description && <p className="text-[var(--text2)]">{r.description}</p>}
                  {r.daily_prompt && <p className="mt-1 italic text-[var(--primary-text)]">{r.daily_prompt}</p>}
                </li>
              ))}
            </ul>
          )}

          {tab === 'messages' && (messagesApi.data!.length === 0 ? <p className="py-12 text-center text-[var(--text2)]">{t('overview.noData')}</p> : (
            <ul className="panel divide-y divide-[var(--border)]">
              {messagesApi.data!.map(m => (
                <li key={m.id} className="px-4 py-3 text-sm break-words">
                  <p className="flex flex-wrap items-center gap-x-2 text-[var(--text2)]">
                    <span className="font-semibold text-[var(--text)]">{m.username}</span><span>{m.room_name}</span><span>{format.dateTime(new Date(m.sent_at), { dateStyle: 'short', timeStyle: 'short' })}</span>
                    {m.flagged && <span className="tag tone-danger">{t('messages.flagged')}</span>}
                  </p>
                  <p>{m.content}</p>
                </li>
              ))}
            </ul>
          ))}
        </>}
      </TabPanel>

      {editUser && <EditUserModal key={editUser.id} user={editUser} onClose={() => setEditUser(null)} onSave={changes => act('/api/updateuser', 'PUT', { id: editUser.id, ...changes }, t('toast.updated'))} onBirthDate={birth_date => act(`/api/users/${editUser.id}/birth-date`, 'PATCH', { birth_date }, t('toast.updated'))} />}
      {editRoom && <EditRoom key={editRoom.id} room={editRoom} onClose={() => setEditRoom(null)} onSave={changes => act(`/api/rooms/${editRoom.id}`, 'PATCH', changes, t('toast.roomUpdated'))} />}
    </div>
  );
}

function EditRoom({ room, onSave, onClose }: { room: Room; onSave: (changes: object) => Promise<boolean>; onClose: () => void }) {
  const t = useTranslations('Dashboard');
  const tl = useTranslations('Languages');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await onSave(Object.fromEntries(new FormData(e.currentTarget)))) onClose();
  };
  return (
    <Modal title={t('editRoom.title')} closeLabel={t('close')} onClose={onClose} className="max-w-md">
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('editRoom.name')} name="name" required maxLength={60} defaultValue={room.name} />
        <Field label={t('editRoom.description')} name="description" maxLength={500} defaultValue={room.description} />
        <Field label={t('editRoom.prompt')} name="daily_prompt" maxLength={300} defaultValue={room.daily_prompt} />
        <div className="grid grid-cols-2 gap-3">
          <label><span className="label">{t('editRoom.language')}</span>
            <select name="language" defaultValue={room.language} className="input"><option value="">{t('editRoom.noLanguage')}</option>{LANGUAGES.map(l => <option key={l} value={l}>{tl(l)}</option>)}</select>
          </label>
          <label><span className="label">{t('editRoom.level')}</span>
            <select name="level" defaultValue={room.level} className="input"><option value="">{t('editRoom.noLevel')}</option>{[...new Set(['A1-A2', 'B1-B2', 'C1-C2', room.level])].filter(Boolean).map(l => <option key={l}>{l}</option>)}</select>
          </label>
        </div>
        <label className="block"><span className="label">{t('editRoom.type')}</span>
          <select name="type" defaultValue={room.type || 'public'} disabled={room.type === 'private'} aria-describedby="room-type-help" className="input">{(['public', 'private'] as const).map(type => <option key={type} value={type}>{t(`editRoom.types.${type}`)}</option>)}</select>
          {room.type === 'private' && <span id="room-type-help" className="block mt-1 text-sm text-[var(--text2)]">{t('editRoom.staysPrivate')}</span>}
        </label>
        <button className="btn btn-primary w-full">{t('editRoom.save')}</button>
      </form>
    </Modal>
  );
}
