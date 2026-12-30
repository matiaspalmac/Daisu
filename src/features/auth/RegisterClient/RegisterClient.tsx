'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing';
import { toast } from '@/lib/toast'
import { CircleNotchIcon, EnvelopeIcon, LockIcon, UserIcon } from '@phosphor-icons/react'
import Logo from '@/components/logo'

export default function RegisterClient() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const t = useTranslations('RegisterPage')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch('/api/createuser', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }),
            })
            if (res.ok) return window.location.assign('/profile') // the API already signed them in
            toast.error(t(res.status === 409 ? 'errorExists' : 'errorGeneric'))
        } catch { toast.error(t('errorNetwork')) }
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
                        <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                        <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder={t('namePlaceholder')} aria-label={t('namePlaceholder')} autoComplete="name" maxLength={50}
                            className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                    </div>
                    <div className="relative">
                        <EnvelopeIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder={t('emailPlaceholder')} aria-label={t('emailPlaceholder')} autoComplete="email"
                            className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                    </div>
                    <div className="relative">
                        <LockIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder={t('passwordPlaceholder')} aria-label={t('passwordPlaceholder')} autoComplete="new-password" minLength={8} maxLength={128}
                            className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none"
                            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
                    </div>
                    <button type="submit" disabled={loading}
                        className="w-full py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-colors"
                        style={{ background: 'var(--primary)' }}>
                        {loading ? <CircleNotchIcon size={16} className="animate-spin" /> : null}
                        {loading ? 'Creando...' : 'Crear Cuenta'}
                    </button>
                </form>
                <div className="mt-5 pt-4 text-center text-xs border-t" style={{ borderColor: 'var(--border)', color: 'var(--text2)' }}>
                    ¿Ya tienes cuenta?{' '}
                    <Link href="/login" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>Inicia Sesión</Link>
                </div>
            </div>
        </div>
    )
}
