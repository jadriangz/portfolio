import { defineRouting } from "next-intl/routing";

// No proxy (ADR-2): the language is always in the URL, and nothing detects or stores it.
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "always",
  localeDetection: false,
  localeCookie: false,
});
