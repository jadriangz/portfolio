import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { localizeProject, type Project } from "@/lib/content";
import { Period } from "./period";

export function ProjectCard({ project }: { project: Project }) {
  const t = useTranslations("Projects");
  const { titulo, resumen, lang } = localizeProject(project, useLocale());
  return (
    <article className="entry">
      <p className="text-muted">
        <Period start={project.inicio} end={project.fin} paused={project.estado === "pausado"} />
        <span className="max-md:before:content-['_·_'] md:block">
          {t(`kind.${project.tipo}`)}
        </span>
      </p>
      <div className="max-w-[60ch]">
        <h3 lang={lang} className="text-xl">
          <Link href={`/projects/${project.slug}`} className="link">
            {titulo}
          </Link>
        </h3>
        <p lang={lang} className="mt-2">
          {resumen}
        </p>
      </div>
    </article>
  );
}
