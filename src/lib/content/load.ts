import { readdirSync, readFileSync, type Dirent } from "node:fs";
import path from "node:path";
import { findBlocklistLines, matchesBlocklist, type Blocklist } from "./blocklist";
import {
  sectionTitles,
  splitSections,
  trimText,
  validateBody,
  type MarkdownText,
} from "./body";
import { validateCareer, type Career } from "./career";
import { validateDiagram, type Diagram } from "./diagram";
import { ContentError, type ContentIssue, type FileIssue } from "./errors";
import { parseFrontmatter } from "./frontmatter";
import { validateHome, type Home } from "./home";
import { readRendered } from "./rendered";
import {
  DIAGRAM_FILE,
  isPublishable,
  PROJECT_FILE,
  validateProject,
  validateTranslation,
  type ProjectMeta,
  type TranslationMeta,
} from "./schema";
import { parseYamlFile, type YamlFile } from "./yaml-file";

export interface LoadOptions {
  projectsDir: string;
  assetsDir: string;
  diagramsDir: string;
  pagesDir: string;
  /** UI texts. Outside content/, but published too: only scanned with the blocklist. */
  messagesDir: string;
  careerFile: string;
  blocklist: Blocklist;
  /** UTC date as YYYY-MM-DD. */
  today: string;
}

export interface Project extends ProjectMeta {
  body: string;
  en?: TranslationMeta & { body: string };
  diagram?: Diagram;
}

/** Text of a page, in Markdown. */
export interface PageText {
  es: string;
  en?: string;
}

export interface Content {
  /** Publishable entries only: `idea` and `por-publicar` are validated but left out. */
  projects: Project[];
  career: Career;
  about?: PageText;
  home?: Home;
  /** Everything that passed validation, excluded entries included. */
  validated: { projects: number; diagrams: number };
  /** Entries left out because of their `estado`. */
  excluded: number;
}

const PAGE_FILES = { es: "about.md", en: "about.en.md", home: "home.yaml" };
/** Notice of the license of content/. The only file admitted there that no page shows. */
const LICENSE_FILE = "LICENSE";
const ASSET_FILE = /\.(png|jpe?g|webp|avif)$/;

type ReadResult<T> = { status: "ok"; value: T } | { status: "missing" | "unreadable" };

/** Never lets a Node.js error out: its message has the full path, blocked names included. */
function attempt<T>(read: () => T): ReadResult<T> {
  try {
    return { status: "ok", value: read() };
  } catch (error) {
    const missing = (error as NodeJS.ErrnoException | null)?.code === "ENOENT";
    return { status: missing ? "missing" : "unreadable" };
  }
}

const readText = (file: string) => attempt(() => readFileSync(file, "utf8"));

/** Names in code unit order, so positions in messages do not depend on the system. */
const readDir = (dir: string) =>
  attempt(() =>
    readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
    ),
  );

/** Files and folders below some entries, depth first. */
function listTree(dir: string, entries: readonly Dirent[]): { entry: Dirent; readable: boolean }[] {
  return entries.flatMap((entry) => {
    if (!entry.isDirectory()) return [{ entry, readable: true }];
    const folder = path.join(dir, entry.name);
    const children = readDir(folder);
    return children.status === "ok"
      ? [{ entry, readable: true }, ...listTree(folder, children.value)]
      : [{ entry, readable: false }];
  });
}

/** Paths of every text in a parsed YAML value. */
function* textPaths(value: unknown, at: PropertyKey[] = []): Generator<[PropertyKey[], string]> {
  if (typeof value === "string") {
    yield [at, value];
  } else if (Array.isArray(value)) {
    for (const [i, item] of value.entries()) yield* textPaths(item, [...at, i]);
  } else if (typeof value === "object" && value !== null) {
    for (const [key, item] of Object.entries(value)) yield* textPaths(item, [...at, key]);
  }
}

const position = (folder: string, index: number, total: number) =>
  `${folder} archivo ${index + 1} de ${total}`;

