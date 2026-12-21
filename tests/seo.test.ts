import { describe, expect, it } from "vitest";
import { checkSiteUrl } from "@/config/site";
import { pageAddresses, pageMetadata, sitemapEntries } from "@/lib/seo";
import { BODY_EN, contentWith, entry, load } from "./content-helpers";

const SITE = "https://demo.example";
const page = { path: "/projects/demo", translated: true };

describe("addresses of a page", () => {
  it("has its own canonical and both languages", () => {
    const languages = {
      es: `${SITE}/es/projects/demo`,
      en: `${SITE}/en/projects/demo`,
      "x-default": `${SITE}/es/projects/demo`,
    };
    expect(pageAddresses(page, "es", SITE)).toEqual({ canonical: languages.es, languages });
    expect(pageAddresses(page, "en", SITE)).toEqual({ canonical: languages.en, languages });
  });

  it("points to the Spanish page if there is no translation, and names no other", () => {
    const es = `${SITE}/es/projects/demo`;
    for (const locale of ["es", "en"] as const) {
      expect(pageAddresses({ ...page, translated: false }, locale, SITE)).toEqual({
        canonical: es,
        languages: { es, "x-default": es },
      });
    }
  });

  it("gives no address without a domain", () => {
    const text = { locale: "es", name: "Demo", title: "Uno", description: "Dos" } as const;
    expect(pageMetadata({ ...page, ...text }, null)).toEqual({ title: "Uno", description: "Dos" });
    expect(sitemapEntries({ projects: [] }, null)).toEqual([]);
  });
});

describe("sitemap", () => {
  it("has the published pages, without entries left out nor untranslated English pages", () => {
    const content = load(
      contentWith({
        "projects/nuevo.md": entry(),
        "projects/oculto.md": entry({ slug: "oculto", estado: "por-publicar" }),
        "projects/oculto.en.md": `---\ntitulo: Hidden\n---\n${BODY_EN}`,
      }),
    );
    const urls = sitemapEntries(content, SITE).map(({ url }) => url.slice(SITE.length));
    expect(urls.sort()).toEqual([
      "/en",
      "/en/about",
      "/en/projects",
      "/en/projects/demo-personal",
      "/es",
      "/es/about",
      "/es/projects",
      "/es/projects/demo-personal",
      "/es/projects/demo-trabajo",
      "/es/projects/nuevo",
    ]);
  });
});

describe("domain", () => {
  it("is required only in production", () => {
    expect(() => checkSiteUrl("production", null)).toThrow("SITE_URL");
    for (const environment of [undefined, "preview", "development"]) {
      expect(() => checkSiteUrl(environment, null)).not.toThrow();
    }
    expect(() => checkSiteUrl("production", SITE)).not.toThrow();
  });

  it.each(["demo.example", "http://demo.example", `${SITE}/`, `${SITE}/es`])("rejects %s", (site) => {
    expect(() => checkSiteUrl(undefined, site)).toThrow("SITE_URL");
  });
});
