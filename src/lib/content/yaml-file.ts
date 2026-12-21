import { isAlias, isNode, LineCounter, parseDocument, visit, type Document } from "yaml";
import type { FileIssue } from "./errors";
import { createLocator, type Locator } from "./locate";

export interface YamlFile {
  data: unknown;
  locator: Locator;
}

type Result = { ok: true; value: YamlFile } | { ok: false; issue: FileIssue };

/**
 * Offset of the first anchor or alias. They are not admitted: no file needs them, and a
 * circular one would make any walk over the data endless.
 */
function findReference(document: Document, text: string): number | undefined {
  let offset: number | undefined;
  visit(document, (_key, node) => {
    if (!isNode(node)) return;
    const start = node.range?.[0] ?? 0;
    if (isAlias(node)) {
      offset = start;
    } else if (node.anchor) {
      // The range starts after the anchor, which can be on a previous line.
      const anchor = text.lastIndexOf(`&${node.anchor}`, start);
      offset = anchor === -1 ? start : anchor;
    } else {
      return;
    }
    return visit.BREAK;
  });
  return offset;
}

/** Line of the first anchor or alias of a YAML text that another parser has accepted. */
export function findReferenceLine(text: string): number | undefined {
  const lineCounter = new LineCounter();
  const offset = findReference(parseDocument(text, { lineCounter }), text);
  return offset === undefined ? undefined : Math.max(1, lineCounter.linePos(offset).line);
}

/** Parses a whole `.yaml` file. Parser messages are dropped because they quote content. */
export function parseYamlFile(raw: string): Result {
  const text = raw.replace(/^\uFEFF/, "");
  const lineCounter = new LineCounter();
  // With the default level, yaml emits process warnings that quote keys. "silent" is not an
  // option: it would also hide the error for a file with several documents.
  const document = parseDocument(text, { lineCounter, logLevel: "error" });
  const invalidAt = document.errors[0]?.pos[0] ?? findReference(document, text);
  if (invalidAt !== undefined) {
    const line = Math.max(1, lineCounter.linePos(invalidAt).line);
    return { ok: false, issue: { code: "INVALID_YAML", line } };
  }
  return { ok: true, value: { data: document.toJS(), locator: createLocator(text) } };
}
