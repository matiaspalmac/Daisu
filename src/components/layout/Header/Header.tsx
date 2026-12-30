"use client";

import { SHOW_PLANS } from '@/lib/constants/routes';
import { Link, usePathname } from '@/i18n/routing';
import { useState } from 'react';
import {
  BookIcon, BrainIcon, CalendarIcon, CardsIcon, CaretDownIcon, ChatCircleIcon, ChatTextIcon, FileTextIcon,
  ListIcon, MagnifyingGlassIcon, MoonIcon, NewspaperIcon, ShieldIcon, SignOutIcon, SunIcon, TrophyIcon,
  UserIcon, UsersIcon, XIcon,
} from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import LocaleSwitcher from '@/components/layout/LocaleSwitcher';
import NotificationBell from '@/features/notifications/NotificationBell';
import { signOut, useSession } from '@/lib/session';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Avatar from '@/components/ui/avatar';
import Logo from '@/components/logo';

const ROUND = 'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors bg-[var(--surface2)] text-[var(--text2)] hover:bg-[var(--surface3)] hover:text-[var(--text)]';

function toggleTheme() {
    localStorage.setItem('daisu-theme', document.documentElement.classList.toggle('dark') ? 'dark' : 'light');
}

const ThemeIcon = () => <><SunIcon size={18} className="hidden dark:block" /><MoonIcon size={18} className="dark:hidden" /></>;

export default function Header() {
    const { data: session, status } = useSession();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const t = useTranslations('Header');
    const pathname = usePathname();
    const user = session?.user;

    // With an account, what people come to do goes first
    const navItems = [
        ...(user ? [
            { href: "/chat", icon: ChatCircleIcon, label: t('chat') },
            { href: "/events", icon: CalendarIcon, label: t('events') },
            { href: "/quiz", icon: BrainIcon, label: t('quiz') },
        ] : []),
        { href: "/languages", icon: BookIcon, label: t('languages') },
        { href: "/resources", icon: FileTextIcon, label: t('resources') },
        { href: "/news", icon: NewspaperIcon, label: t('news') },
        ...(SHOW_PLANS ? [{ href: "/membership", icon: UsersIcon, label: t('membership') }] : []),
    ];
    const mobileItems = user ? [...navItems, { href: '/search', icon: MagnifyingGlassIcon, label: t('search') }] : navItems;
    const accountItems = [
        ...(user?.isAdmin ? [{ href: '/dashboard', icon: ShieldIcon, label: t('dashboard') }] : []),
        { href: '/profile', icon: UserIcon, label: t('profile') },
        { href: '/messages', icon: ChatTextIcon, label: t('messages') },
        { href: '/vocabulary', icon: CardsIcon, label: t('vocabulary') },
        { href: '/leaderboard', icon: TrophyIcon, label: t('leaderboard') },
    ];
    const current = (href: string) => pathname.startsWith(href) ? 'page' as const : undefined;

    return (
        <header className="sticky top-0 z-50 h-[var(--nav-h)] bg-[var(--surface)] border-b border-[var(--border)] shadow-[0_1px_3px_var(--shadow)]"
            onKeyDown={e => { if (e.key === 'Escape') setMobileMenuOpen(false); }}>
            <div className="h-full flex items-center justify-between gap-3 px-4 mx-auto max-w-[1280px]">
                <Link href="/" aria-label="Daisu" className="flex-shrink-0 rounded-lg">
                    <Logo className="h-8 w-auto" />
                </Link>

                <nav aria-label={t('main')} className="hidden lg:flex items-center gap-1">
                    {navItems.map(item => (
                        <Link key={item.href} href={item.href} aria-current={current(item.href)}
                            className="px-3 xl:px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors text-[var(--text)] hover:bg-[var(--surface2)] aria-[current]:bg-[var(--primary-light)] aria-[current]:text-[var(--primary-text)]">
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-1.5 sm:gap-2">
                    <LocaleSwitcher />
                    <button onClick={toggleTheme} aria-label={t('theme')} title={t('theme')} className={`${ROUND} max-sm:hidden`}><ThemeIcon /></button>
                    {user && <Link href="/search" aria-label={t('search')} title={t('search')} className={`${ROUND} max-sm:hidden`}><MagnifyingGlassIcon size={18} /></Link>}
                    <NotificationBell />

                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex flex-shrink-0 items-center gap-2 p-0.5 xl:pr-2.5 rounded-full transition-colors bg-[var(--surface2)] hover:bg-[var(--surface3)]">
                                    <span className="sr-only">{t('account')}: </span>
                                    <Avatar id={user.id} name={user.name} image={user.image} size={32} />
                                    <span className="text-sm font-medium max-xl:sr-only max-w-32 truncate">{user.name}</span>
                                    <CaretDownIcon size={14} aria-hidden="true" className="max-xl:hidden text-[var(--text3)]" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 rounded-xl p-1 bg-[var(--surface)] border border-[var(--border)] shadow-lg">
                                <DropdownMenuLabel className="px-3 py-2">
                                    <p className="text-xs font-normal text-[var(--text3)]">{t('account')}</p>
                                    <p className="text-sm font-semibold truncate text-[var(--text)]">{user.name}</p>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {accountItems.map(item => (
                                    <DropdownMenuItem key={item.href} asChild className="rounded-lg cursor-pointer">
                                        <Link href={item.href} className="flex items-center gap-3 py-2 px-3 text-[var(--text)]">
                                            <item.icon size={16} className="text-[var(--primary-text)]" />
                                            {item.label}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onSelect={signOut} className="flex items-center gap-3 py-2 px-3 rounded-lg cursor-pointer text-[var(--danger)]">
                                    <SignOutIcon size={16} />
                                    {t("signOut")}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : status === 'unauthenticated' && (
                        <Link href="/login" className="btn btn-primary rounded-full max-sm:hidden whitespace-nowrap">{t('signIn')}</Link>
                    )}

                    <button className={`${ROUND} lg:hidden`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={t('menu')} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu">
                        {mobileMenuOpen ? <XIcon size={18} /> : <ListIcon size={18} />}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <nav id="mobile-menu" aria-label={t('menu')} className="lg:hidden max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto border-y border-[var(--border)] py-2 px-4 flex flex-col gap-1 bg-[var(--surface)] shadow-lg">
                    {mobileItems.map(item => (
                        <Link key={item.href} href={item.href} aria-current={current(item.href)} onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium aria-[current]:bg-[var(--primary-light)] aria-[current]:text-[var(--primary-text)]">
                            <item.icon size={18} className="text-[var(--primary-text)]" />
                            {item.label}
                        </Link>
                    ))}
                    <button onClick={toggleTheme} className="sm:hidden flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left">
                        <span className="text-[var(--primary-text)]"><ThemeIcon /></span>{t('theme')}
                    </button>
                    {status === 'unauthenticated' && (
                        <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary sm:hidden my-2 min-h-12 rounded-full">{t('signIn')}</Link>
                    )}
                </nav>
            )}
        </header>
    );
}
