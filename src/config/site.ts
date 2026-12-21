/** Public contact of v1 (RF1). The email is optional: it depends on the domain (Enmienda 5). */
export const LINKEDIN_URL = "https://www.linkedin.com/in/jadriangz/";

/**
 * Origin of the site, such as `https://demo.example`. Missing until the last step of H4, when
 * the domain exists: nothing shows a made-up URL. `null` and not `undefined`, which as an
 * argument would mean "use this value".
 */
export const SITE_URL: string | null = null;

/** Address of a path of the site, or nothing while there is no domain. */
export function siteUrl(path: string, site: string | null = SITE_URL): string | undefined {
  return site ? new URL(path, site).href : undefined;
}

/** Public address of a case, or nothing while there is no domain. */
export function caseUrl(
  locale: string,
  slug: string,
  site: string | null = SITE_URL,
): string | undefined {
  return siteUrl(`/${locale}/projects/${slug}`, site);
}

/** Stops a production build in Vercel without a domain: it would have no canonical nor sitemap. */
export function checkSiteUrl(
  environment: string | undefined,
  site: string | null = SITE_URL,
): void {
  if (environment === "production" && !site) {
    throw new Error("SITE_URL is missing in src/config/site.ts: a production build needs it");
  }
  if (site && (!URL.canParse(site) || !/^https:$/.test(new URL(site).protocol) || new URL(site).origin !== site)) {
    throw new Error("SITE_URL must be an https origin, without a path or a final slash");
  }
}
