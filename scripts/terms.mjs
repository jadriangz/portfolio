// Where the terms come from when something is about to be published: the hook and the release.
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

/** Its message never quotes a term. */
export class TermsError extends Error {}

/**
 * ANON_BLOCKLIST of a .env file or, without a file, of the environment. If both have one they
 * must be the same: a made-up list left in the terminal would make any scan end well.
 */
export function readTerms(file, inherited = process.env.ANON_BLOCKLIST) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) {
    if (error?.code !== "ENOENT") throw new TermsError("No se pudo leer .env.local");
    if (!inherited) throw new TermsError("Falta ANON_BLOCKLIST: no está en .env.local ni en el entorno");
    return inherited;
  }
  const own = parseEnv(text).ANON_BLOCKLIST;
  if (!own) throw new TermsError("Falta ANON_BLOCKLIST en .env.local");
  if (inherited && inherited !== own) {
    throw new TermsError(
      "ANON_BLOCKLIST del entorno no es la de .env.local. Quítala de esta terminal (unset ANON_BLOCKLIST) o corrige el archivo",
    );
  }
  return own;
}
