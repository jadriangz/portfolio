import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { FallbackNotice } from "@/components/fallback-notice";
import { Markdown } from "@/components/markdown";
import { Period } from "@/components/period";
import { Link } from "@/i18n/navigation";
import { careerRows, getContent, localizePage, localizeProject } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

async function getAbout() {
  const { about } = getContent();
  if (!about) throw new Error("content/pages/about.md is missing");
  return localizePage(about, await getLocale());
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  const { resumen } = await getAbout();
  return pageMetadata({
    locale: await getLocale(),
    path: "/about",
    translated: getContent().about?.en !== undefined,
    name: (await getTranslations("Site"))("name"),
    title: t("title"),
    description: resumen,
  });
}

export default async function AboutPage() {
  const locale = await getLocale();
  const t = await getTranslations("About");
  const about = await getAbout();
  const { career, projects } = getContent();

  return (
    <>
      {about.lang !== locale && <FallbackNotice>{t("fallback")}</FallbackNotice>}
      <h1 className="text-4xl">{t("title")}</h1>
      <div lang={about.lang} className="prose mt-8 text-lg">
        <Markdown>{about.body}</Markdown>
      </div>
      <section className="mt-16">
        <h2 className="mb-6 text-2xl">{t("career")}</h2>
        <ol>
          {careerRows(career, projects).map(({ employer, projects: cases }) => (
            <li key={employer.empleador} className="entry">
              <p className="text-muted">
                <Period start={employer.inicio} end={employer.fin} />
              </p>
              <div className="max-w-[60ch]">
                <h3 className="text-xl">{employer.rol[locale]}</h3>
                <p className="mt-1 text-muted">{employer.nombre[locale]}</p>
                <p className="mt-3">{employer.resumen[locale]}</p>
                {cases.map((project) => {
                  const { titulo, lang } = localizeProject(project, locale);
                  return (
                    <p key={project.slug} className="mt-3">
                      {t("case")}:{" "}
                      <Link href={`/projects/${project.slug}`} lang={lang} className="link">
                        {titulo}
                      </Link>
                    </p>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
