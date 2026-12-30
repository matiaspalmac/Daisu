'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowRightIcon, CaretDownIcon } from '@phosphor-icons/react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { SHOW_PLANS } from '@/lib/constants/routes';
import { Link } from '@/i18n/routing';
import { apiFetch } from '@/lib/api/client';
import { useSession } from '@/lib/session';
import type { ChatRoom } from '@/lib/types/chat';
import ChatDemo from './ChatDemo';
import Helper from './Helper';
import Playground from './Playground';

interface TrendingWord { word: string; count: number; }

const STICKERS = [
  { src: 'hello', w: 491, h: 234, className: 'top-[2%] left-[34%] w-[24%]', rotate: 4 },
  { src: 'ola', w: 387, h: 287, className: 'top-[6%] right-0 w-[17%]', rotate: 8 },
  { src: 'hola', w: 441, h: 224, className: 'bottom-[2%] left-[24%] w-[23%]', rotate: -7 },
  { src: 'omg', w: 478, h: 386, className: 'top-[4%] left-[2%] w-[15%]', rotate: -10 },
  { src: 'smile', w: 337, h: 337, className: 'max-sm:hidden bottom-[4%] right-[4%] w-[13%]', rotate: 10 },
];
const GREETINGS = ['Hola', 'Hello', 'Olá', '¿Qué tal?', 'What’s up?', 'Tudo bem?', '¡Vamos!', 'Let’s talk', 'Bora!'];
const ROOM_COLORS = [['#FFB170', '#130F54'], ['#6C4DE6', '#FFFFFF'], ['#FFC531', '#130F54'], ['#C9B8FF', '#130F54']];
const DISPLAY = { fontFamily: 'var(--font-display)' };

