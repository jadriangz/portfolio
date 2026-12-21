import type { FileIssue } from "./errors";

/** Section titles of the template, in order (docs/dossier.md, section 6). */
const TITLES = {
  es: {
    problem: "Problema",
    approach: "Enfoque",
    solution: "Solución",
    claude: "Cómo se usó Claude Code",
    results: "Resultados",
    lessons: "Aprendizajes",
  },
  en: {
    problem: "Problem",
    approach: "Approach",
    solution: "Solution",
    claude: "How Claude Code was used",
    results: "Results",
    lessons: "Lessons learned",
  },
} as const;

export type Locale = keyof typeof TITLES;
export type SectionKey = keyof (typeof TITLES)["es"];
/** A text exactly as the Markdown component gets it. */
export interface MarkdownText {
  body: string;
  /** Line (1-based) of the original text where `body` starts. */
  line: number;
}

/** Markdown below a title. Pages take the title from the UI texts. */
export interface Section extends MarkdownText {
  key: SectionKey;
}

export function trimText(text: string): MarkdownText {
  const blank = text.slice(0, text.length - text.trimStart().length);
  return { body: text.trim(), line: blank.split("\n").length };
}

const KEYS = Object.keys(TITLES.es) as SectionKey[];
const SECTIONS = KEYS.length;
const HEADING = /^ {0,3}##(?:[ \t]|$)/;
const FENCE_OPEN = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/;

/** Indexes of the level 2 headings, skipping fenced code blocks. */
function findHeadings(lines: readonly string[]): number[] {
  const headings: number[] = [];
  let fence: string | null = null;
  lines.forEach((line, i) => {
    if (fence !== null) {
      const marker = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)?.[1];
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      return;
    }
    fence = FENCE_OPEN.exec(line)?.[1] ?? null;
    if (HEADING.test(line)) headings.push(i);
  });
  return headings;
}

/** Title without its `##` marks, nor the note in parentheses that the template allows. */
const titleOf = (line: string) =>
  line
    .replace(/^ {0,3}##/, "")
    .replace(/[ \t]+#+[ \t]*$/, "")
    .trim()
    .replace(/ \(.*\)$/, "")
    .normalize("NFC");

/** The title lines as written. Their notes are not published, but the repository is public. */
export function sectionTitles(body: string): MarkdownText[] {
  const lines = body.split("\n");
  return findHeadings(lines).map((index) => ({ body: lines[index], line: index + 1 }));
}

/** The 6 sections of a valid body. Their position is reliable: validateBody() checks titles. */
export function splitSections(body: string): Section[] {
  const lines = body.split("\n");
  const headings = findHeadings(lines);
  return KEYS.map((key, i) => {
    const start = headings[i] + 1;
    const { body: text, line } = trimText(lines.slice(start, headings[i + 1]).join("\n"));
    return { key, body: text, line: start + line };
  });
}

/**
 * Exactly the 6 `##` sections of the template, with its titles and in its order, none empty
 * and nothing before the first one.
 */
export function validateBody(body: string, firstLine: number, lang: Locale): FileIssue[] {
  const lines = body.split("\n");
  const headings = findHeadings(lines);
  const issueAt = (index: number): FileIssue => ({
    code: "INVALID_BODY",
    line: firstLine + index,
    field: "cuerpo",
  });
  const issues: FileIssue[] = [];

  const firstText = lines.findIndex((line) => line.trim() !== "");
  if (firstText !== -1 && firstText !== headings[0]) issues.push(issueAt(firstText));

  if (headings.length !== SECTIONS) {
    // The first extra heading or, if some are missing, the last one found.
    issues.push(issueAt(headings[SECTIONS] ?? headings.at(-1) ?? 0));
  } else {
    headings.forEach((start, i) => {
      if (titleOf(lines[start]) !== TITLES[lang][KEYS[i]]) issues.push(issueAt(start));
    });
  }

  headings.forEach((start, i) => {
    const content = lines.slice(start + 1, headings[i + 1]);
    if (content.every((line) => line.trim() === "")) issues.push(issueAt(start));
  });
  return issues;
}
