import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: explicit }) => {
  // `explicit` comes from calls such as getTranslations({ locale }).
  const requested = explicit ?? (await rootLocale());
  // Other values never get here: the layout only admits the languages it generates.
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    timeZone: "UTC", // Periods are months, stored without a time zone.
  };
});
