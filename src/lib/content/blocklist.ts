import { ContentError } from "./errors";

export type Blocklist = readonly string[];

/** Normalized terms up to this length only match as a whole word. */
export const SHORT_TERM_MAX = 3;

/**
 * Applied to both the terms and the text. Ignores case, accents and invisible characters
 * (soft hyphen, zero-width ones, BOM), and reads any run of hyphens, underscores, `%20`
 * and whitespace as one space.
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}\p{Cf}]/gu, "")
    .replace(/(?:%20|[\p{Pd}_\s])+/gu, " ")
    .trim();
}

/** Terms are dropped after normalizing: an empty one would match everything. */
function normalizeTerms(terms: readonly string[]): string[] {
  return terms.map(normalize).filter((term) => term !== "");
}

/** Parses the comma-separated ANON_BLOCKLIST. Throws if it is missing or has no terms. */
export function parseBlocklist(raw: string | undefined): Blocklist {
  const terms = normalizeTerms((raw ?? "").split(","));
  if (terms.length === 0) {
    throw new ContentError([{ location: "ANON_BLOCKLIST", code: "BLOCKLIST_MISSING" }]);
  }
  return terms;
}

/**
 * Position of the next match of a term, or -1. Both texts must be normalized. This is the
 * only place that decides what a match is.
 */
function indexOfTerm(haystack: string, term: string, from = 0): number {
  const wholeWord = [...term].length <= SHORT_TERM_MAX;
  let at = haystack.indexOf(term, from);
  while (at !== -1 && wholeWord) {
    const end = at + term.length;
    // Two code units, enough for any character next to the term.
    const before = haystack.slice(Math.max(0, at - 2), at);
    const after = haystack.slice(end, end + 2);
    if (!/[\p{L}\p{N}]$/u.test(before) && !/^[\p{L}\p{N}]/u.test(after)) break;
    at = haystack.indexOf(term, at + 1);
  }
  return at;
}

export function matchesBlocklist(text: string, blocklist: Blocklist): boolean {
  const haystack = normalize(text);
  return normalizeTerms(blocklist).some((term) => indexOfTerm(haystack, term) !== -1);
}

/**
 * Lines (1-based) where a match starts. Lines are joined with a space, so a term of
 * several words is also found when the text wraps in the middle of it.
 */
export function findBlocklistLines(text: string, blocklist: Blocklist): number[] {
  const lines = text.split(/\r?\n/).map(normalize);
  const haystack = lines.join(" ");
  const starts: number[] = [];
  let offset = 0;
  for (const line of lines) {
    starts.push(offset);
    offset += line.length + 1;
  }

  const found = new Set<number>();
  for (const term of normalizeTerms(blocklist)) {
    let at = indexOfTerm(haystack, term);
    while (at !== -1) {
      const position = at;
      found.add(starts.findLastIndex((start) => start <= position) + 1);
      at = indexOfTerm(haystack, term, at + 1);
    }
  }
  return [...found].sort((a, b) => a - b);
}
