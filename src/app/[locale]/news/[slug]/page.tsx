import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { CaretLeftIcon } from '@phosphor-icons/react/ssr';
import JsonLd from '@/components/json-ld';
import Flag from '@/components/ui/flag';
import { ARTICLES, type Article } from '@/features/news/articles';
import { publicMetadata } from '@/i18n/metadata';
import { SITE_URL } from '@/lib/constants/site';
import { languageInSentence } from '@/lib/utils/language-name';
import { getPathname, Link } from '@/i18n/routing';

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return ARTICLES.find(a => a.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: PageProps<'/[locale]/news/[slug]'>): Promise<Metadata> {
  const article = await find(params);
  const locale = await getLocale();
  return publicMetadata({
    path: `/news/${article.slug}`, locale, title: article.title[locale], description: article.description[locale],
    image: { src: article.shareImage, alt: article.image.alt[locale] }, article,
  });
}

/** The article and the way to it, for search engines. */
async function structuredData({ slug, title, description, shareImage, date, sources, license }: Article) {
  const locale = await getLocale();
  const t = await getTranslations('News');
  const address = (path: string) => SITE_URL + getPathname({ href: path, locale });
  const daisu = { '@type': 'Organization', name: 'Daisu', url: SITE_URL, logo: `${SITE_URL}/brand/icon-512.png` };
  return [
    {
      '@type': 'Article', headline: title[locale], description: description[locale], image: SITE_URL + shareImage, datePublished: date, inLanguage: locale,
      mainEntityOfPage: address(`/news/${slug}`), author: daisu, publisher: daisu, isBasedOn: sources.map(s => s.url), license: license?.url,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [['Daisu', '/'], [t('title'), '/news'], [title[locale], `/news/${slug}`]].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: address(path) })),
    },
  ];
}

export default async function NewsArticlePage({ params }: PageProps<'/[locale]/news/[slug]'>) {
  const article = await find(params);
  return <><JsonLd data={await structuredData(article)} /><ArticleView article={article} /></>;
}

function ArticleView({ article: { date, image, title, summary, body, learn, audio, sources, license } }: { article: Article }) {
  const t = useTranslations('News');
  const tl = useTranslations('Languages');
  const format = useFormatter();
  const locale = useLocale();
  const day = (value: string) => format.dateTime(new Date(value), { dateStyle: 'long', timeZone: 'UTC' });
  const nameOf = ({ name }: NonNullable<Article['license']>) => (typeof name === 'string' ? name : name[locale]);
  const taught = learn.lang === 'pt' ? 'pt-BR' : learn.lang;
  const outside = 'underline underline-offset-4 font-semibold text-[var(--primary-text)]';

  return (
    <article className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/news" className="inline-flex items-center gap-1.5 text-sm mb-6 text-[var(--text2)]"><CaretLeftIcon size={16} /> {t('title')}</Link>
      <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-3">{title[locale]}</h1>
      <p className="text-sm mb-6 text-[var(--text2)]"><time dateTime={date}>{day(date)}</time> · {t('source.from', { outlet: sources.map(s => s.outlet).join(', ') })}</p>
      <Image src={image.src} alt={image.alt[locale]} width={1200} height={800} preload sizes="(min-width: 768px) 736px, 100vw" className="w-full aspect-[3/2] object-contain rounded-3xl mb-8 bg-[#EEE9FF]" />
      <p className="text-xl font-medium mb-6">{summary[locale]}</p>
      {body && <div className="space-y-4 text-lg leading-relaxed mb-8">{body[locale].split(/\n{2,}/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}

      <section className="rounded-3xl p-6 mb-6 bg-[#FFC531] text-[#130F54]">
        <h2 className="flex items-center gap-2 text-sm font-bold mb-2"><Flag code={learn.lang} /> {t('learn', { language: languageInSentence(tl(learn.lang), locale) })}</h2>
        <p lang={taught} className="text-2xl font-extrabold">{learn.phrase[taught]}</p>
        {taught !== locale && <p className="mt-1">{learn.phrase[locale]}</p>}
      </section>

      {audio && (
        <section className="panel p-6 mb-6">
          <h2 className="text-xl font-extrabold mb-3">{t('audio.title')}</h2>
          <audio controls preload="none" src={audio.src} aria-label={t('audio.label', { title: title[locale] })} className="w-full mb-4" />
          <h3 className="font-bold mb-1">{t('audio.transcript')}</h3>
          <p lang={taught} className="whitespace-pre-line leading-relaxed">{audio.transcript}</p>
          <p className="mt-3 text-sm text-[var(--text2)]">{t('audio.voice')}</p>
        </section>
      )}

      <footer className="panel p-6 text-sm">
        <h2 className="text-xl font-extrabold mb-2">{t('source.title', { count: sources.length })}</h2>
        <ul className="space-y-4">
          {sources.map(s => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${outside} text-base`}>{s.title}</a>
              <p>{[s.outlet, s.author, day(s.date)].filter(Boolean).join(' · ')}</p>
              {s.translator && <p>{t('source.translator', { name: s.translator })}</p>}
              <p>{t(`source.${s.change}`)} {t('source.license')} <a href={s.license.url} target="_blank" rel="noopener noreferrer" className={outside}>{nameOf(s.license)}</a></p>
            </li>
          ))}
        </ul>
        {license && <p className="mt-4 pt-4 border-t border-[var(--border)]">{t('source.ours')} <a href={license.url} target="_blank" rel="noopener noreferrer" className={outside}>{nameOf(license)}</a></p>}
      </footer>
    </article>
  );
}
