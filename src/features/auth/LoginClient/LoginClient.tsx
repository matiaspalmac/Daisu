'use client'

import { useState } from 'react'
import { Link } from '@/i18n/routing';
import { toast } from '@/lib/toast'
import { CircleNotchIcon, EnvelopeIcon, LockIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Logo from '@/components/logo'

/** Page the visitor was sent here from; other origins are ignored. */
function returnPath() {
    const url = URL.parse(new URLSearchParams(window.location.search).get('callbackUrl') || '/', window.location.origin)
    return url?.origin === window.location.origin ? url.pathname.replace(/^\/+/, '/') + url.search : '/' // "//site" would leave this origin
}

export default function LoginClient() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const t = useTranslations('LoginPage')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch('/api/login', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }),
            })
            // A full page load, so the private pages start with their own security policy
            if (res.ok) return window.location.assign(returnPath())
            toast.error(t(res.status === 401 ? 'errorInvalid' : res.status === 429 ? 'errorTooMany' : 'errorGeneric'))
        } catch { toast.error(t('errorGeneric')) }
        setLoading(false)
    }

    return (
        <div className="w-full max-w-sm">
            <div className="text-center mb-8">
                <h1><Logo className="h-14 w-auto mx-auto mb-3" /></h1>
                <p className="text-sm" style={{ color: 'var(--text2)' }}>{t('subtitle')}</p>
            </div>

            <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 4px 24px var(--shadow)' }}>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="relative">
                        <EnvelopeIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder={t('emailPlaceholder')} aria-label={t('emailPlaceholder')} autoComplete="email"
                            className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                    </div>
                    <div className="relative">
                        <LockIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder={t('passwordPlaceholder')} aria-label={t('passwordPlaceholder')} autoComplete="current-password"
                            className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                    </div>
                    <button type="submit" disabled={loading}
                        className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-colors flex items-center justify-center gap-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)]">
                        {loading ? <CircleNotchIcon size={16} className="animate-spin" /> : null}
                        {loading ? t('submitting') : t('submit')}
                    </button>
                </form>
                <Link href="/forgot-password" className="block mt-4 text-center text-xs" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>
                    {t('forgotPassword')}
                </Link>
                <div className="mt-5 pt-4 text-center text-xs border-t" style={{ borderColor: 'var(--border)', color: 'var(--text2)' }}>
                    {t('noAccount')}{' '}
                    <Link href="/register" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>{t('register')}</Link>
                </div>
            </div>
        </div>
    )
}
