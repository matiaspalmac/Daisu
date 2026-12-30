import { useTranslations } from 'next-intl';
import { pageMetadata } from '@/i18n/metadata';
import PageHeader from '@/components/page-header';

export const generateMetadata = pageMetadata('privacy', '/privacy');

export default function PrivacyPage() {
    const t = useTranslations('PrivacyPage');

    const sections = ([0, 1, 2, 3, 4, 5, 6, 7] as const).map(i => ({
        title: t(`sections.s${i}.title`),
        content: t(`sections.s${i}.content`)
    }));

    return (
        <div className="min-h-screen py-14 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-2xl mx-auto">
                <PageHeader title={t('title')} subtitle={t('updated')} />

                <div className="space-y-4">
                    {sections.map((s, i) => (
                        <div key={i}
                            className="rise p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                            <h2 className="font-semibold mb-2" style={{ color: 'var(--text)' }}>{s.title}</h2>
                            <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{s.content}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
