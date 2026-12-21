import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Contact } from "@/components/contact";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { SiteNav } from "@/components/site-nav";
import { ThemeScript } from "@/components/theme-script";
import { ThemeToggle } from "@/components/theme-toggle";
import { LINKEDIN_URL } from "@/config/site";
import { routing } from "@/i18n/routing";
import { fontVariables } from "../fonts";
import "../globals.css";

// Fails the build if any route needs request-time rendering.
export const dynamic = "error";
// Anything not generated in the build is a 404.
export const dynamicParams = false;

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

/** Each page adds its description and its addresses. */
export async function generateMetadata(): Promise<Metadata> {
  const name = (await getTranslations("Site"))("name");
  return { title: { default: name, template: `%s · ${name}` } };
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const t = await getTranslations("Nav");
  const site = await getTranslations("Site");
  const nav = [
    { href: "/", text: t("home") },
    { href: "/projects", text: t("projects") },
    { href: "/about", text: t("about") },
  ];
  return (
    // ThemeScript adds `data-theme` before React starts.
    <html lang={locale} className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        {/* The client only needs the language: texts are passed as props. */}
        <NextIntlClientProvider messages={null}>
          <a
            href="#content"
            className="button button-primary fixed left-4 top-1.5 z-20 not-focus:sr-only"
          >
            {t("skip")}
          </a>
          <header className="site-header">
            <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-5 max-sm:text-[0.9375rem]">
              <SiteNav label={t("label")} items={nav} />
              <div className="flex items-center sm:gap-x-2">
                <LocaleSwitcher label={t("language")} />
                <ThemeToggle toLight={t("toLight")} toDark={t("toDark")} />
              </div>
            </div>
          </header>
          <p className="mb-4 hidden text-muted print:block">
            {site("name")} · {LINKEDIN_URL}
          </p>
          <main id="content" className="mx-auto w-full max-w-5xl grow px-5 pt-10 pb-20 md:pt-16">
            {children}
          </main>
          <footer className="site-footer mx-auto w-full max-w-5xl px-5 pb-10">
            <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-border pt-6 text-muted">
              <p>{site("name")}</p>
              <Contact />
            </div>
          </footer>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
