"use client";

import { useLocale } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const NAMES = { es: "Español", en: "English" };

/**
 * Links to this same page in each language. They load it in full on purpose: a client
 * navigation replaces `<html>` and loses the theme that ThemeScript set on it.
 */
export function LocaleSwitcher({ label }: { label: string }) {
  const pathname = usePathname();
  const current = useLocale();
  return (
    <nav aria-label={label} className="flex items-center">
      {routing.locales.map((locale, i) => (
        <span key={locale} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className="text-muted">
              /
            </span>
          )}
          <a
            href={getPathname({ href: pathname, locale })}
            lang={locale}
            hrefLang={locale}
            // Starts with the visible text, for voice control (WCAG 2.5.3).
            aria-label={`${locale.toUpperCase()}, ${NAMES[locale]}`}
            aria-current={locale === current ? "true" : undefined}
            className="nav-link px-1.5"
          >
            {locale.toUpperCase()}
          </a>
        </span>
      ))}
    </nav>
  );
}
