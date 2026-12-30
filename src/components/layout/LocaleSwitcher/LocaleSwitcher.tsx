"use client";

import { useLocale, useTranslations, type Locale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { CaretDownIcon, GlobeIcon } from '@phosphor-icons/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const locales: { code: Locale; name: string; flag: string }[] = [
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'pt-BR', name: 'Português', flag: '🇧🇷' },
];

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Header');

  const current = locales.find(l => l.code === locale) || locales[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={t('changeLanguage')}
          className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm transition-colors border border-[var(--border)] text-[var(--text2)] bg-[var(--surface2)] hover:bg-[var(--surface3)]"
        >
          <GlobeIcon size={14} />
          <span className="hidden sm:inline">{current.flag} {current.name}</span>
          <span className="sm:hidden font-bold text-xs">{current.flag}</span>
          <CaretDownIcon size={12} className="max-[419px]:hidden transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-xl p-1 min-w-[140px]"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 4px 16px var(--shadow)' }}>
        {locales.map((l) => (
          <DropdownMenuItem key={l.code} asChild className="rounded-lg cursor-pointer">
            <Link href={pathname} locale={l.code}
              className="flex items-center gap-2.5 px-3 py-2 text-sm"
              style={{ color: l.code === locale ? 'var(--primary-text)' : 'var(--text)', fontWeight: l.code === locale ? 600 : 400 }}>
              <span className="text-base">{l.flag}</span>
              <span>{l.name}</span>
              {l.code === locale && <span className="ml-auto text-[10px] font-bold" style={{ color: 'var(--primary-text)' }}>✓</span>}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}