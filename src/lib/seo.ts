import type { Metadata, MetadataRoute } from "next";
import { SITE_URL, siteUrl } from "@/config/site";
import { OG_SIZE } from "@/config/og";
import { routing } from "@/i18n/routing";
import type { Content, Locale } from "@/lib/content";

/** A page without its language: `""` for the home, `/projects` for the list. */
interface PageAddress {
  path: string;
  /** Without a translation, the English page shows the Spanish text. */
  translated: boolean;
}

/**
 * The version of a page to index, and its alternatives by language. A page without a translation
 * has a single version, the Spanish one: the English page points to it (Enmienda 5).
 */
export function pageAddresses(
  { path, translated }: PageAddress,
  locale: Locale,
  site: string | null = SITE_URL,
) {
  const url = (language: Locale) => siteUrl(`/${language}${path}`, site)!;
  const languages = routing.locales.filter((language) => language === "es" || translated);
  return {
    canonical: url(translated ? locale : "es"),
    languages: {
      ...Object.fromEntries(languages.map((language) => [language, url(language)])),
      "x-default": url(routing.defaultLocale),
    } as Record<string, string>,
  };
}

interface PageMetadata extends PageAddress {
  locale: Locale;
  /** Name of the site. Pages other than the home put their title before it. */
  name: string;
  title?: string;
  description: string;
  type?: "website" | "article";
}

/** Title, description, addresses and Open Graph of a page. */
export function pageMetadata(
  { locale, name, title, description, type = "website", ...page }: PageMetadata,
  site: string | null = SITE_URL,
): Metadata {
  const base: Metadata = { ...(title && { title }), description };
  // Every address must be absolute: without a domain there is none to give.
  if (!site) return base;
  const alternates = pageAddresses(page, locale, site);
  return {
    ...base,
    alternates,
    openGraph: {
      type,
      siteName: name,
      title: title ?? name,
      description,
      url: alternates.canonical,
      locale: page.translated ? locale : "es",
      images: [{ url: siteUrl(`/og/${locale}.png`, site)!, ...OG_SIZE, alt: name }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Every page to index: the published entries, and no English page that shows Spanish text. */
export function sitemapEntries(
  { projects, about }: Pick<Content, "projects" | "about">,
  site: string | null = SITE_URL,
): MetadataRoute.Sitemap {
  if (!site) return [];
  const pages: PageAddress[] = [
    { path: "", translated: true },
    { path: "/projects", translated: true },
    { path: "/about", translated: about?.en !== undefined },
    ...projects.map(({ slug, en }) => ({ path: `/projects/${slug}`, translated: en !== undefined })),
  ];
  return pages.flatMap((page) =>
    routing.locales
      .filter((locale) => locale === "es" || page.translated)
      .map((locale) => {
        const { canonical, languages } = pageAddresses(page, locale, site);
        return { url: canonical, alternates: { languages } };
      }),
  );
}
