import { CircleNotchIcon, EyeIcon, ProhibitIcon, UsersIcon } from '@phosphor-icons/react'
import { useLocale, useTranslations } from 'next-intl'
import Avatar from '@/components/ui/avatar'
import { Link } from '@/i18n/routing'
import { apiFetch } from '@/lib/api/client'
import { useApi } from '@/lib/hooks/use-api'
import { toast } from '@/lib/toast'
import { Card } from './shared'

interface Person { id: number; name: string; image: string }

export default function Connections({ user }: { user: string }) {
  const t = useTranslations('ProfilePage')
  const locale = useLocale()
  const followers = useApi<Person[]>(`${user}/followers`)
  const blocked = useApi<Person[]>(`${user}/blocked`)
  const views = useApi<Array<{ id: number; name: string; viewed_at: string }>>(`${user}/profile-views`)

  const unblock = async (id: number) => {
    const res = await apiFetch(`${user}/unblock`, { method: 'POST', body: JSON.stringify({ blockedUserId: id }) }).catch(() => null)
    if (!res?.ok) return toast.error(t('toast.error'))
    blocked.reload()
    toast.success(t('connections.unblocked'))
  }

  if (followers.error) return <p role="alert" className="py-12 text-center text-sm text-[var(--danger)]">{t('loadError')}</p>
  if (!followers.data) return <CircleNotchIcon size={28} className="animate-spin mx-auto my-12 text-[var(--primary-text)]" />
  return (
    <>
      <Card icon={UsersIcon} title={t('connections.followers', { count: followers.data.length })}>
        {followers.data.length === 0 ? (
          <p className="text-sm text-[var(--text2)]">{t('connections.noFollowers')} <Link href="/search" className="font-semibold underline text-[var(--primary-text)]">{t('connections.findPeople')}</Link></p>
        ) : (
          <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-2">
            {followers.data.map(f => (
              <li key={f.id}>
                <Link href={`/chat?user=${f.id}`} className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[var(--surface2)]">
                  <Avatar id={f.id} name={f.name} image={f.image} size={40} /><span className="text-sm font-semibold truncate">{f.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {!!views.data?.length && (
        <Card icon={EyeIcon} title={t('connections.profileViews', { count: views.data.length })}>
          <ul className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]" tabIndex={0} aria-label={t('connections.profileViews', { count: views.data.length })}>
            {views.data.map(v => (
              <li key={v.id} className="flex justify-between gap-3 py-2 text-sm">
                <span className="min-w-0 truncate">{v.name}</span><span className="text-[var(--text2)]">{new Date(v.viewed_at).toLocaleDateString(locale)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {!!blocked.data?.length && (
        <Card icon={ProhibitIcon} title={t('connections.blockedUsers', { count: blocked.data.length })}>
          <ul className="space-y-2">
            {blocked.data.map(u => (
              <li key={u.id} className="flex items-center gap-2.5">
                <Avatar id={u.id} name={u.name} image={u.image} size={36} /><span className="flex-1 min-w-0 truncate text-sm font-semibold">{u.name}</span>
                <button onClick={() => unblock(u.id)} className="btn btn-quiet btn-sm">{t('connections.unblock')}</button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
