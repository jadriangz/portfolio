import { z } from "zod";
import { isMonth } from "./dates";
import type { FileIssue } from "./errors";
import { formatPath } from "./errors";
import { isRecord, localized, month, slugId, toIssues, type Validation } from "./schema";
import type { YamlFile } from "./yaml-file";

const careerSchema = z.array(
  z.strictObject({
    empleador: slugId,
    nombre: localized,
    inicio: month,
    fin: month.nullable(),
    rol: localized,
    resumen: localized,
  }),
);

export type Career = z.output<typeof careerSchema>;

/**
 * `employers` includes those of rows with other errors, and is null if the file is not a
 * list: either way, entries are not blamed for a problem of this file.
 */
export function validateCareer({
  data,
  locator,
}: YamlFile): Validation<Career> & { employers: Set<string> | null } {
  const parsed = careerSchema.safeParse(data);
  const issues: FileIssue[] = toIssues(parsed.error, locator, () => "INVALID_FIELD");
  if (!Array.isArray(data)) return { issues, employers: null };

  const employers = new Set<string>();
  data.forEach((row: unknown, i) => {
    if (!isRecord(row)) return;
    const { empleador, inicio, fin } = row;
    if (isMonth(inicio) && isMonth(fin) && fin < inicio) {
      const path = [i, "fin"];
      issues.push({ code: "INVALID_FIELD", line: locator.line(path), field: formatPath(path) });
    }
    if (typeof empleador !== "string") return;
    if (employers.has(empleador)) {
      const path = [i, "empleador"];
      issues.push({ code: "DUPLICATE_ID", line: locator.line(path), field: formatPath(path) });
    }
    employers.add(empleador);
  });

  return { issues, employers, value: issues.length > 0 ? undefined : parsed.data };
}
