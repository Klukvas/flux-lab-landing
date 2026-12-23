'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { locales, type Locale } from '@/i18n/config';

export function LocaleSwitcher() {
  const locale = useLocale() as Locale;
  const t = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();

  function handleLocaleChange(newLocale: Locale) {
    const suffix = pathname === "/projects/autoflow" || (pathname === "/contact" && new URLSearchParams(window.location.search).get("af") === "1")
      ? `${window.location.search}${window.location.hash}` : "";
    router.replace(`${pathname}${suffix}`, { locale: newLocale });
  }

  const otherLocale = locales.find((l) => l !== locale) as Locale;

  return (
    <button
      type="button"
      onClick={() => handleLocaleChange(otherLocale)}
      className="pressable rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-foreground dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-foreground"
      aria-label={t(`switchLanguage.${otherLocale}`)}
    >
      {otherLocale.toUpperCase()}
    </button>
  );
}
