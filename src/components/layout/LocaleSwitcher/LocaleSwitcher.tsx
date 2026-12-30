"use client";

import { useLocale, useTranslations, type Locale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Flag from '@/components/ui/flag';

const locales: { code: Locale; name: string; flag: string }[] = [
  { code: 'es', name: 'Español', flag: 'es' },
  { code: 'en', name: 'English', flag: 'en' },
  { code: 'pt-BR', name: 'Português', flag: 'pt' },
];

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Header');

  const current = locales.find(l => l.code === locale) || locales[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="group flex items-center gap-1.5 h-9 px-2.5 rounded-full text-sm font-medium transition-colors text-[var(--text2)] bg-[var(--surface2)] hover:bg-[var(--surface3)] hover:text-[var(--text)]">
          <span className="sr-only">{t('changeLanguage')}: </span>
          <Flag code={current.flag} />
          <span className="max-xl:sr-only">{current.name}</span>
          <CaretDownIcon size={12} aria-hidden="true" className="transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-xl p-1 min-w-40 bg-[var(--surface)] border border-[var(--border)] shadow-lg">
        {locales.map((l) => (
          <DropdownMenuItem key={l.code} asChild className="rounded-lg cursor-pointer">
            <Link href={pathname} locale={l.code} lang={l.code} aria-current={l.code === locale || undefined}
              className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text)] aria-[current]:font-semibold aria-[current]:text-[var(--primary-text)]">
              <Flag code={l.flag} />
              <span>{l.name}</span>
              {l.code === locale && <CheckIcon size={14} weight="bold" className="ml-auto" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
