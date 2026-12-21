import { isMap, isScalar, isSeq, LineCounter, parseDocument } from "yaml";

type Path = readonly PropertyKey[];

/** Finds where a schema path is written in a YAML text. */
export interface Locator {
  /** Line of the path or, if it does not exist, of the closest parent that does. */
  line(path: Path): number;
  /** Raw text of a scalar, before any type conversion. */
  source(path: Path): string | undefined;
  /** Text of any value as written in the file, quotes and escapes included. */
  written(path: Path): string;
}

/** `lineOffset` is how many lines of the file come before `text`. */
export function createLocator(text: string, lineOffset = 0): Locator {
  const lineCounter = new LineCounter();
  const { contents } = parseDocument(text, { lineCounter });

  function walk(path: Path) {
    let node: unknown = contents;
    let offset = contents?.range?.[0] ?? 0;
    for (const part of path) {
      if (isMap(node)) {
        const pair = node.items.find(
          ({ key }) => isScalar(key) && String(key.value) === String(part),
        );
        if (!pair) return { offset, node: undefined };
        if (isScalar(pair.key)) offset = pair.key.range?.[0] ?? offset;
        node = pair.value;
      } else if (isSeq(node) && typeof part === "number" && node.items[part]) {
        const item = node.items[part];
        if (isMap(item) || isSeq(item) || isScalar(item)) offset = item.range?.[0] ?? offset;
        node = item;
      } else {
        return { offset, node: undefined };
      }
    }
    return { offset, node };
  }

  return {
    line: (path) => Math.max(1, lineCounter.linePos(walk(path).offset).line) + lineOffset,
    source: (path) => {
      const { node } = walk(path);
      return isScalar(node) ? node.source : undefined;
    },
    written: (path) => {
      const { node } = walk(path);
      const range = isMap(node) || isSeq(node) || isScalar(node) ? node.range : null;
      return range ? text.slice(range[0], range[1]) : "";
    },
  };
}
