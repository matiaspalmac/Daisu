"use client";

import { SHOW_PLANS } from '@/lib/constants/routes';
import { Link, usePathname } from '@/i18n/routing';
import { useState } from 'react';
import {
  BookIcon, BrainIcon, CaretDownIcon, ChatCircleIcon, FileTextIcon, HouseIcon,
  ListIcon, MagnifyingGlassIcon, MoonIcon, NewspaperIcon, SignOutIcon, SunIcon, UserIcon,
  UsersIcon, XIcon,
    CalendarIcon, CardsIcon, ChatTextIcon, TrophyIcon,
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
import Logo from '@/components/logo';

function toggleTheme() {
    localStorage.setItem('daisu-theme', document.documentElement.classList.toggle('dark') ? 'dark' : 'light');
}

export default function Header() {
    const { data: session, status } = useSession();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const t = useTranslations('Header');
    const pathname = usePathname();

    const navItems = [
        { href: "/languages", icon: BookIcon, label: t('languages') },
        { href: "/resources", icon: FileTextIcon, label: t('resources') },
        { href: "/news", icon: NewspaperIcon, label: t('news') },
        ...(SHOW_PLANS ? [{ href: "/membership", icon: UsersIcon, label: t('membership') }] : []),
        ...(session?.user ? [
            { href: "/quiz", icon: BrainIcon, label: t('quiz') },
            { href: "/chat", icon: ChatCircleIcon, label: t('chat') },
        ] : []),
    ];
    const mobileItems = session ? [...navItems, { href: '/search', icon: MagnifyingGlassIcon, label: t('search') }] : navItems;

    return (
        <nav
            className="sticky top-0 z-50 border-b"
            style={{
                height: 'var(--nav-h)',
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                boxShadow: '0 1px 3px var(--shadow)',
                backdropFilter: 'blur(8px)',
            }}
        >
            <div className="h-full flex items-center justify-between px-4 mx-auto" style={{ maxWidth: '1280px' }}>
                {/* Logo */}
                <Link href="/" aria-label="Daisu" className="flex-shrink-0">
                    <Logo className="h-8 w-auto" />
                </Link>

                {/* Nav items — desktop */}
                <div className="hidden lg:flex items-center gap-1">
                    {navItems.map((item) => {
                        const active = pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${active ? 'bg-[var(--primary-light)] text-[var(--primary-text)]' : 'text-[var(--text)] hover:bg-[var(--surface2)]'}`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Right side */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                    <LocaleSwitcher />

                    {/* Dark/Light toggle */}
                    <button
                        onClick={toggleTheme}
                        className="w-9 h-9 rounded-full flex max-[419px]:hidden items-center justify-center transition-colors bg-[var(--surface2)] text-[var(--text2)] hover:bg-[var(--surface3)] hover:text-[var(--text)]"
                        aria-label={t('theme')}
                    >
                        <SunIcon size={18} className="hidden dark:block" /><MoonIcon size={18} className="dark:hidden" />
                    </button>

                    {session && (
                        <Link href="/search" aria-label={t('search')} className="w-9 h-9 rounded-full max-sm:hidden flex items-center justify-center bg-[var(--surface2)] text-[var(--text2)] hover:bg-[var(--surface3)] hover:text-[var(--text)]">
                            <MagnifyingGlassIcon size={18} />
                        </Link>
                    )}
                    <NotificationBell />

                    {/* User menu */}
                    {session?.user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    className="flex flex-shrink-0 items-center gap-2 p-1 md:pr-2 rounded-full transition-all duration-150"
                                    style={{ background: 'var(--surface2)' }}
                                >
                                    {session.user.image ? (
                                        <img src={session.user.image} alt="" className="w-8 h-8 rounded-full object-cover" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--surface3)' }}>
                                            <UserIcon size={16} style={{ color: 'var(--text2)' }} />
                                        </div>
                                    )}
                                    <span className="text-sm font-medium hidden md:inline" style={{ color: 'var(--text)' }}>{session.user.name}</span>
                                    <CaretDownIcon size={14} className="hidden md:block" style={{ color: 'var(--text3)' }} />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52 rounded-xl p-1" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 4px 20px var(--shadow)' }}>
                                <DropdownMenuLabel className="px-3 py-2">
                                    <p className="text-xs" style={{ color: 'var(--text3)' }}>{t('account')}</p>
                                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{session.user.name}</p>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {!!session.user.isAdmin && (
                                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                        <Link href="/dashboard" className="flex items-center gap-3 py-2 px-3" style={{ color: 'var(--text)' }}>
                                            <HouseIcon size={16} style={{ color: 'var(--primary-text)' }} />
                                            <span>{t("dashboard")}</span>
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                    <Link href="/profile" className="flex items-center gap-3 py-2 px-3" style={{ color: 'var(--text)' }}>
                                        <UserIcon size={16} style={{ color: 'var(--primary-text)' }} />
                                        <span>{t("profile")}</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                    <Link href="/messages" className="flex items-center gap-3 py-2 px-3" style={{ color: 'var(--text)' }}>
                                        <ChatTextIcon size={16} style={{ color: 'var(--primary-text)' }} />
                                        <span>{t("messages")}</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                    <Link href="/vocabulary" className="flex items-center gap-3 py-2 px-3" style={{ color: 'var(--text)' }}>
                                        <CardsIcon size={16} style={{ color: 'var(--primary-text)' }} />
                                        <span>{t("vocabulary")}</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                    <Link href="/events" className="flex items-center gap-3 py-2 px-3" style={{ color: 'var(--text)' }}>
                                        <CalendarIcon size={16} style={{ color: 'var(--primary-text)' }} />
                                        <span>{t("events")}</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                    <Link href="/leaderboard" className="flex items-center gap-3 py-2 px-3" style={{ color: 'var(--text)' }}>
                                        <TrophyIcon size={16} style={{ color: 'var(--primary-text)' }} />
                                        <span>{t("leaderboard")}</span>
                                    </Link>
                                </DropdownMenuItem>
                                <div className="h-px my-1" style={{ background: 'var(--border)' }} />
                                <DropdownMenuItem onSelect={signOut} className="rounded-lg cursor-pointer" style={{ color: '#ef4444' }}>
                                    <SignOutIcon size={16} className="mr-3" />
                                    <span>{t("signOut")}</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : status === 'unauthenticated' && (
                        <Link href="/login" className="hidden sm:block px-5 py-2.5 rounded-full text-sm font-semibold text-white whitespace-nowrap transition-colors bg-[var(--primary)] hover:bg-[var(--primary-hover)]">
                            {t('signIn')}
                        </Link>
                    )}

                    {/* Mobile menu button */}
                    <button
                        className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center"
                        style={{ background: 'var(--surface2)', color: 'var(--text2)' }}
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={t('menu')}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <XIcon size={18} /> : <ListIcon size={18} />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileMenuOpen && (
                <div className="lg:hidden border-t py-2 px-4 flex flex-col gap-1" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                    {mobileItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium"
                            style={{ color: 'var(--text)' }}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <item.icon size={18} style={{ color: 'var(--primary-text)' }} />
                            {item.label}
                        </Link>
                    ))}
                    {status === 'unauthenticated' && (
                        <Link href="/login" onClick={() => setMobileMenuOpen(false)}
                            className="sm:hidden my-2 px-5 py-3 rounded-full text-sm font-semibold text-center text-white bg-[var(--primary)]">
                            {t('signIn')}
                        </Link>
                    )}
                </div>
            )}
        </nav>
    );
}