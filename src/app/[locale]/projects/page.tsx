import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ProjectCard } from "@/components/project-card";
import { getContent, groupProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Projects");
  return pageMetadata({
    locale: await getLocale(),
    path: "/projects",
    translated: true,
    name: (await getTranslations("Site"))("name"),
    title: t("title"),
    description: t("description"),
  });
}

export default async function ProjectsPage() {
  const locale = await getLocale();
  const t = await getTranslations("Projects");
  const { career, projects } = getContent();
  const { work, independent } = groupProjects(career, projects);

  return (
    <>
      <h1 className="text-4xl">{t("title")}</h1>
      {work.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl">{t("work")}</h2>
          {work.map(({ employer, projects: cases }) => (
            <div key={employer.empleador}>
              <p className="mt-2 mb-6 text-muted">{employer.nombre[locale]}</p>
              {cases.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          ))}
        </section>
      )}
      {independent.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl">{t("independent")}</h2>
          {independent.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </section>
      )}
    </>
  );
}
