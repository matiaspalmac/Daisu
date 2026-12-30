import Image from 'next/image'
import { useTranslations } from 'next-intl'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('LoginPage')
  return (
    <div className="min-h-screen grid lg:grid-cols-2" style={{ background: 'var(--bg)' }}>
      <div className="relative hidden lg:flex items-center overflow-hidden p-14 bg-[#6C4DE6]">
        <svg aria-hidden="true" viewBox="0 0 700 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" fill="none">
          <path d="M180-40C160 140 20 130 60 50S500 60 540 330 420 760 330 740 420 600 740 860" stroke="#FF6B00" strokeWidth="46" strokeLinecap="round" />
        </svg>
        <p className="relative text-5xl font-extrabold leading-tight text-white max-w-md" style={{ fontFamily: 'var(--font-display)' }}>{t('tagline')}</p>
        <Image src="/brand/stickers/hello.webp" alt="" width={491} height={234} sizes="208px" className="absolute top-[14%] right-[12%] w-52 h-auto rotate-6" />
        <Image src="/brand/stickers/smile.webp" alt="" width={337} height={337} sizes="208px" className="absolute top-[46%] right-[8%] w-28 h-auto" />
        <Image src="/brand/stickers/hola.webp" alt="" width={441} height={224} sizes="208px" className="absolute bottom-[12%] left-[10%] w-44 h-auto -rotate-6" />
        <Image src="/brand/stickers/ola.webp" alt="" width={387} height={287} sizes="208px" className="absolute bottom-[10%] right-[16%] w-36 h-auto rotate-6" />
      </div>
      <div className="flex items-center justify-center p-4">{children}</div>
    </div>
  )
}
