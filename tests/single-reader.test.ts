import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();

async function violations(code: string, filePath: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages
    .filter((m) => m.fatal || m.ruleId?.startsWith("no-restricted-"))
    .map((m) => (m.fatal ? `fatal: ${m.message}` : m.ruleId));
}

const forms = [
  ["import", (m: string) => `import x from "${m}";`, "no-restricted-imports"],
  ["export", (m: string) => `export * from "${m}";`, "no-restricted-imports"],
  ["require()", (m: string) => `require("${m}");`, "no-restricted-syntax"],
  ["import()", (m: string) => `import("${m}");`, "no-restricted-syntax"],
] as const;

const page = "src/app/example.ts";

describe("single reader lint rule (ADR-3)", { timeout: 30_000 }, () => {
  describe.each(forms)("%s", (_form, code, rule) => {
    it.each([
      // File system
      ["fs", page],
      ["node:fs", page],
      ["fs/promises", page],
      ["node:fs/promises", page],
      // Root content/ folder
      ["../../content/trayectoria.yaml", page],
      ["../../../content/projects/a.md", "src/app/[locale]/example.ts"],
      ["@/../content/trayectoria.yaml", page],
      ["../content/trayectoria.yaml", "tests/example.test.ts"],
      ["./content/trayectoria.yaml", "example.config.ts"],
    ])("blocks %s from %s", async (name, file) => {
      expect(await violations(code(name), file)).toEqual([rule]);
    });

    it.each([
      ["@/lib/content", page],
      ["@/lib/content/errors", page],
      ["../lib/content", page],
      ["../../contentful/client", page],
      ["node:path", page],
      ["@/lib/content", "tests/example.test.ts"],
      ["../src/lib/content/load", "tests/example.test.ts"],
      ["node:fs", "src/lib/content/load.ts"],
    ])("allows %s from %s", async (name, file) => {
      expect(await violations(code(name), file)).toEqual([]);
    });
  });
});