export default function HomeClient() {
  const t = useTranslations('HomePage');
  const locale = useLocale();
  const { data: session } = useSession();
  const signedIn = !!session;
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [words, setWords] = useState<TrendingWord[]>([]);
  const stickerArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!signedIn) return; // these endpoints answer 401 to visitors
    const load = <T,>(path: string, apply: (data: T) => void) =>
      apiFetch(path).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(apply).catch(() => { });
    load<ChatRoom[]>('/api/rooms', data => setRooms(data.filter(r => !r.is_direct).slice(0, 6)));
    load<{ words: TrendingWord[] }>(`/api/trending/words?language=${locale.slice(0, 2)}`, data => setWords(data.words.slice(0, 14)));
  }, [locale, signedIn]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip" style={{ background: 'var(--bg)' }}>
        {/* Hero */}
        <section className="relative px-4 pt-12 pb-24 lg:min-h-[calc(100vh-var(--nav-h)-5rem)] flex items-center">
          <svg aria-hidden="true" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full pointer-events-none" fill="none">
            <defs>
              <linearGradient id="ribbon" x1="0" x2="1">
                <stop stopColor="#FF6B00" />
                <stop offset="0.5" stopColor="#FF5E62" />
                <stop offset="1" stopColor="#6C4DE6" />
              </linearGradient>
            </defs>
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
              d="M-60 90C100 40 100 330 0 430S-40 690 300 650 640 490 720 570 600 730 640 620 1000 510 1180 610 1400 650 1520 430"
              stroke="url(#ribbon)" strokeWidth="44" strokeLinecap="round"
            />
          </svg>

          <div className="relative w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 items-center">
            <div className="text-center lg:text-left">
              <motion.h1
                initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: -3, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 12 }}
                className="sticker-text text-6xl sm:text-8xl font-extrabold uppercase leading-[0.9] mb-8"
              >
                {t('hero.title')}
              </motion.h1>
              <p className="text-lg sm:text-xl font-medium max-w-md mx-auto lg:mx-0 mb-8" style={{ color: 'var(--text)' }}>{t('hero.subtitle')}</p>
              <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                <Link href={signedIn ? '/chat' : '/register'} className="inline-flex items-center gap-3 px-6 sm:px-9 py-5 rounded-2xl font-bold text-lg sm:text-xl text-white bg-[var(--primary)] hover:-translate-y-1 transition-transform">{t('hero.ctaPrimary')} <ArrowRightIcon size={22} weight="bold" className="flex-shrink-0" /></Link>
                {SHOW_PLANS && <Link href="/membership" className="px-7 py-4 rounded-2xl font-bold text-lg text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] hover:-translate-y-1 transition-transform">{t('hero.ctaSecondary')}</Link>}
              </div>
            </div>

            <div ref={stickerArea} className="relative py-14" title={t('hero.drag')} aria-hidden="true">
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                <Image src="/brand/hero.webp" alt="" width={1100} height={516} priority className="w-full h-auto" />
              </motion.div>
              {STICKERS.map((s, i) => (
                <motion.div
                  key={s.src}
                  drag
                  dragConstraints={stickerArea}
                  initial={{ scale: 0, rotate: 0 }}
                  animate={{ scale: 1, rotate: s.rotate }}
                  whileHover={{ scale: 1.12 }}
                  whileDrag={{ scale: 1.2, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.5 + i * 0.12 }}
                  className={`absolute z-10 cursor-grab active:cursor-grabbing ${s.className}`}
                >
                  <Image src={`/brand/stickers/${s.src}.webp`} alt="" width={s.w} height={s.h} sizes="(min-width: 1024px) 160px, 24vw" draggable={false} className="w-full h-auto" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Greetings band */}
        <div aria-hidden="true" className="relative z-10 -rotate-2 scale-x-105 -my-6 py-4 bg-[#FF6B00] text-[#130F54] overflow-hidden">
          <div className="marquee flex w-max text-3xl sm:text-5xl font-extrabold whitespace-nowrap" style={DISPLAY}>
            {[...GREETINGS, ...GREETINGS].map((word, i) => <span key={i} className="px-6 after:content-['✳'] after:ml-12 after:text-2xl after:align-middle">{word}</span>)}
          </div>
        </div>

        <ChatDemo />
        <Playground />

        {/* Rooms */}
        {rooms.length > 0 && (
          <section className="px-4 pb-20 sm:pb-28">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                <h2 className="text-4xl sm:text-6xl font-extrabold leading-[0.95]" style={{ color: 'var(--text)' }}>{t('rooms.title')}</h2>
                <Link href="/chat" className="font-semibold underline underline-offset-4" style={{ color: 'var(--primary-text)' }}>{t('rooms.viewAll')}</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {rooms.map((room, i) => {
                  const [background, color] = ROOM_COLORS[i % ROOM_COLORS.length];
                  return (
                    <motion.div key={room.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ rotate: i % 2 ? 1 : -1, y: -4 }}>
                      <Link href={`/chat?room=${room.id}`} className="flex h-full items-center gap-5 p-7 rounded-[2rem]" style={{ background, color }}>
                        <span className="flex-1 min-w-0">
                          <span className="block text-3xl font-extrabold" style={DISPLAY}>{room.name}</span>
                          {room.description && <span className="block text-sm mt-1">{room.description}</span>}
                        </span>
                        <span className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center bg-white text-[#130F54]"><ArrowRightIcon size={22} weight="bold" /></span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {words.length > 0 && (
                <div className="mt-16">
                  <h3 className="text-2xl font-extrabold mb-5" style={{ ...DISPLAY, color: 'var(--text)' }}>{t('words')}</h3>
                  <div className="flex flex-wrap gap-3">
                    {words.map((w, i) => (
                      <motion.span key={w.word} whileHover={{ scale: 1.15, rotate: i % 2 ? 4 : -4 }} className="px-5 py-2.5 rounded-full text-lg font-bold bg-[var(--surface)] border-2 border-[var(--border)] text-[var(--text)]">{w.word}</motion.span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="px-4 py-20 sm:py-28 bg-[var(--surface)]">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-10">
            <div>
              <h2 className="text-4xl sm:text-6xl font-extrabold leading-[0.95]" style={{ color: 'var(--text)' }}>{t('faq.title')}</h2>
              <div className="hidden lg:flex items-center gap-4 mt-10">
                <Image src="/brand/ciao.webp" alt="" width={220} height={108} className="w-36 h-auto -rotate-6" />
                <Image src="/brand/wink.webp" alt="" width={220} height={217} className="w-24 h-auto rotate-6" />
                <Image src="/brand/heart.webp" alt="" width={220} height={198} className="w-24 h-auto -rotate-3" />
              </div>
            </div>
            <div className="divide-y-2 divide-[var(--border)]">
              {([0, 1, 2, 3] as const).map(i => (
                <details key={i} name="faq" open={i === 0} className="group py-5">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-xl font-bold [&::-webkit-details-marker]:hidden" style={{ color: 'var(--text)' }}>
                    {t(`faq.q${i}`)}
                    <CaretDownIcon size={22} weight="bold" className="flex-shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pt-3 max-w-xl" style={{ color: 'var(--text2)' }}>{t(`faq.a${i}`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="relative px-4 pt-24 sm:pt-32 text-center overflow-hidden bg-[#6C4DE6]">
          <svg aria-hidden="true" viewBox="0 0 1440 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" fill="none">
            <motion.path
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.8, ease: 'easeInOut' }}
              d="M-60 380C120 480 260 420 220 320S80 300 140 400 420 520 720 470 1180 480 1260 380 1200 220 1160 300 1280 420 1500 200"
              stroke="#FFC531" strokeWidth="34" strokeLinecap="round"
            />
          </svg>
          <div className="relative">
            <h2 className="sticker-text text-6xl sm:text-8xl font-extrabold uppercase leading-[0.9] max-w-4xl mx-auto mb-6 -rotate-2">{t('cta.title')}</h2>
            <p className="text-lg font-medium text-white mb-8">{t('cta.subtitle')}</p>
            <Link href={session ? '/chat' : '/register'} className="inline-block px-9 py-5 rounded-2xl font-bold text-xl bg-white text-[#130F54] hover:-translate-y-1 transition-transform">
              {session ? t('cta.buttonLoggedIn') : t('cta.buttonAnon')}
            </Link>
            <Image src="/brand/wave.webp" alt="" width={1400} height={415} className="w-full max-w-5xl h-auto mx-auto mt-14 -mb-1" />
          </div>
        </section>

        <Helper rooms={rooms} me={session?.user} />
      </div>
    </MotionConfig>
  );
}
