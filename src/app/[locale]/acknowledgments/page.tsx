import { useTranslations } from 'next-intl';
import { pageMetadata } from '@/i18n/metadata';
import { CodeSimpleIcon, CrownIcon, PaletteIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import PageHeader from '@/components/page-header';

export const generateMetadata = pageMetadata('acknowledgments', '/acknowledgments');

export default function AcknowledgmentsPage() {
  const t = useTranslations('Acknowledgments');

  return (
    <div className="min-h-screen py-16 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-4xl mx-auto">
        <PageHeader title={t('title')} subtitle={t('description')} />

        <div
          className="rise rounded-3xl overflow-hidden"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <div className="p-6 sm:p-8" style={{ background: 'linear-gradient(135deg, var(--primary-light), transparent)' }}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden flex-shrink-0"
                style={{ border: '2px solid var(--border)' }}>
                <Image
                  src="/matiaspalma.jpeg"
                  alt="Matias Palma"
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              </div>

              <div className="min-w-0">
                <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Matias</h2>
                <p className="text-sm font-semibold mt-1" style={{ color: 'var(--primary-text)' }}>
                  {t('mainRole')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 mt-5">
              {([
                { key: 'creator', icon: CrownIcon },
                { key: 'founderDeveloper', icon: CodeSimpleIcon },
                { key: 'designer', icon: PaletteIcon },
              ] as const).map((role) => (
                <div
                  key={role.key}
                  className="rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-semibold"
                  style={{ background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--border)' }}
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'var(--primary-light)' }}>
                    <role.icon size={12} style={{ color: 'var(--primary-text)' }} />
                  </span>
                  <span>{t(`roles.${role.key}`)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text2)' }}>
              {t('messageToCommunity')}
            </p>
            <p className="mt-4 text-sm font-bold" style={{ color: 'var(--text)' }}>
              {t('signature')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
