'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing';
import { isDown } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import { CakeIcon, CircleNotchIcon, EnvelopeIcon, LockIcon, UserIcon } from '@phosphor-icons/react'
import Field from '@/components/ui/field'
import AuthCard from '../AuthCard'

export default function RegisterClient() {
    const t = useTranslations('RegisterPage')
    const [loading, setLoading] = useState(false)
    const [problem, setProblem] = useState<'email' | 'age' | null>(null)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = Object.fromEntries(new FormData(e.currentTarget))
        setLoading(true)
        setProblem(null)
        try {
            const res = await fetch('/api/createuser', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
            })
            if (res.ok) return window.location.assign('/profile') // the API already signed them in
            if (res.status === 409) setProblem('email')
            else if (res.status === 403) setProblem('age')
            else toast.error(t(res.status === 429 ? 'errorTooMany' : isDown(res.status) ? 'errorUnavailable' : 'errorGeneric'))
        } catch { toast.error(t('errorUnavailable')) }
        setLoading(false)
    }

    return (
        <AuthCard title={t('subtitle')} footer={<>{t('hasAccount')} <Link href="/login" className="font-semibold text-[var(--primary-text)] hover:underline">{t('login')}</Link></>}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Field name="name" label={t('name')} icon={UserIcon} required autoComplete="nickname" maxLength={50} />
                <Field name="email" type="email" label={t('email')} icon={EnvelopeIcon} required autoComplete="email" error={problem === 'email' ? t('errorExists') : undefined} />
                <Field name="password" type="password" label={t('password')} hint={t('passwordHint')} icon={LockIcon} required autoComplete="new-password" minLength={8} maxLength={128} />
                <Field name="birth_date" type="date" label={t('birthDate')} hint={t('birthDateHint')} icon={CakeIcon} required autoComplete="bday"
                    min="1900-01-01" max={new Date().toISOString().slice(0, 10)} error={problem === 'age' ? t('errorAge') : undefined} />
                <button type="submit" disabled={loading} className="btn btn-primary w-full min-h-12">
                    {loading && <CircleNotchIcon size={16} className="animate-spin" />}
                    {t(loading ? 'submitting' : 'submit')}
                </button>
                <p className="text-xs leading-relaxed text-center text-[var(--text2)]">
                    {t.rich('legal', {
                        terms: text => <Link href="/terms" className="underline">{text}</Link>,
                        privacy: text => <Link href="/privacy" className="underline">{text}</Link>,
                    })}
                </p>
            </form>
        </AuthCard>
    )
}
