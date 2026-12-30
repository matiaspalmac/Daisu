'use client'

import { useState } from 'react'
import { isDown } from '@/lib/api/client'
import { returnPath } from '@/lib/utils/return-path'
import { Link } from '@/i18n/routing';
import { CircleNotchIcon, EnvelopeIcon, LockIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Field from '@/components/ui/field'
import AuthCard from '../AuthCard'

export default function LoginClient() {
    const t = useTranslations('LoginPage')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = Object.fromEntries(new FormData(e.currentTarget))
        setLoading(true)
        setError('')
        try {
            const res = await fetch('/api/login', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
            })
            // A full page load, so the private pages start with their own security policy
            if (res.ok) return window.location.assign(returnPath(window.location.href))
            setError(t(res.status === 401 ? 'errorInvalid' : res.status === 403 ? 'errorBanned' : res.status === 429 ? 'errorTooMany' : isDown(res.status) ? 'errorUnavailable' : 'errorGeneric'))
        } catch { setError(t('errorUnavailable')) }
        setLoading(false)
    }

    return (
        <AuthCard title={t('subtitle')} footer={<>{t('noAccount')} <Link href="/register" className="font-semibold text-[var(--primary-text)] hover:underline">{t('register')}</Link></>}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <p role="alert" className="p-3 rounded-xl text-sm font-semibold tone-danger tag !flex">{error}</p>}
                <Field name="email" type="email" label={t('email')} icon={EnvelopeIcon} required autoComplete="email" />
                <Field name="password" type="password" label={t('password')} icon={LockIcon} required autoComplete="current-password" />
                <button type="submit" disabled={loading} className="btn btn-primary w-full min-h-12">
                    {loading && <CircleNotchIcon size={16} className="animate-spin" />}
                    {t(loading ? 'submitting' : 'submit')}
                </button>
                <Link href="/forgot-password" className="block py-1 text-center text-sm font-semibold text-[var(--primary-text)] hover:underline">{t('forgotPassword')}</Link>
            </form>
        </AuthCard>
    )
}
