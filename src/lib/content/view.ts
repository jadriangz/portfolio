import { toString } from "mdast-util-to-string";
import { splitSections, type Locale, type Section } from "./body";
import type { Career } from "./career";
import type { PageText, Project } from "./load";
import { parseMarkdown } from "./rendered";

/** What pages need from the entries: pure functions, without reading any file. */

export type { Locale, Section };

const SUMMARY_LENGTH = 160;

/** Cuts at a word boundary. The result, ellipsis included, never exceeds `max`. */
export function truncate(text: string, max = SUMMARY_LENGTH): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max); // Leaves room for the ellipsis: the last space is dropped.
  const boundary = cut.lastIndexOf(" ");
  const kept = boundary > 0 ? cut.slice(0, boundary) : cut.slice(0, max - 1);
  return `${kept.replace(/[\s,;:.]+$/, "")}…`;
}

/** First paragraph of a section (the summary comes from Problema), as plain text. */
export function deriveSummary(section: string): string {
  const blocks = parseMarkdown(section).children;
  const source = blocks.find((node) => node.type === "paragraph") ?? blocks[0];
  return truncate(toString(source).replace(/\s+/g, " ").trim());
}

export interface LocalizedProject {
  titulo: string;
  resumen: string;
  sections: Section[];
  /** Language of these texts: `es` on an English page if the entry has no translation. */
  lang: Locale;
  /** Apart because a translation can leave it out: then it stays in Spanish. */
  rol: { text: string; lang: Locale };
}

export function localizeProject(project: Project, locale: Locale): LocalizedProject {
  const translation = locale === "en" ? project.en : undefined;
  const { titulo, resumen, body } = translation ?? project;
  const sections = splitSections(body);
  return {
    titulo,
    resumen: resumen ?? deriveSummary(sections[0].body),
    sections,
    lang: translation ? "en" : "es",
    rol: translation?.rol
      ? { text: translation.rol, lang: "en" }
      : { text: project.rol, lang: "es" },
  };
}

export function localizePage(page: PageText, locale: Locale) {
  const lang: Locale = locale === "en" && page.en !== undefined ? "en" : "es";
  const body = page[lang] ?? page.es;
  return { body, lang, resumen: deriveSummary(body) };
}

interface Period {
  inicio: string;
  fin: string | null;
}

/** Ongoing first, then the most recent end and the most recent start. */
export function byPeriod(a: Period, b: Period): number {
  const ONGOING = "9999-12";
  const compare = (x: string, y: string) => (x < y ? 1 : x > y ? -1 : 0);
  return compare(a.fin ?? ONGOING, b.fin ?? ONGOING) || compare(a.inicio, b.inicio);
}

/** Entries with `orden` first, ascending; the rest, and any tie, by period. */
export function byOrder(a: Project, b: Project): number {
  const [x, y] = [a.orden ?? Infinity, b.orden ?? Infinity];
  return x === y ? byPeriod(a, b) : x - y;
}

export const featuredProjects = (projects: readonly Project[]) =>
  projects.filter(({ destacado }) => destacado).sort(byOrder);

export interface CareerRow {
  employer: Career[number];
  /** Only published cases. */
  projects: Project[];
}

export function careerRows(career: Career, projects: readonly Project[]): CareerRow[] {
  return career.toSorted(byPeriod).map((employer) => ({
    employer,
    projects: projects
      .filter(({ empleador }) => empleador === employer.empleador)
      .sort(byOrder),
  }));
}

/** The two groups of the project list (RF9). */
export function groupProjects(career: Career, projects: readonly Project[]) {
  return {
    work: careerRows(career, projects).filter((row) => row.projects.length > 0),
    independent: projects.filter(({ tipo }) => tipo !== "trabajo").sort(byOrder),
  };
}
