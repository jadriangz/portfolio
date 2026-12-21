import matter from "gray-matter";
import type { FileIssue } from "./errors";
import { createLocator, type Locator } from "./locate";
import { findReferenceLine } from "./yaml-file";

export interface Frontmatter {
  data: Record<string, unknown>;
  locator: Locator;
  body: string;
  /** Line of the file where the body starts. */
  bodyLine: number;
}

type Result = { ok: true; value: Frontmatter } | { ok: false; issue: FileIssue };

function invalid(line: number): Result {
  return { ok: false, issue: { code: "INVALID_YAML", line } };
}

function yamlErrorLine(error: unknown): number {
  const mark = (error as { mark?: { line?: unknown } } | null)?.mark;
  // gray-matter parses from the end of the opening `---`, so its line 0 is our line 1.
  return typeof mark?.line === "number" ? mark.line + 1 : 1;
}

export function parseFrontmatter(raw: string): Result {
  const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/);

  // Only a bare `---` may open the block: gray-matter would run `---js` as code.
  if (lines[0] !== "---") return invalid(1);
  // gray-matter closes at any line that starts with `---`; only an exact one is accepted.
  const close = lines.findIndex((line, i) => i > 0 && line.startsWith("---"));
  if (close === -1) return invalid(1);
  if (lines[close].trimEnd() !== "---") return invalid(close + 1);

  const block = lines.slice(1, close).join("\n");
  let data: unknown;
  try {
    // Passing options skips gray-matter's cache, which stores an empty result for a file
    // that failed to parse and returns it, without an error, the second time.
    data = matter(`---\n${block}\n---\n`, { language: "yaml" }).data;
  } catch (error) {
    return invalid(yamlErrorLine(error));
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) return invalid(2);

  const reference = findReferenceLine(block);
  if (reference !== undefined) return invalid(reference + 1); // After the opening `---`.

  return {
    ok: true,
    value: {
      data: data as Record<string, unknown>,
      locator: createLocator(block, 1),
      body: lines.slice(close + 1).join("\n"),
      bodyLine: close + 2,
    },
  };
}
