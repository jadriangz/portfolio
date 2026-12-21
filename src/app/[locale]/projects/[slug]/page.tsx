import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { DiagramFigure, DiagramPrint } from "@/components/diagram";
import { FallbackNotice } from "@/components/fallback-notice";
import { Markdown } from "@/components/markdown";
import { Period } from "@/components/period";
import { getContent, localizeProject } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

// An entry left out by its `estado` has no page, not even on request.
export const dynamicParams = false;

export const generateStaticParams = () =>
  getContent().projects.map(({ slug }) => ({ slug }));

type Props = PageProps<"/[locale]/projects/[slug]">;

async function getProject({ params }: Props) {
  const { slug } = await params;
  const project = getContent().projects.find((item) => item.slug === slug);
  if (!project) throw new Error("This project is not published");
  return { project, text: localizeProject(project, await getLocale()) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { project, text } = await getProject(props);
  return pageMetadata({
    locale: await getLocale(),
    path: `/projects/${project.slug}`,
    translated: project.en !== undefined,
    name: (await getTranslations("Site"))("name"),
    title: text.titulo,
    description: text.resumen,
    type: "article",
  });
}

export default async function ProjectPage(props: Props) {
  const { project, text } = await getProject(props);
  const locale = await getLocale();
  const t = await getTranslations("Case");
  // In the language of the text, which is not the one of the page without a translation.
  const title = await getTranslations({ locale: text.lang, namespace: "Case.section" });
  const links = (["repo", "demo", "caso"] as const).flatMap((kind) => {
    const url = project.enlaces[kind];
    return url ? [{ kind, url }] : [];
  });

  // `tier` and `metodologia` are internal: never shown (Enmienda 2).
  const facts = [
    { label: t("role"), value: <span lang={text.rol.lang}>{text.rol.text}</span> },
    {
      label: t("period"),
      value: (
        <Period start={project.inicio} end={project.fin} paused={project.estado === "pausado"} />
      ),
    },
    {
      label: t("type"),
      value: t(project.tipo === "trabajo" ? "work" : "independent"),
    },
    { label: t("stack"), value: project.stack.join(", ") },
  ];

  return (
    <article>
      {text.lang !== locale && <FallbackNotice>{t("fallback")}</FallbackNotice>}
      <header>
        <h1 lang={text.lang} className="max-w-[24ch] text-4xl md:text-5xl print:max-w-none print:text-3xl">
          {text.titulo}
        </h1>
        <p lang={text.lang} className="mt-5 max-w-[60ch] text-xl print:mt-2 print:max-w-none print:text-lg">
          {text.resumen}
        </p>
        <dl className="case-facts mt-10 border-b border-border print:mt-4">
          {facts.map(({ label, value }) => (
            <div key={label} className="entry">
              <dt className="text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          {links.length > 0 && (
            <div className="entry">
              <dt className="text-muted">{t("links")}</dt>
              {links.map(({ kind, url }) => (
                <dd key={kind} className="md:col-start-2 print:col-start-2">
                  <a href={url} className="link">
                    {t(`link.${kind}`)}
                  </a>
                </dd>
              ))}
            </div>
          )}
        </dl>
      </header>

      <div className="mt-12 gap-8 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] print:mt-4 print:block">
        <nav aria-label={t("sections")} className="max-lg:hidden print:hidden">
          <ul lang={text.lang} className="sticky top-[calc(var(--header-height)+1.5rem)]">
            {text.sections.map(({ key }) => (
              <li key={key}>
                <a href={`#${key}`} className="block py-1.5 text-muted hover:text-accent hover:underline">
                  {title(key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div lang={text.lang}>
          {text.sections.map(({ key, body }) => (
            <section key={key} id={key} className="scroll-mt-6 not-first:mt-12 print:not-first:mt-3">
              <h2 className="mb-4 text-2xl print:mb-1 print:text-lg">{title(key)}</h2>
              <div className="prose">
                <Markdown>{body}</Markdown>
              </div>
              {key === "solution" && project.diagram && <DiagramFigure diagram={project.diagram} />}
            </section>
          ))}
        </div>
      </div>
      {project.diagram && <DiagramPrint diagram={project.diagram} slug={project.slug} />}
    </article>
  );
}
