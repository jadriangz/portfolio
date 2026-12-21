/** Error codes of ADR-3 (docs/dossier.md). */
export type ErrorCode =
  | "PRIVATE_ENTRY"
  | "INVALID_VISIBILITY"
  | "INVALID_REVIEW_DATE"
  | "BLOCKLIST_MATCH"
  | "TRANSLATION_KEY"
  | "BLOCKLIST_MISSING"
  | "UNEXPECTED_FILE"
  | "UNREADABLE_FILE"
  | "ASSET_TYPE_NOT_ALLOWED"
  | "INVALID_YAML"
  | "INVALID_FIELD"
  | "INVALID_BODY"
  | "RAW_HTML"
  | "IMAGE_NOT_ALLOWED"
  | "ORPHAN_TRANSLATION"
  | "ORPHAN_DIAGRAM"
  | "EMPLOYER_RULE"
  | "UNKNOWN_EMPLOYER"
  | "DUPLICATE_ID"
  | "UNKNOWN_REFERENCE";

/** A problem inside one file. It has no slot for content values on purpose. */
export interface FileIssue {
  code: ErrorCode;
  line?: number;
  /** Path in the schema, such as `stack[2]`. Never a key written by the author. */
  field?: string;
}

export interface ContentIssue extends FileIssue {
  location: string;
}

/** `file:line · code · field`. CI logs are public: never add content values here. */
export function formatIssue({ location, line, code, field }: ContentIssue): string {
  const where = line === undefined ? location : `${location}:${line}`;
  return [where, code, field].filter(Boolean).join(" · ");
}

export function formatPath(path: readonly PropertyKey[]): string {
  return path.reduce<string>((acc, part) => {
    if (typeof part === "number") return `${acc}[${part}]`;
    return acc ? `${acc}.${String(part)}` : String(part);
  }, "");
}

/** Reports every issue at once. Never attach a parser error as `cause`: it quotes content. */
export class ContentError extends Error {
  readonly issues: readonly ContentIssue[];

  constructor(issues: readonly ContentIssue[]) {
    super(issues.map(formatIssue).join("\n"));
    this.name = "ContentError";
    this.issues = issues;
  }
}
