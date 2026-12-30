import { GlobeIcon, HeartIcon, TargetIcon, UsersIcon } from '@phosphor-icons/react/ssr';

import { useTranslations } from 'next-intl';
import { pageMetadata } from '@/i18n/metadata';
import PageHeader from '@/components/page-header';


export const generateMetadata = pageMetadata('about', '/about');

export default function AboutPage() {
    const t = useTranslations('AboutPage');

    const values = [
        { icon: GlobeIcon, title: t('values.v0.title'), desc: t('values.v0.desc') },
        { icon: UsersIcon, title: t('values.v1.title'), desc: t('values.v1.desc') },
        { icon: TargetIcon, title: t('values.v2.title'), desc: t('values.v2.desc') },
        { icon: HeartIcon, title: t('values.v3.title'), desc: t('values.v3.desc') },
    ];

    return (
        <div className="min-h-screen py-14 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-3xl mx-auto">
                <PageHeader image="about" title={t('title')} subtitle={t('subtitle')} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
                    {values.map((v, i) => (
                        <div key={i}
                            className="rise p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: 'var(--primary-light)' }}>
                                <v.icon size={20} style={{ color: 'var(--primary-text)' }} />
                            </div>
                            <h3 className="font-semibold mb-1.5" style={{ color: 'var(--text)' }}>{v.title}</h3>
                            <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{v.desc}</p>
                        </div>
                    ))}
                </div>

                <div
                    className="rise p-8 rounded-2xl text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text)' }}>{t('missionTitle')}</h2>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                        {t('missionDesc')}
                    </p>
                </div>
            </div>
        </div>
    );
}
