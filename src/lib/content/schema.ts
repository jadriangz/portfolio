import { z } from "zod";
import { isCalendarDate, isMonth, MONTH_PATTERN } from "./dates";
import { formatPath, type ErrorCode, type FileIssue } from "./errors";
import type { Locator } from "./locate";

// Section 6 of docs/dossier.md is the source of truth: change that table first.

const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
export const PROJECT_FILE = new RegExp(`^(${SLUG})(\\.en)?\\.md$`);
export const DIAGRAM_FILE = new RegExp(`^(${SLUG})\\.yaml$`);

export const text = z.string().regex(/\S/);
export const month = z.string().regex(MONTH_PATTERN);
const summary = text.max(160);
export const slugId = z.string().regex(new RegExp(`^${SLUG}$`));
export const localized = z.strictObject({ es: text, en: text });

const link = z
  .string()
  .trim()
  .refine((url) => url === "" || (/^(https:\/\/|mailto:)\S+$/.test(url) && URL.canParse(url)))
  .nullish()
  .transform((url) => url || undefined);

/** States that are validated and scanned like the rest, but never published. */
const EXCLUDED = ["idea", "por-publicar"] as const;

const linksSchema = z.strictObject({ repo: link, demo: link, caso: link });

const projectSchema = z.strictObject({
  slug: z.string(),
  titulo: text,
  tipo: z.enum(["personal", "trabajo", "cliente"]),
  visibilidad: z.enum(["publico", "anonimizado"]),
  estado: z.enum([...EXCLUDED, "en-curso", "terminado", "pausado"]),
  inicio: month,
  fin: month.nullable(),
  tier: z.int().min(0).max(3),
  metodologia: z.enum(["ninguna", "eg-ligero", "eg-completo", "propia"]),
  rol: text,
  stack: z.array(text).min(1),
  destacado: z.boolean(),
  orden: z.int().optional(),
  enlaces: linksSchema.nullish().transform((links): Partial<z.output<typeof linksSchema>> => links ?? {}),
  resumen: summary.optional(),
  // Checked on the raw text by reviewDate().
  revisado: z.unknown().optional(),
  // Its relation with `tipo` and the career file is checked in employerIssue().
  empleador: slugId.optional(),
});

const translationSchema = z.strictObject({
  titulo: text,
  resumen: summary.optional(),
  rol: text.optional(),
});

export type ProjectMeta = Omit<z.output<typeof projectSchema>, "revisado"> & {
  revisado?: string;
};
export type TranslationMeta = z.output<typeof translationSchema>;

export const isPublishable = ({ estado }: Pick<ProjectMeta, "estado">) =>
  !(EXCLUDED as readonly string[]).includes(estado);

type Data = Record<string, unknown>;
export type Validation<T> = { issues: FileIssue[]; value?: T };

export const isRecord = (value: unknown): value is Data =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Drops zod's messages, which can quote the content. Unknown keys report their parent. */
export function toIssues(
  error: z.ZodError | undefined,
  locator: Locator,
  codeFor: (issue: z.core.$ZodIssue) => ErrorCode,
): FileIssue[] {
  return (error?.issues ?? []).flatMap((issue) => {
    const base = { code: codeFor(issue), field: formatPath(issue.path) || undefined };
    return issue.code === "unrecognized_keys"
      ? issue.keys.map((key) => ({ ...base, line: locator.line([...issue.path, key]) }))
      : [{ ...base, line: locator.line(issue.path) }];
  });
}

/** The review date as text, or null if it is missing, impossible or in the future. */
function reviewDate(locator: Locator, today: string): string | null {
  const raw = locator.source(["revisado"]);
  return raw !== undefined && isCalendarDate(raw) && raw <= today ? raw : null;
}

/** `employers` is null when the career file could not be read: nothing to compare with. */
function employerIssue(data: Data, employers: Set<string> | null): ErrorCode | undefined {
  const { tipo, empleador } = data;
  const present = "empleador" in data;
  if (tipo === "trabajo") {
    if (!present) return "EMPLOYER_RULE";
    const known = typeof empleador !== "string" || !employers || employers.has(empleador);
    return known ? undefined : "UNKNOWN_EMPLOYER";
  }
  return present && (tipo === "personal" || tipo === "cliente") ? "EMPLOYER_RULE" : undefined;
}

export function validateProject(
  data: Data,
  locator: Locator,
  { slug, today, employers }: { slug: string; today: string; employers: Set<string> | null },
): Validation<ProjectMeta> {
  const parsed = projectSchema.safeParse(data);
  const employerCode = employerIssue(data, employers);
  const issues = toIssues(parsed.error, locator, (issue) =>
    issue.path[0] === "visibilidad" ? "INVALID_VISIBILITY" : "INVALID_FIELD",
  ).filter(({ field }) => !(employerCode && field === "empleador")); // One issue is enough.
  const report = (field: string, code: ErrorCode = "INVALID_FIELD") =>
    issues.push({ code, field, line: locator.line([field]) });

  // Rules between fields run on the raw data, so they are reported along with zod's issues.
  if (typeof data.slug === "string" && data.slug !== slug) report("slug");
  if (employerCode) report("empleador", employerCode);

  const { inicio, fin } = data;
  if (data.estado === "terminado" && fin === null) report("fin");
  if (isMonth(inicio) && isMonth(fin) && fin < inicio) report("fin");

  const needsReview = data.visibilidad === "anonimizado" || "revisado" in data;
  const revisado = needsReview ? reviewDate(locator, today) : undefined;
  if (revisado === null) report("revisado", "INVALID_REVIEW_DATE");

  if (!parsed.success || issues.length > 0) return { issues };
  return { issues, value: { ...parsed.data, revisado: revisado ?? undefined } };
}

export function validateTranslation(data: Data, locator: Locator): Validation<TranslationMeta> {
  const parsed = translationSchema.safeParse(data);
  const issues = toIssues(parsed.error, locator, (issue) =>
    issue.code === "unrecognized_keys" ? "TRANSLATION_KEY" : "INVALID_FIELD",
  );
  return { issues, value: parsed.data };
}
