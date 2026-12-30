import { useEffect, useRef, useState } from 'react';
import { ChatCircleIcon, PaperPlaneTiltIcon, XIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import Avatar from '@/components/ui/avatar';
import { useRoom } from '@/features/chat/useRoom';
import { Link } from '@/i18n/routing';
import { LANG_FLAGS } from '@/lib/constants/chat';
import type { ChatRoom } from '@/lib/types/chat';
import type { SessionUser } from '@/lib/types/user';

export default function MiniChat({ rooms, me }: { rooms: ChatRoom[]; me?: SessionUser }) {
  const t = useTranslations('HomePage');
  const [open, setOpen] = useState(false);
  const [room, setRoom] = useState<ChatRoom | null>(null);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} title={t('miniChat.title')} aria-label={t('miniChat.title')}
        className="rise fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center bg-[var(--primary)] text-white">
        <ChatCircleIcon size={24} />
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-green-400" />
      </button>
    );
  }
  return (
    <section aria-label={t('miniChat.title')} className="rise fixed bottom-6 right-6 z-40 w-72 sm:w-80 max-h-[420px] rounded-2xl overflow-hidden shadow-2xl flex flex-col bg-[var(--surface)] border border-[var(--border)]">
      <div className="px-4 py-3 flex items-center gap-2 bg-[var(--primary)] text-white">
        <h2 className="font-bold text-sm flex-1">{t('miniChat.title')}</h2>
        {me && rooms.slice(0, 3).map(r => (
          <button key={r.id} onClick={() => setRoom(r)} aria-pressed={room?.id === r.id} title={r.name}
            className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-white/20 aria-pressed:bg-white aria-pressed:text-[#130F54]">
            {LANG_FLAGS[r.language] ?? '#'} {r.name.slice(0, 3)}
          </button>
        ))}
        <button onClick={() => setOpen(false)} aria-label={t('miniChat.close')} className="w-6 h-6 rounded-full flex items-center justify-center bg-white/20"><XIcon size={12} weight="bold" /></button>
      </div>
      {!me ? (
        <div className="text-center p-6">
          <p className="text-sm font-bold mb-1">{t('miniChat.loginTitle')}</p>
          <p className="text-xs mb-3 text-[var(--text3)]">{t('miniChat.loginDesc')}</p>
          <Link href="/login" className="inline-block text-xs px-4 py-2 rounded-xl font-semibold text-white bg-[var(--primary)]">{t('miniChat.loginButton')}</Link>
        </div>
      ) : room ? <MiniRoom key={room.id} room={room} me={me} /> : (
        <p className="text-center text-xs p-8 text-[var(--text3)]">{t('miniChat.selectRoom')}</p>
      )}
    </section>
  );
}

function MiniRoom({ room, me }: { room: ChatRoom; me: SessionUser }) {
  const t = useTranslations('HomePage');
  const { messages, state, send } = useRoom(room.id, me);
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const lastId = messages.at(-1)?.id;

  useEffect(() => { listRef.current?.scrollTo(0, listRef.current.scrollHeight); }, [lastId]);

  return (
    <>
      <div ref={listRef} role="log" className="flex-1 min-h-32 overflow-y-auto p-3 space-y-2">
        {state === 'ready' && messages.length === 0 && <p className="text-center text-xs py-4 text-[var(--text3)]">{t('rooms.openChat')}</p>}
        {messages.map(m => (
          <div key={m.clientTempId ?? m.id} className={`flex gap-2 text-xs ${m.status ? 'opacity-60' : ''}`}>
            <Avatar name={m.username} image={m.userImage} size={20} />
            <p className="min-w-0 break-words"><b className="text-[var(--primary-text)]">{m.username}</b> <span className="text-[var(--text2)]">{m.content}</span></p>
          </div>
        ))}
      </div>
      <form className="flex gap-2 p-2 border-t border-[var(--border)]" onSubmit={e => { e.preventDefault(); if (text.trim()) send(text.trim()); setText(''); }}>
        <input value={text} onChange={e => setText(e.target.value)} maxLength={5000} placeholder={`${t('rooms.join')} #${room.name}...`} aria-label={`${t('rooms.join')} #${room.name}`}
          className="flex-1 min-w-0 text-base sm:text-xs px-2 py-1.5 rounded-lg outline-none bg-[var(--surface2)] border border-[var(--border)] focus:border-[var(--primary)]" />
        <button disabled={!text.trim()} aria-label={t('miniChat.send')} className="px-2 rounded-lg text-white bg-[var(--primary)] disabled:opacity-40"><PaperPlaneTiltIcon size={14} /></button>
      </form>
    </>
  );
}
