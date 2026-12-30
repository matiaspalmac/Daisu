"use client";

import { useState } from 'react';
import { CodeIcon, MagnifyingGlassIcon, UsersIcon } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import PageHeader from '@/components/page-header';

const LANGUAGES_KEYS = ['es', 'en', 'pt'] as const;

export default function LanguagesClient() {
    const [searchTerm, setSearchTerm] = useState('');
    const t = useTranslations('LanguagesPage');

    const languages = LANGUAGES_KEYS.map(code => ({
        code,
        name: t(`langs.${code}.name`),
        description: t(`langs.${code}.description`),
        speakers: code === 'es' ? '534M' : code === 'en' ? '1.1B' : '234M', // kept static for presentation, though could be moved
        emoji: code === 'es' ? '🇪🇸' : code === 'en' ? '🇬🇧' : '🇧🇷'
    }));

    const filtered = languages.filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-3xl mx-auto">
                <PageHeader image="languages" title={t('title')} subtitle={t('subtitle')}>
                    <div className="max-w-xs mx-auto sm:mx-0 relative mt-6">
                        <MagnifyingGlassIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                        <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder={t('searchPlaceholder')}
                            className="w-full pl-9 pr-4 py-2.5 rounded-full text-sm outline-none"
                            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                    </div>
                </PageHeader>

                <div className="space-y-4">
                    {filtered.map((lang, i) => (
                        <motion.div key={lang.code} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                            <div className="p-6 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                                <div className="flex items-center gap-4">
                                    <span className="text-5xl">{lang.emoji}</span>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--text)' }}>{lang.name}</h3>
                                        <p className="text-sm mb-2" style={{ color: 'var(--text2)' }}>{lang.description}</p>
                                        <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text3)' }}>
                                            <span className="flex items-center gap-1"><UsersIcon size={12} style={{ color: 'var(--primary-text)' }} />{lang.speakers} {t('speakers')}</span>
                                            <span className="flex items-center gap-1"><CodeIcon size={12} />{lang.code.toUpperCase()}</span>
                                        </div>
                                    </div>
                                    <Link href={`/languages/${lang.code}`}
                                        className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex-shrink-0 text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)]">
                                        {t('startLearning')}
                                    </Link>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}