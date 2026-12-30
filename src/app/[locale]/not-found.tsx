import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { HouseIcon } from '@phosphor-icons/react/ssr'
import { pageMetadata } from '@/i18n/metadata'
import { Link } from '@/i18n/routing'

export const generateMetadata = pageMetadata('notFound')

export default function NotFound() {
  const t = useTranslations('ErrorPages')

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-[var(--bg)]">
      <div className="rise text-center max-w-md">
        <Image src="/brand/stickers/omg.webp" alt="" width={478} height={386} sizes="208px" className="w-52 h-auto mx-auto mb-2 -rotate-6" />
        <div aria-hidden="true" className="sticker-text text-8xl font-extrabold mb-4" style={{ fontFamily: 'var(--font-display)' }}>404</div>
        <h1 className="text-2xl font-bold mb-2 text-[var(--text)]">{t('notFound.title')}</h1>
        <p className="text-sm mb-8 text-[var(--text3)]">{t('notFound.description')}</p>
        <Link href="/" className="btn btn-primary">
          <HouseIcon size={16} />
          {t('notFound.home')}
        </Link>
      </div>
    </div>
  )
}
