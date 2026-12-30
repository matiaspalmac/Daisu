import { ArrowSquareOutIcon, CaretLeftIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { RESOURCES, type ResourceType } from './resources';

export default function ResourceList({ type }: { type: ResourceType }) {
  const t = useTranslations('Resources');
  const tc = useTranslations('Common');

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-4xl mx-auto">
        <Link href="/resources" className="inline-flex items-center gap-1.5 text-sm mb-4" style={{ color: 'var(--text2)' }}>
          <CaretLeftIcon size={16} /> {t('title')}
        </Link>
        <h1 className="text-4xl font-extrabold leading-none mb-2" style={{ color: 'var(--text)' }}>{t(type)}</h1>
        <p className="mb-8" style={{ color: 'var(--text2)' }}>{t(`${type}Desc`)}</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {RESOURCES.filter(r => r.type === type).map(r => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer"
                className="h-full p-5 rounded-3xl flex items-center justify-between gap-4 transition-transform hover:-translate-y-0.5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <span className="min-w-0">
                  <span className="block font-bold text-lg leading-tight" style={{ color: 'var(--text)' }}>{r.title}</span>
                  <span className="block text-sm truncate mt-1" style={{ color: 'var(--text3)' }}>{new URL(r.url).hostname.replace('www.', '')}</span>
                  {r.lang && (
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-3" style={{ background: 'var(--primary-light)', color: 'var(--primary-text)' }}>
                      {tc(`languages.${r.lang}`)}
                    </span>
                  )}
                </span>
                <ArrowSquareOutIcon size={22} className="flex-shrink-0" style={{ color: 'var(--primary-text)' }} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
