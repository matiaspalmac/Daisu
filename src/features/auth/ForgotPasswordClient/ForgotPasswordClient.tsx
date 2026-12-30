'use client'

import { useState } from 'react'
import { Link } from '@/i18n/routing'
import { toast } from '@/lib/toast'
import { ArrowLeftIcon, CheckCircleIcon, CircleNotchIcon, EnvelopeIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Logo from '@/components/logo'

export default function ForgotPasswordClient() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)
    const t = useTranslations('ForgotPasswordPage')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await fetch('/api/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            })
            // Always show success to avoid email enumeration
            setSent(true)
        } catch {
            toast.error(t('errorGeneric'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full max-w-sm">
            <div className="text-center mb-8">
                <h1><Logo className="h-14 w-auto mx-auto mb-3" /></h1>
                <p className="text-sm" style={{ color: 'var(--text2)' }}>{t('subtitle')}</p>
            </div>

            <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 4px 24px var(--shadow)' }}>
                {sent ? (
                    <div className="text-center space-y-4">
                        <div className="flex justify-center">
                            <CheckCircleIcon size={48} style={{ color: 'var(--primary-text)' }} />
                        </div>
                        <div>
                            <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text)' }}>{t('successTitle')}</p>
                            <p className="text-xs leading-relaxed" style={{ color: 'var(--text3)' }}>{t('successDesc')}</p>
                        </div>
                        <Link href="/login"
                            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm text-white"
                            style={{ background: 'var(--primary)' }}>
                            <ArrowLeftIcon size={14} />
                            {t('backToLogin')}
                        </Link>
                    </div>
                ) : (
                    <>
                        <p className="text-xs mb-4 leading-relaxed" style={{ color: 'var(--text3)' }}>{t('description')}</p>
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div className="relative">
                                <EnvelopeIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    placeholder={t('emailPlaceholder')}
                                    className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-colors flex items-center justify-center gap-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)]">
                                {loading ? <CircleNotchIcon size={16} className="animate-spin" /> : null}
                                {loading ? t('submitting') : t('submit')}
                            </button>
                        </form>
                        <div className="mt-5 pt-4 text-center text-xs border-t" style={{ borderColor: 'var(--border)', color: 'var(--text2)' }}>
                            <Link href="/login" className="flex items-center justify-center gap-1" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>
                                <ArrowLeftIcon size={12} />
                                {t('backToLogin')}
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
