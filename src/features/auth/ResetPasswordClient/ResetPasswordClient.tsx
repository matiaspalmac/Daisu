'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/routing'
import { isDown } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import { ArrowLeftIcon, CircleNotchIcon, LockIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Field from '@/components/ui/field'
import AuthCard from '../AuthCard'

export default function ResetPasswordClient() {
    const t = useTranslations('ResetPasswordPage')
    const token = useSearchParams().get('token')
    const [state, setState] = useState<'form' | 'sending' | 'done' | 'expired'>(token ? 'form' : 'expired')
    const [mismatch, setMismatch] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const newPassword = form.get('password')
        setMismatch(newPassword !== form.get('confirm'))
        if (newPassword !== form.get('confirm')) return
        setState('sending')
        try {
            const res = await fetch('/api/reset-password', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, newPassword }),
            })
            if (res.ok) return setState('done')
            if (res.status === 400 || res.status === 401) return setState('expired')
            toast.error(t(isDown(res.status) ? 'errorUnavailable' : 'errorGeneric'))
        } catch {
            toast.error(t('errorUnavailable'))
        }
        setState('form')
    }

    const back = <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary-text)] hover:underline"><ArrowLeftIcon size={14} /> {t('backToLogin')}</Link>

    if (state === 'done') {
        return <AuthCard title={t('successTitle')} text={t('successDesc')}><Link href="/login" className="btn btn-primary w-full min-h-12">{t('goToLogin')}</Link></AuthCard>
    }
    if (state === 'expired') {
        return <AuthCard title={t('errorToken')} text={t('expiredHelp')} footer={back}><Link href="/forgot-password" className="btn btn-primary w-full min-h-12">{t('askAgain')}</Link></AuthCard>
    }
    return (
        <AuthCard title={t('subtitle')} footer={back}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Field name="password" type="password" label={t('newPasswordPlaceholder')} hint={t('passwordHint')} icon={LockIcon} required minLength={8} maxLength={128} autoComplete="new-password" />
                <Field name="confirm" type="password" label={t('confirmPasswordPlaceholder')} icon={LockIcon} required minLength={8} maxLength={128} autoComplete="new-password" error={mismatch ? t('errorMismatch') : undefined} />
                <button type="submit" disabled={state === 'sending'} className="btn btn-primary w-full min-h-12">
                    {state === 'sending' && <CircleNotchIcon size={16} className="animate-spin" />}
                    {t(state === 'sending' ? 'submitting' : 'submit')}
                </button>
            </form>
        </AuthCard>
    )
}
