import type { Nodes } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";

/** A text as the page shows it, with the lines (1-based) of its source. */
interface RenderedText {
  text: string;
  line: number;
  endLine: number;
}

/** Same syntax as the Markdown component: react-markdown with remark-gfm. */
export const parseMarkdown = (markdown: string) =>
  fromMarkdown(markdown, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });

function visibleText(node: Nodes): string {
  if (node.type === "break") return " ";
  if ("value" in node) return node.value;
  if ("alt" in node) return node.alt ?? "";
  return "children" in node ? node.children.map(visibleText).join("") : "";
}

/**
 * `texts`: the text of each block without its marks, plus the addresses and titles of its
 * links. In the source, bold, links, escapes or entities can split a term that the page shows
 * whole. `htmlLines`: where there is raw HTML, which the page would show as text.
 * `imageLines`: where there is an image, which no route serves from content/assets/.
 */
export function readRendered(markdown: string) {
  const texts: RenderedText[] = [];
  const htmlLines = new Set<number>();
  const imageLines = new Set<number>();
  const visit = (node: Nodes) => {
    const { start, end } = node.position!; // Always set by the parser.
    const found: (string | null | undefined)[] = [];
    if (node.type === "paragraph" || node.type === "heading" || node.type === "tableCell") {
      found.push(visibleText(node));
    }
    if (node.type === "code") found.push(node.value, node.lang);
    if ("url" in node) found.push(node.url, node.title);
    for (const text of found) {
      if (text) texts.push({ text, line: start.line, endLine: end.line });
    }
    // Inside a paragraph, a comment left open is plain text for Markdown.
    if (node.type === "html" || (node.type === "text" && node.value.includes("<!--"))) {
      htmlLines.add(start.line);
    }
    if (node.type === "image" || node.type === "imageReference") imageLines.add(start.line);
    if ("children" in node) node.children.forEach(visit);
  };
  visit(parseMarkdown(markdown));
  return { texts, htmlLines, imageLines };
}