/** Validates all the content and throws one ContentError with every issue found. */
export function loadContent(options: LoadOptions): Content {
  const { projectsDir, assetsDir, diagramsDir, pagesDir, careerFile, blocklist, today } = options;
  const issues: ContentIssue[] = [];
  const add = (location: string, found: readonly FileIssue[]) =>
    issues.push(...found.map((issue) => ({ location, ...issue })));

  /** Entries of a folder. One that does not exist counts as empty, unless required. */
  function listDir(dir: string, label: string, { required = false } = {}): Dirent[] {
    const result = readDir(dir);
    if (result.status === "ok") return result.value;
    if (required || result.status === "unreadable") add(label, [{ code: "UNREADABLE_FILE" }]);
    return [];
  }

  /** Scans the name of each entry and the text of each file. */
  function scanDir(dir: string, label: string, { required = false } = {}) {
    const entries = listDir(dir, label, { required });
    return entries.map((entry, i) => {
      const nameMatches = matchesBlocklist(entry.name, blocklist);
      // A name with a blocked term is replaced by its position in every message.
      const location = nameMatches
        ? position(label, i, entries.length)
        : `${label}${entry.name}`;
      if (nameMatches) add(location, [{ code: "BLOCKLIST_MATCH" }]);
      const isFile = entry.isFile();
      const text = isFile ? readText(path.join(dir, entry.name)) : null;
      if (text?.status === "ok") scanText(text.value, location);
      else if (text) add(location, [{ code: "UNREADABLE_FILE" }]);
      return { name: entry.name, location, isFile, raw: text?.status === "ok" ? text.value : null };
    });
  }

  function scanText(raw: string, location: string) {
    const lines = findBlocklistLines(raw, blocklist);
    add(location, lines.map((line) => ({ code: "BLOCKLIST_MATCH", line })));
  }

  /** Finds terms hidden by YAML escapes. What scanText() already sees is not repeated. */
  function scanValues({ data, locator }: YamlFile, location: string) {
    const lines = new Set<number>();
    for (const [at, value] of textPaths(data)) {
      if (!matchesBlocklist(value, blocklist)) continue;
      if (findBlocklistLines(locator.written(at), blocklist).length > 0) continue;
      lines.add(locator.line(at));
    }
    add(location, [...lines].map((line) => ({ code: "BLOCKLIST_MATCH", line })));
  }

  /**
   * Finds raw HTML, images and terms split by Markdown marks. What scanText() already sees is not
   * repeated. Pass each text as the page renders it: another cut can parse differently.
   */
  function scanRendered({ body, line: first }: MarkdownText, location: string) {
    const source = body.split("\n");
    const { texts, htmlLines, imageLines } = readRendered(body);
    const lines = new Set<number>();
    for (const { text, line, endLine } of texts) {
      if (!matchesBlocklist(text, blocklist)) continue;
      const written = source.slice(line - 1, endLine).join("\n");
      if (findBlocklistLines(written, blocklist).length === 0) lines.add(line);
    }
    const at = (line: number) => first + line - 1;
    add(location, [...lines].map((line) => ({ code: "BLOCKLIST_MATCH", line: at(line) })));
    add(
      location,
      [...htmlLines].map((line) => ({ code: "RAW_HTML", line: at(line), field: "cuerpo" })),
    );
    add(
      location,
      [...imageLines].map((line) => ({
        code: "IMAGE_NOT_ALLOWED",
        line: at(line),
        field: "cuerpo",
      })),
    );
  }

  /** Only images: assets are published as they are and their content is not scanned. */
  function checkAssetType(entry: Dirent, location: string) {
    if (entry.isDirectory() || (entry.isFile() && ASSET_FILE.test(entry.name))) return;
    add(location, [{ code: "ASSET_TYPE_NOT_ALLOWED" }]);
  }

  function scanAssets() {
    const label = "content/assets/";
    const folders = listDir(assetsDir, label);
    folders.forEach((folder, i) => {
      const nameMatches = matchesBlocklist(folder.name, blocklist);
      const location = position(label, i, folders.length);
      if (nameMatches) add(location, [{ code: "BLOCKLIST_MATCH" }]);
      checkAssetType(folder, location);
      if (!folder.isDirectory()) return;

      const folderPath = path.join(assetsDir, folder.name);
      const folderLabel = `${label}${folder.name}/`;
      const tree = listTree(
        folderPath,
        listDir(folderPath, nameMatches ? location : folderLabel, { required: true }),
      );
      tree.forEach(({ entry, readable }, j) => {
        const at = nameMatches ? location : position(folderLabel, j, tree.length);
        if (matchesBlocklist(entry.name, blocklist)) add(at, [{ code: "BLOCKLIST_MATCH" }]);
        if (!readable) add(at, [{ code: "UNREADABLE_FILE" }]);
        checkAssetType(entry, at);
      });
    });
  }

  /** These paths are siblings: anything else next to them is not admitted. */
  function checkRoot() {
    const admitted = [projectsDir, assetsDir, diagramsDir, pagesDir, careerFile].map((p) =>
      path.basename(p),
    );
    const entries = listDir(path.dirname(projectsDir), "content/");
    entries.forEach((entry, i) => {
      const { name } = entry;
      if (admitted.includes(name)) return;
      if (name === LICENSE_FILE && entry.isFile()) {
        const text = readText(path.join(path.dirname(projectsDir), name));
        if (text.status === "ok") scanText(text.value, `content/${name}`);
        else add(`content/${name}`, [{ code: "UNREADABLE_FILE" }]);
        return;
      }
      const nameMatches = matchesBlocklist(name, blocklist);
      const location = nameMatches
        ? position("content/", i, entries.length)
        : `content/${name}`;
      add(location, [{ code: "UNEXPECTED_FILE" }]);
      if (nameMatches) add(location, [{ code: "BLOCKLIST_MATCH" }]);
    });
  }

  /** Scans and parses the text of a `.yaml` file whose name is already checked. */
  function readYaml(raw: string, location: string): YamlFile | null {
    const file = parseYamlFile(raw);
    if (!file.ok) {
      add(location, [file.issue]);
      return null;
    }
    scanValues(file.value, location);
    return file.value;
  }

  function loadCareer(): { career: Career; employers: Set<string> | null } {
    const location = `content/${path.basename(careerFile)}`;
    const text = readText(careerFile);
    if (text.status !== "ok") {
      if (text.status === "missing") return { career: [], employers: new Set() };
      add(location, [{ code: "UNREADABLE_FILE" }]);
      return { career: [], employers: null };
    }
    scanText(text.value, location);
    const file = readYaml(text.value, location);
    if (!file) return { career: [], employers: null };
    const { issues: found, value, employers } = validateCareer(file);
    add(location, found);
    return { career: value ?? [], employers };
  }

  function loadDiagrams(projectFiles: Set<string>): Map<string, Diagram> {
    const diagrams = new Map<string, Diagram>();
    for (const { name, location, isFile, raw } of scanDir(diagramsDir, "content/diagrams/")) {
      const slug = DIAGRAM_FILE.exec(name)?.[1];
      if (!slug || !isFile) {
        add(location, [{ code: "UNEXPECTED_FILE" }]);
        continue;
      }
      if (!projectFiles.has(`${slug}.md`)) add(location, [{ code: "ORPHAN_DIAGRAM" }]);
      const file = raw === null ? null : readYaml(raw, location);
      if (!file) continue;
      const { issues: found, value } = validateDiagram(file);
      add(location, found);
      if (value) diagrams.set(slug, value);
    }
    return diagrams;
  }

  function loadProjects(employers: Set<string> | null) {
    const files = scanDir(projectsDir, "content/projects/", { required: true });
    const names = new Set(files.map(({ name }) => name));
    const projects = new Map<string, Project>();
    const translations = new Map<string, NonNullable<Project["en"]>>();

    for (const { name, location, isFile, raw } of files) {
      const match = PROJECT_FILE.exec(name);
      if (!match || !isFile) {
        add(location, [{ code: "UNEXPECTED_FILE" }]);
        continue;
      }
      const slug = match[1];
      const isTranslation = match[2] !== undefined;
      if (isTranslation && !names.has(`${slug}.md`)) {
        add(location, [{ code: "ORPHAN_TRANSLATION" }]);
      }

      if (raw === null) continue; // Already reported as unreadable.
      const frontmatter = parseFrontmatter(raw);
      if (!frontmatter.ok) {
        add(location, [frontmatter.issue]);
        continue;
      }
      scanValues(frontmatter.value, location);
      const { data, locator, body, bodyLine } = frontmatter.value;
      const bodyIssues = validateBody(body, bodyLine, isTranslation ? "en" : "es");
      const parts = 
        bodyIssues.length === 0
          ? [...sectionTitles(body), ...splitSections(body)]
          : [{ body, line: 1 }];
      for (const part of parts) {
        scanRendered({ body: part.body, line: bodyLine + part.line - 1 }, location);
      }

      // A private entry reports only this, besides the blocklist.
      if (!isTranslation && data.visibilidad === "privado") {
        const line = locator.line(["visibilidad"]);
        add(location, [{ code: "PRIVATE_ENTRY", line, field: "visibilidad" }]);
        continue;
      }

      if (isTranslation) {
        const { issues: found, value } = validateTranslation(data, locator);
        add(location, found);
        if (value) translations.set(slug, { ...value, body });
      } else {
        const { issues: found, value } = validateProject(data, locator, {
          slug,
          today,
          employers,
        });
        add(location, found);
        if (value) projects.set(slug, { ...value, body });
      }
      add(location, bodyIssues);
    }

    return { names, projects, translations };
  }

  /** `about.md` and `about.en.md`, Markdown without frontmatter, and `home.yaml`. */
  function loadPages(): Pick<Content, "about" | "home"> {
    const texts = new Map<string, string>();
    let home: Home | undefined;
    const files = scanDir(pagesDir, "content/pages/");
    for (const { name, location, isFile, raw } of files) {
      if (!isFile || !Object.values(PAGE_FILES).includes(name)) {
        add(location, [{ code: "UNEXPECTED_FILE" }]);
        continue;
      }
      if (name === PAGE_FILES.en && !files.some((file) => file.name === PAGE_FILES.es)) {
        add(location, [{ code: "ORPHAN_TRANSLATION" }]);
      }
      if (raw === null) continue; // Already reported as unreadable.
      if (name === PAGE_FILES.home) {
        const file = readYaml(raw, location);
        if (!file) continue;
        const { issues: found, value } = validateHome(file);
        add(location, found);
        home = value;
        continue;
      }
      const about = trimText(raw); // Also drops a BOM.
      scanRendered(about, location);
      const text = about.body;
      if (text === "" || text.startsWith("---")) {
        add(location, [{ code: "INVALID_BODY", line: 1, field: "cuerpo" }]);
      }
      texts.set(name, text);
    }
    const es = texts.get(PAGE_FILES.es);
    const about = es === undefined ? undefined : { es, en: texts.get(PAGE_FILES.en) };
    return { about, home };
  }

  /** JSON is valid YAML, so the same reader finds terms hidden by its escapes. */
  function scanMessages() {
    for (const { name, location, isFile, raw } of scanDir(options.messagesDir, "messages/")) {
      if (!isFile || !name.endsWith(".json")) add(location, [{ code: "UNEXPECTED_FILE" }]);
      else if (raw !== null) readYaml(raw, location);
    }
  }

  checkRoot();
  const { career, employers } = loadCareer();
  const { names, projects, translations } = loadProjects(employers);
  const diagrams = loadDiagrams(names);
  const pages = loadPages();
  scanAssets();
  scanMessages();

  if (issues.length > 0) throw new ContentError(issues);
  const published = [...projects].filter(([, project]) => isPublishable(project));
  return {
    projects: published.map(([slug, project]) => ({
      ...project,
      en: translations.get(slug),
      diagram: diagrams.get(slug),
    })),
    career,
    ...pages,
    validated: { projects: projects.size, diagrams: diagrams.size },
    excluded: projects.size - published.length,
  };
}
