'use client';

import { useState } from 'react';
import { CaretRightIcon, EnvelopeIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { CONTACT_EMAIL } from '@/lib/constants/contact';
import PageHeader from '@/components/page-header';
import SocialLinks from '@/components/social-links';
import { Link } from '@/i18n/routing';

const FILTERS = ['all', 'tips', 'updates'] as const;

const ITEMS = [
  { id: 'esquisito', category: 'tips', lang: 'pt', bg: '#FFC531', fg: '#130F54' },
  { id: 'went', category: 'tips', lang: 'en', bg: '#130F54', fg: '#FFFFFF' },
  { id: 'subjunctive', category: 'tips', lang: 'es', bg: '#FFB170', fg: '#130F54' },
  { id: 'accent', category: 'tips', lang: 'pt', bg: '#C9B8FF', fg: '#130F54' },
  { id: 'look', category: 'updates', lang: null, bg: '#6C4DE6', fg: '#FFFFFF' },
] as const;

export default function NewsClient() {
  const t = useTranslations('News');
  const tc = useTranslations('Common');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-5xl mx-auto">
        <PageHeader image="corrections" title={t('title')} subtitle={t('subtitle')} />

        <div className="flex gap-2 flex-wrap mb-6">
          {FILTERS.map(f => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-colors"
              style={{
                background: filter === f ? 'var(--primary)' : 'var(--surface)',
                color: filter === f ? '#fff' : 'var(--text2)',
                border: `1px solid ${filter === f ? 'var(--primary)' : 'var(--border)'}`,
              }}>
              {t(`filter.${f}`)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ITEMS.filter(i => filter === 'all' || i.category === filter).map(i => (
            <article key={i.id} className="p-7 rounded-3xl flex flex-col items-start" style={{ background: i.bg, color: i.fg }}>
              <span className="text-xs font-bold px-3 py-1 rounded-full mb-4 bg-white text-[#130F54]">
                {i.lang ? tc(`languages.${i.lang}`) : t(`filter.${i.category}`)}
              </span>
              <h2 className="text-2xl font-extrabold leading-tight mb-2">{t(`items.${i.id}.title`)}</h2>
              <p className="leading-relaxed mb-4">{t(`items.${i.id}.content`)}</p>
              {i.lang && (
                <>
                  <p className="w-full p-4 rounded-2xl font-semibold bg-white text-[#130F54] mb-5">{t(`items.${i.id}.example`)}</p>
                  <Link href="/chat" className="mt-auto inline-flex items-center gap-1 font-bold underline underline-offset-4">
                    {t('practiceNow')} <CaretRightIcon size={16} weight="bold" />
                  </Link>
                </>
              )}
            </article>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
          <section className="p-7 rounded-3xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-extrabold mb-1" style={{ color: 'var(--text)' }}>{t('follow.title')}</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text2)' }}>{t('follow.desc')}</p>
            <SocialLinks />
          </section>
          <section className="p-7 rounded-3xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-extrabold mb-1" style={{ color: 'var(--text)' }}>{t('suggest.title')}</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text2)' }}>{t('suggest.desc')}</p>
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t('suggest.title'))}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold text-white" style={{ background: 'var(--primary)' }}>
              <EnvelopeIcon size={18} /> {t('suggest.button')}
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
