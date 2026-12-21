import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// ADR-3: src/lib/content is the only reader of content/. These rules catch careless
// access through string literals, not deliberate evasion.
const fsMessage = "Only src/lib/content may read the file system (ADR-3).";
const contentMessage =
  "Only src/lib/content may read content/ (ADR-3). Import the loader as @/lib/content.";

// `\x2F` stands for `/`, which esquery does not accept inside a regex.
const fsModule = "^(node:)?fs(\\x2Fpromises)?$";
// Inside src/, the root content/ folder is always reached through `../content`.
const contentFromSrc = "(^|\\x2F)\\.\\.\\x2Fcontent(\\x2F|$)";
// Outside src/, it can also be a sibling: `./content`.
const contentFromRoot = "(^|\\x2F)\\.\\.?\\x2Fcontent(\\x2F|$)";

/** Blocks modules matching each regex in import, export, require() and import(). */
function restrictModules(restrictions) {
  return {
    "no-restricted-imports": [
      "error",
      { patterns: restrictions.map(({ regex, message }) => ({ regex, message })) },
    ],
    "no-restricted-syntax": [
      "error",
      ...restrictions.flatMap(({ regex, message }) => [
        {
          selector: `CallExpression[callee.name='require'][arguments.0.value=/${regex}/]`,
          message,
        },
        { selector: `ImportExpression[source.value=/${regex}/]`, message },
      ]),
    ],
  };
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
    ignores: ["src/**"],
    rules: restrictModules([
      { regex: contentFromRoot, message: contentMessage },
    ]),
  },
  {
    files: ["src/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
    ignores: ["src/lib/content/**"],
    rules: restrictModules([
      { regex: fsModule, message: fsMessage },
      { regex: contentFromSrc, message: contentMessage },
    ]),
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
