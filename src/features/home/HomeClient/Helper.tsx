import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { XIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import type { ChatRoom } from '@/lib/types/chat';
import type { SessionUser } from '@/lib/types/user';
import MiniChat from './MiniChat';

const VISITOR = [
  { id: 'practice', who: 'chica', href: '/register' },
  { id: 'xtudo', who: 'chico', href: '/news/x-tudo' },
  { id: 'resources', who: 'chica', href: '/resources' },
] as const;
const MEMBER = [
  { id: 'room', who: 'chica', href: '/chat' },
  { id: 'quiz', who: 'chico', href: '/quiz' },
  { id: 'talks', who: 'chica', href: '/events' },
] as const;
const HEIGHT = { chica: 476, chico: 448 };

/** The message that was closed last. While it is there, the balloon does not open by itself. */
const CLOSED = 'daisu-helper';

/** One of the characters (on small screens, the mascot) offers things to do. The messages are written beforehand: it is neither a person nor an AI, and must not look like one. */
export default function Helper({ rooms, me }: { rooms: ChatRoom[]; me?: SessionUser }) {
  const t = useTranslations('HomePage.helper');
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const [chat, setChat] = useState(false);
  const character = useRef<HTMLButtonElement>(null);
  const messages = me ? MEMBER : VISITOR;
  const { id, who, href } = messages[index % messages.length];

  useEffect(() => {
    // On a phone the balloon would cover the page, so there it waits for a touch
    if (localStorage.getItem(CLOSED) || !matchMedia('(min-width: 1024px)').matches) return;
    const timer = setTimeout(() => { setOpen(true); setSeen(true); }, 4000);
    return () => clearTimeout(timer);
  }, []);

  const close = () => {
    localStorage.setItem(CLOSED, String(index));
    setOpen(false);
    character.current?.focus({ preventScroll: true });
  };
  const next = () => {
    const last = localStorage.getItem(CLOSED);
    if (seen) setIndex(index + 1);
    else if (last) setIndex((Number(last) || 0) + 1);
    setSeen(true);
    setOpen(true);
  };

  // Sticky and not fixed: it stays above the footer instead of covering it
  return (
    <div className="sticky bottom-0 z-40 h-0">
      {chat && me ? <MiniChat rooms={rooms} me={me} onClose={() => { setChat(false); requestAnimationFrame(() => character.current?.focus({ preventScroll: true })); }} /> : (
        <div className="absolute bottom-0 right-1 sm:right-4 flex flex-row-reverse items-end pointer-events-none" onKeyDown={e => { if (e.key === 'Escape' && open) close(); }}>
          <button ref={character} onClick={open ? close : next} aria-expanded={open} aria-controls="helper-message" aria-label={t('open')}
            className="rise pointer-events-auto flex-shrink-0 w-20 lg:w-40 rounded-t-3xl transition-transform hover:-translate-y-1 motion-reduce:transform-none">
            <Image src={`/brand/${who}.webp`} alt="" width={480} height={HEIGHT[who]} sizes="160px" className="max-lg:hidden w-full h-auto" />
            <Image src="/brand/mascota.webp" alt="" width={403} height={350} sizes="80px" className="lg:hidden w-full h-auto" />
          </button>
          <div id="helper-message" role="status" className="mb-6 lg:mb-14">
            {open && (
              <div className="rise pointer-events-auto relative w-[min(17.25rem,calc(100vw-6.5rem))] p-4 rounded-3xl shadow-2xl bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]">
                <span aria-hidden="true" className="absolute -right-[7px] bottom-6 w-3 h-3 rotate-45 bg-[var(--surface)] border-t border-r border-[var(--border)]" />
                <p className="pr-8 mb-3 font-semibold leading-snug">{t(`${id}.text`)}</p>
                {id === 'room' && rooms.length > 0
                  ? <button onClick={() => { setOpen(false); setChat(true); }} className="btn btn-primary">{t(`${id}.button`)}</button>
                  : <Link href={href} className="btn btn-primary">{t(`${id}.button`)}</Link>}
                <button onClick={close} aria-label={t('close')} className="absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center text-[var(--text2)] hover:bg-[var(--surface2)]"><XIcon size={16} weight="bold" /></button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
