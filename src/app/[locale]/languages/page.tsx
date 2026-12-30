import { CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import PageHeader from '@/components/page-header';
import Flag, { LANGUAGES } from '@/components/ui/flag';
import { pageMetadata } from '@/i18n/metadata';
import { Link } from '@/i18n/routing';

export const generateMetadata = pageMetadata('languages', '/languages');

export default function LanguagesPage() {
  const t = useTranslations('LanguagesPage');
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <PageHeader image="languages" title={t('title')} subtitle={t('subtitle')} />
      <ul className="space-y-4">
        {LANGUAGES.map(code => (
          <li key={code} className="rise panel p-6 flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-4">
            <Flag code={code} size={60} />
            <div className="flex-1 min-w-48">
              <h2 className="text-2xl font-extrabold">{t(`langs.${code}.name`)}</h2>
              <p className="text-[var(--text2)]">{t(`langs.${code}.description`)}</p>
              <p className="mt-1 text-sm text-[var(--text2)]">{t(`langs.${code}.speakers`)}</p>
            </div>
            <Link href={`/languages/${code}`} className="btn btn-primary max-sm:w-full">{t('startLearning')} <span className="sr-only">{t(`langs.${code}.name`)}</span> <CaretRightIcon size={16} /></Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
