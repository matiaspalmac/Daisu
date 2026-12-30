'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CaretRightIcon, EnvelopeIcon } from '@phosphor-icons/react';
import { useFormatter, useTranslations } from 'next-intl';
import { CONTACT_EMAIL } from '@/lib/constants/contact';
import PageHeader from '@/components/page-header';
import SocialLinks from '@/components/social-links';
import Flag from '@/components/ui/flag';
import { Link } from '@/i18n/routing';

const FILTERS = ['all', 'news', 'tips', 'updates'] as const;

const ITEMS = [
  { id: 'esquisito', category: 'tips', lang: 'pt', bg: '#FFC531', fg: '#130F54' },
  { id: 'went', category: 'tips', lang: 'en', bg: '#130F54', fg: '#FFFFFF' },
  { id: 'subjunctive', category: 'tips', lang: 'es', bg: '#FFB170', fg: '#130F54' },
  { id: 'accent', category: 'tips', lang: 'pt', bg: '#C9B8FF', fg: '#130F54' },
  { id: 'look', category: 'updates', lang: null, bg: '#6C4DE6', fg: '#FFFFFF' },
] as const;

/** What the list shows of each piece of news, already in the language of the page */
export interface NewsCard { slug: string; date: string; image: string; alt: string; title: string; summary: string; outlet: string }

export default function NewsClient({ news }: { news: NewsCard[] }) {
  const t = useTranslations('News');
  const tl = useTranslations('Languages');
  const format = useFormatter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-5xl mx-auto">
        <PageHeader image="corrections" title={t('title')} subtitle={t('subtitle')} />

        <div role="group" aria-label={t('show')} className="flex gap-2 flex-wrap mb-6">
          {FILTERS.filter(f => f !== 'news' || news.length > 0).map(f => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
              className="chip">
              {t(`filter.${f}`)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(filter === 'all' || filter === 'news') && news.map(n => (
            <article key={n.slug} className="panel overflow-hidden flex flex-col">
              <Image src={n.image} alt={n.alt} width={800} height={533} sizes="(min-width: 768px) 500px, 100vw" className="w-full aspect-[3/2] object-contain bg-[#EEE9FF]" />
              <div className="p-7 flex-1 flex flex-col items-start">
                <p className="text-sm mb-2 text-[var(--text2)]"><time dateTime={n.date}>{format.dateTime(new Date(n.date), { dateStyle: 'medium', timeZone: 'UTC' })}</time> · {t('source.from', { outlet: n.outlet })}</p>
                <h2 className="text-2xl font-extrabold leading-tight mb-2">{n.title}</h2>
                <p className="leading-relaxed mb-4">{n.summary}</p>
                <Link href={`/news/${n.slug}`} className="btn btn-soft mt-auto">{t('read')}<span className="sr-only">: {n.title}</span></Link>
              </div>
            </article>
          ))}
          {ITEMS.filter(i => filter === 'all' || i.category === filter).map(i => (
            <article key={i.id} className="p-7 rounded-3xl flex flex-col items-start" style={{ background: i.bg, color: i.fg }}>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-4 bg-white text-[#130F54]">
                {i.lang ? <><Flag code={i.lang} size={15} /> {tl(i.lang)}</> : t(`filter.${i.category}`)}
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
              className="btn btn-primary">
              <EnvelopeIcon size={18} /> {t('suggest.button')}
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
