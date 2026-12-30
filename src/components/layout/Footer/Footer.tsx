import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { BookOpenIcon, ChatCircleIcon, GlobeIcon, HeartIcon } from '@phosphor-icons/react/ssr';
import Logo from '@/components/logo';
import Flag, { LANGUAGES } from '@/components/ui/flag';
import SocialLinks from '@/components/social-links';
import { SignedIn } from '@/lib/session';

export default function Footer() {
  const t = useTranslations('Footer');
  const tc = useTranslations('Languages');

  return (
    <footer className="dark mt-auto overflow-hidden" style={{ background: '#130F54', color: 'var(--text)' }}>
      <div className="max-w-6xl mx-auto px-6 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-8">

          <div>
            <Link href="/" className="inline-block mb-3">
              <Logo className="h-12 w-auto" />
            </Link>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text2)' }}>
              {t('description')}
            </p>
            <div className="flex items-center gap-1.5 flex-wrap mb-5">
              {LANGUAGES.map(code => (
                <span
                  key={code}
                  className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full font-semibold"
                  style={{ background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)' }}
                >
                  <Flag code={code} size={15} />{tc(code)}
                </span>
              ))}
            </div>
            <SocialLinks />
          </div>

          <div>
            <h2 className="font-extrabold text-lg mb-4" style={{ color: 'var(--text)' }}>{t('explore')}</h2>
            <ul className="space-y-2.5">
              {[
                { href: '/languages', icon: GlobeIcon, label: t('languages') },
                { href: '/resources', icon: BookOpenIcon, label: t('resources') },
              ].map(item => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm flex items-center gap-2 min-h-6 transition-colors text-[var(--text2)] hover:text-[#FFC531]">
                    <item.icon size={13} /> {item.label}
                  </Link>
                </li>
              ))}
              <SignedIn>
                <li>
                  <Link href="/chat" className="text-sm flex items-center gap-2 min-h-6 transition-colors text-[var(--text2)] hover:text-[#FFC531]">
                    <ChatCircleIcon size={13} /> {t('chat')}
                  </Link>
                </li>
              </SignedIn>
            </ul>
          </div>

          <div>
            <h2 className="font-extrabold text-lg mb-4" style={{ color: 'var(--text)' }}>{t('company')}</h2>
            <ul className="space-y-2.5">
              {[
                { href: '/about', label: t('about') },
                { href: '/contact', label: t('contact') },
              ].map(item => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm transition-colors text-[var(--text2)] hover:text-[#FFC531]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-extrabold text-lg mb-4" style={{ color: 'var(--text)' }}>{t('legal')}</h2>
            <ul className="space-y-2.5">
              {[
                { href: '/privacy', label: t('privacyPolicy') },
                { href: '/terms', label: t('termsOfService') },
                { href: '/acknowledgments', label: t('acknowledgments') },
              ].map(item => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm transition-colors text-[var(--text2)] hover:text-[#FFC531]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t flex flex-col md:flex-row justify-between items-center gap-3" style={{ borderColor: 'var(--border)' }}>
          <p className="text-xs" style={{ color: 'var(--text3)' }}>
            &copy; {new Date().getFullYear()} Daisu. {t('allRightsReserved')}
          </p>
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text3)' }}>
            <span>{t('madeWith')}</span>
            <HeartIcon size={12} className="text-red-400" />
            <span>{t('inChile')} · Daisu</span>
          </div>
        </div>
        <p aria-hidden="true" className="text-center font-extrabold leading-[0.7] text-[30vw] lg:text-[22rem] mt-10 -mb-[0.12em] select-none text-[#6C4DE6]" style={{ fontFamily: 'var(--font-display)' }}>daisu</p>
      </div>
    </footer>
  );
}