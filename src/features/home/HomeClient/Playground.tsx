'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

const DISPLAY = { fontFamily: 'var(--font-display)' };

function MiniQuiz() {
  const t = useTranslations('HomePage.play');
  const [options, answer] = useLocale() === 'pt-BR' ? [['hola', 'gracias', 'adiós'], 'gracias'] : [['por favor', 'obrigado', 'desculpa'], 'obrigado'];
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="lg:col-span-2 rounded-[2rem] p-7 sm:p-9 bg-[#6C4DE6] text-white">
      <p className="text-sm font-semibold mb-3">{t('quizTag')}</p>
      <p className="text-3xl sm:text-4xl font-extrabold leading-tight mb-6" style={DISPLAY}>{t('quizQuestion')}</p>
      <div className="grid sm:grid-cols-3 gap-3">
        {options.map(option => {
          const background = picked && option === answer ? '#A7E8C4' : picked === option ? '#FFC2C2' : '#FFFFFF';
          return (
            <motion.button
              key={option}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.95 }}
              animate={picked === option && option !== answer ? { x: [0, -8, 8, -4, 0] } : { x: 0 }}
              onClick={() => setPicked(option)}
              className="py-4 px-4 rounded-2xl text-lg font-bold text-[#130F54]"
              style={{ background }}
            >
              {option}
            </motion.button>
          );
        })}
      </div>
      <p aria-live="polite" className="h-6 mt-4 font-semibold">{picked && (picked === answer ? t('right') : t('wrong'))}</p>
    </div>
  );
}

function FlipCard() {
  const t = useTranslations('HomePage.play');
  const [flipped, setFlipped] = useState(false);

  return (
    <button onClick={() => setFlipped(f => !f)} aria-label={flipped ? t('cardMeaning') : t('cardWord')} className="min-h-64 [perspective:1000px]">
      <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }} className="relative w-full h-full [transform-style:preserve-3d]">
        {[t('cardWord'), t('cardMeaning')].map((word, i) => (
          <div
            key={word}
            className="absolute inset-0 rounded-[2rem] p-7 flex flex-col justify-between text-[#130F54] [backface-visibility:hidden]"
            style={{ background: i ? '#FFB170' : '#FFC531', transform: i ? 'rotateY(180deg)' : undefined }}
          >
            <span className="text-sm font-semibold text-left">{t('cardTag')}</span>
            <span className="text-5xl font-extrabold" style={DISPLAY}>{word}</span>
            <span className="text-sm">{t('cardHint')}</span>
          </div>
        ))}
      </motion.div>
    </button>
  );
}

export default function Playground() {
  const t = useTranslations('HomePage.play');

  return (
    <section className="px-4 py-20 sm:py-28">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl sm:text-6xl font-extrabold leading-[0.95] max-w-2xl" style={{ color: 'var(--text)' }}>{t('title')}</h2>
        <p className="mt-4 mb-10 text-lg" style={{ color: 'var(--text2)' }}>{t('subtitle')}</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <MiniQuiz />
          <FlipCard />

          <div className="rounded-[2rem] p-7 bg-[#C9B8FF] text-[#130F54] overflow-hidden">
            <p className="text-sm font-semibold mb-8">{t('xpTag')}</p>
            <div className="flex items-end gap-2 h-28 mb-6" aria-hidden="true">
              {[28, 45, 40, 62, 78, 100].map((height, i) => (
                <motion.span
                  key={height}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${height}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, type: 'spring', stiffness: 90 }}
                  className="flex-1 rounded-t-xl"
                  style={{ background: i === 5 ? '#FF6B00' : '#6C4DE6' }}
                />
              ))}
            </div>
            <p className="font-medium">{t('xpText')}</p>
          </div>

          <Link href="/events" className="group lg:col-span-2 relative rounded-[2rem] p-7 sm:p-9 sm:min-h-80 overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <Image src="/brand/events.webp" alt="" width={1000} height={638} className="sm:absolute sm:right-2 sm:-bottom-2 sm:w-[54%] h-auto transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-1" />
            <span className="relative block sm:max-w-[42%] mt-5 sm:mt-0">
              <span className="block text-sm font-semibold mb-3" style={{ color: 'var(--primary-text)' }}>{t('eventsTag')}</span>
              <span className="block text-2xl sm:text-3xl font-extrabold leading-tight mb-5" style={{ ...DISPLAY, color: 'var(--text)' }}>{t('eventsText')}</span>
              <span className="font-semibold underline underline-offset-4" style={{ color: 'var(--primary-text)' }}>{t('eventsCta')}</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
