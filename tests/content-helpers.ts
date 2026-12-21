import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach } from "vitest";
import { ContentError } from "@/lib/content/errors";
import { loadContent, type LoadOptions } from "@/lib/content/load";

export const fixture = (name: string) =>
  fileURLToPath(new URL(`./fixtures/content/${name}`, import.meta.url));

export const VALID_DIAGRAM = readFileSync(fixture("valid/diagrams/demo-trabajo.yaml"), "utf8");
export const VALID_CAREER = readFileSync(fixture("valid/trayectoria.yaml"), "utf8");

export function load(root: string, overrides: Partial<LoadOptions> = {}) {
  return loadContent({
    projectsDir: path.join(root, "projects"),
    assetsDir: path.join(root, "assets"),
    diagramsDir: path.join(root, "diagrams"),
    pagesDir: path.join(root, "pages"),
    messagesDir: path.join(root, "..", "no-messages"),
    careerFile: path.join(root, "trayectoria.yaml"),
    blocklist: ["acme ficticia"],
    today: "2026-06-15",
    ...overrides,
  });
}

export function failure(run: () => unknown): ContentError {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error;
    throw error;
  }
  throw new Error("Expected a ContentError");
}

export const codes = (error: ContentError) => error.issues.map(({ code }) => code);

const temporary: string[] = [];
afterEach(() => {
  for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true });
});

/** Copy of the valid fixture plus the given files, as paths relative to content/. */
export function contentWith(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), "portfolio-content-"));
  temporary.push(root);
  cpSync(fixture("valid"), root, { recursive: true });
  for (const [file, text] of Object.entries(files)) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  return root;
}

const FIELDS = {
  slug: "nuevo",
  titulo: "Nuevo",
  tipo: "personal",
  visibilidad: "publico",
  estado: "en-curso",
  inicio: "2026-01",
  fin: "null",
  tier: "1",
  metodologia: "ninguna",
  rol: "Desarrollo",
  stack: "[Node.js]",
  destacado: "false",
};

const bodyWith = (titles: string[], text: string) =>
  titles.map((title) => `## ${title}\n\n${text}\n`).join("\n");

export const BODY = bodyWith(
  ["Problema", "Enfoque", "Solución", "Cómo se usó Claude Code", "Resultados", "Aprendizajes"],
  "Texto.",
);
export const BODY_EN = bodyWith(
  ["Problem", "Approach", "Solution", "How Claude Code was used", "Results", "Lessons learned"],
  "Text.",
);

/** An entry for `nuevo.md`. Values are raw YAML; null removes the field. */
export function entry(fields: Record<string, string | null> = {}, body = BODY): string {
  const lines = Object.entries({ ...FIELDS, ...fields })
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join("\n")}\n---\n${body}`;
}

/** Loads the valid fixture plus `nuevo.md` and returns the formatted error. */
export function entryError(text: string): ContentError {
  return failure(() => load(contentWith({ "projects/nuevo.md": text })));
}
