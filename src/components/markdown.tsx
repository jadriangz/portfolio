import type { Element, Root } from "hast";
import { toString } from "hast-util-to-string";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";

/**
 * Copies each column title to its cells: on a phone, CSS shows it next to the value. An
 * empty title, as in the corner of a table, is not a heading for anyone.
 */
function labelCells() {
  return (tree: Root) =>
    visit(tree, "element", (table) => {
      if (table.tagName !== "table") return;
      const all = (parent: Element, ...tags: string[]) =>
        parent.children.filter(
          (node): node is Element => node.type === "element" && tags.includes(node.tagName),
        );
      const rows = all(table, "thead", "tbody").flatMap((part) => all(part, "tr"));
      const labels = rows.length > 0 ? all(rows[0], "th").map((cell) => toString(cell)) : [];
      for (const cell of rows.length > 0 ? all(rows[0], "th") : []) {
        if (!toString(cell).trim()) cell.tagName = "td";
      }
      for (const row of rows.slice(1)) {
        all(row, "td").forEach((cell, i) => {
          if (labels[i]) cell.properties.dataLabel = labels[i];
        });
      }
    });
}

/** Raw HTML in the content is never rendered: react-markdown escapes it by default. */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[labelCells]}>
      {children}
    </ReactMarkdown>
  );
}
