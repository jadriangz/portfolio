import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ProjectCard } from "@/components/project-card";
import { LINKEDIN_URL } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { featuredProjects, getContent, type Content } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return pageMetadata({
    locale: await getLocale(),
    path: "",
    translated: true,
    name: t("Site.name"),
    description: t("Home.headline"),
  });
}

/** Only counts: CI logs are public. */
function report({ validated, excluded }: Content) {
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  console.log(count(validated.projects, "entrada validada", "entradas validadas"));
  console.log(
    count(excluded, "entrada excluida por estado", "entradas excluidas por estado"),
  );
  console.log(count(validated.diagrams, "diagrama validado", "diagramas validados"));
}

export default async function HomePage() {
  const content = getContent();
  // Every page validates the content; a single one reports it.
  if ((await getLocale()) === routing.defaultLocale) report(content);
  const site = await getTranslations("Site");
  const t = await getTranslations("Home");
  const contact = await getTranslations("Contact");

  if (!content.home) throw new Error("content/pages/home.yaml is missing");

  return (
    <>
      <section>
        <h1 className="text-lg">{site("name")}</h1>
        <p className="mt-4 max-w-[20ch] text-4xl leading-[1.08] font-bold tracking-tight text-balance md:text-6xl">
          {t("headline")}
        </p>
        <p className="mt-6 max-w-[60ch] text-lg">{t("subheadline")}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link href="/projects" className="button button-primary">
            {t("projects")}
          </Link>
          <a href={LINKEDIN_URL} className="button">
            {contact("linkedin")}
          </a>
          <p className="text-muted">{contact("cv")}</p>
        </div>
      </section>

      <section className="entry mt-16">
        <h2 className="text-lg">{t("stack")}</h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-lg">
          {content.home.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-6 text-2xl">{t("featured")}</h2>
        {featuredProjects(content.projects).map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
        <p className="border-t border-border pt-6">
          <Link href="/projects" className="link">
            {t("all")}
          </Link>
        </p>
      </section>
    </>
  );
}
