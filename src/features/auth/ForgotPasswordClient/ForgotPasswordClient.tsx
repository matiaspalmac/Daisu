'use client'

import { useState } from 'react'
import { Link } from '@/i18n/routing'
import { isDown } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import { ArrowLeftIcon, CircleNotchIcon, EnvelopeIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Field from '@/components/ui/field'
import AuthCard from '../AuthCard'

export default function ForgotPasswordClient() {
    const t = useTranslations('ForgotPasswordPage')
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = Object.fromEntries(new FormData(e.currentTarget))
        setLoading(true)
        try {
            const res = await fetch('/api/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
            // The API answers the same whether the address exists or not
            if (res.ok) setSent(true)
            else toast.error(t(res.status === 429 ? 'errorTooMany' : isDown(res.status) ? 'errorUnavailable' : 'errorGeneric'))
        } catch {
            toast.error(t('errorUnavailable'))
        }
        setLoading(false)
    }

    const back = <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary-text)] hover:underline"><ArrowLeftIcon size={14} /> {t('backToLogin')}</Link>

    if (sent) return <AuthCard title={t('successTitle')} footer={back}><p role="status" className="text-sm leading-relaxed text-[var(--text2)]">{t('successDesc')}</p></AuthCard>
    return (
        <AuthCard title={t('subtitle')} text={t('description')} footer={back}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Field name="email" type="email" label={t('email')} icon={EnvelopeIcon} required autoComplete="email" />
                <button type="submit" disabled={loading} className="btn btn-primary w-full min-h-12">
                    {loading && <CircleNotchIcon size={16} className="animate-spin" />}
                    {t(loading ? 'submitting' : 'submit')}
                </button>
            </form>
        </AuthCard>
    )
}
