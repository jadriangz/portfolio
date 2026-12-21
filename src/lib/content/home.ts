import { z } from "zod";
import { text, toIssues, type Validation } from "./schema";
import type { YamlFile } from "./yaml-file";

/** Data of the home page that does not change with the language. */
const homeSchema = z.strictObject({ stack: z.array(text).min(1) });

export type Home = z.output<typeof homeSchema>;

export function validateHome({ data, locator }: YamlFile): Validation<Home> {
  const parsed = homeSchema.safeParse(data);
  return { issues: toIssues(parsed.error, locator, () => "INVALID_FIELD"), value: parsed.data };
}
