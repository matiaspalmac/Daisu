import { BookIcon, CaretRightIcon, FileTextIcon, LinkIcon, VideoIcon } from '@phosphor-icons/react/ssr';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { pageMetadata } from '@/i18n/metadata';
import PageHeader from '@/components/page-header';
import { RESOURCES } from '@/features/resources/resources';

export const generateMetadata = pageMetadata('resources', '/resources');

export default function ResourcesPage() {
    const t = useTranslations('Resources');
    const resources = [
        { title: t('textbooks'), icon: BookIcon, description: t('textbooksDesc'), bg: '#FFB170', fg: '#130F54', href: '/resources/textbooks', type: 'textbooks' },
        { title: t('videos'), icon: VideoIcon, description: t('videosDesc'), bg: '#6C4DE6', fg: '#FFFFFF', href: '/resources/videos', type: 'videos' },
        { title: t('articles'), icon: FileTextIcon, description: t('articlesDesc'), bg: '#C9B8FF', fg: '#130F54', href: '/resources/articles', type: 'articles' },
        { title: t('links'), icon: LinkIcon, description: t('linksDesc'), bg: '#FFC531', fg: '#130F54', href: '/resources/links', type: 'links' },
    ];

    return (
        <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-4xl mx-auto">
                <PageHeader image="resources" title={t('title')} subtitle={t('subtitle')} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {resources.map((r, i) => (
                        <div className="rise" key={i}>
                            <Link href={r.href}>
                                <div className="h-full p-6 rounded-3xl transition-all duration-200 group hover:-translate-y-0.5 hover:shadow-lg"
                                    style={{ background: r.bg, color: r.fg }}>
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white">
                                            <r.icon size={30} weight="duotone" color="#130F54" />
                                        </div>
                                        <CaretRightIcon size={20} className="group-hover:translate-x-0.5 transition-transform" />
                                    </div>
                                    <h2 className="text-2xl font-extrabold mb-1">{r.title}</h2>
                                    <p className="text-sm leading-relaxed mb-3">{r.description}</p>
                                    <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: '#ffffff', color: '#130F54' }}>{t('count', { count: RESOURCES.filter(x => x.type === r.type).length })}</span>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
