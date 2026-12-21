/**
 * Text is measured without a browser: advance widths of Hanken Grotesk 600, in hundredths of
 * an em. Anything not listed takes the width of a wide letter, so a box is never too small.
 */
const WIDTHS: [string, number][] = [
  ["iíjl,. ", 27],
  ["f()-t", 35],
  ["r/I", 42],
  ["sczLg", 52],
  ["aábdeéhknñoópquúüvxy0123456789+EFPSJTBZ", 58],
  ["AKRUVXYNDHC", 70],
  ["wmGOQM&", 85],
];
const UNKNOWN = 97;
/** Without subpixel positioning, browsers round each letter to whole pixels. */
const MARGIN = 1.06;
const advance = new Map(WIDTHS.flatMap(([chars, width]) => [...chars].map((c) => [c, width])));

export const textWidth = (text: string, fontSize: number): number =>
  ([...text].reduce((sum, char) => sum + (advance.get(char) ?? UNKNOWN), 0) * fontSize * MARGIN) / 100;

/** Breaks at spaces and after the hyphen of a long prefix. A longer piece gets its own line. */
export function wrapText(text: string, maxWidth: number, fontSize: number): string[] {
  const lines: string[] = [];
  for (const piece of text.trim().split(/(?<=\S{3}-)(?=\S)|(?<=\s)(?=\S)/)) {
    const joined = (lines.at(-1) ?? "") + piece;
    if (lines.length > 0 && textWidth(joined.trimEnd(), fontSize) <= maxWidth) {
      lines[lines.length - 1] = joined;
    } else if (piece.trim()) {
      lines.push(piece);
    }
  }
  return lines.map((line) => line.trim().replace(/\s+/g, " "));
}

/** Size of a block of text. */
export const measure = (lines: string[], fontSize: number, lineHeight: number) => ({
  width: Math.ceil(Math.max(0, ...lines.map((line) => textWidth(line, fontSize)))),
  height: lines.length * lineHeight,
});
