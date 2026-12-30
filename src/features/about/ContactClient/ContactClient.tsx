'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChatTextIcon, EnvelopeIcon, MapPinIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import PageHeader from '@/components/page-header';
import { CONTACT_EMAIL } from '@/lib/constants/contact';

export default function ContactClient() {
    const t = useTranslations('ContactPage');
    const [form, setForm] = useState({ name: '', message: '' });
    const [sent, setSent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Daisu: ${form.name}`)}&body=${encodeURIComponent(form.message)}`;
        setSent(true);
    };

    const inputStyle: React.CSSProperties = {
        background: 'var(--surface2)', border: '1px solid var(--border)',
        color: 'var(--text)', borderRadius: 12, padding: '10px 14px',
        fontSize: 14, width: '100%', outline: 'none',
    };

    return (
        <div className="min-h-screen py-14 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-4xl mx-auto">
                <PageHeader title={t('title')} subtitle={t('subtitle')} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Info */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
                        {[
                            { icon: EnvelopeIcon, title: t('email.title'), value: CONTACT_EMAIL },
                            { icon: ChatTextIcon, title: t('chat.title'), value: t('chat.value') },
                            { icon: MapPinIcon, title: t('location.title'), value: t('location.value') },
                        ].map((item, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--primary-light)' }}>
                                    <item.icon size={18} style={{ color: 'var(--primary-text)' }} />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold mb-0.5" style={{ color: 'var(--text3)' }}>{item.title}</p>
                                    <p className="text-sm" style={{ color: 'var(--text)' }}>{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </motion.div>

                    {/* Form */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                        className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                        {sent ? (
                            <div className="h-full flex flex-col items-center justify-center gap-3 text-center p-4">
                                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'var(--primary-light)' }}>
                                    <PaperPlaneTiltIcon size={22} style={{ color: 'var(--primary-text)' }} />
                                </div>
                                <h3 className="font-bold" style={{ color: 'var(--text)' }}>{t('success.title')}</h3>
                                <p className="text-sm" style={{ color: 'var(--text2)' }}>{t('success.subtitle')} <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">{CONTACT_EMAIL}</a>.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text2)' }}>{t('form.nameLabel')}</label>
                                    <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder={t('form.namePlaceholder')} required style={inputStyle} />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text2)' }}>{t('form.messageLabel')}</label>
                                    <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder={t('form.messagePlaceholder')} required rows={4}
                                        style={{ ...inputStyle, resize: 'none', fontFamily: 'inherit' }} />
                                </div>
                                <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                                    style={{ background: 'var(--primary)' }}>
                                    <PaperPlaneTiltIcon size={15} />
                                    {t('form.submit')}
                                </button>
                            </form>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
