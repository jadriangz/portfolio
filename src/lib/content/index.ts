import path from "node:path";
import { parseBlocklist } from "./blocklist";
import { utcToday } from "./dates";
import { loadContent, type Content } from "./load";

export type { Career } from "./career";
export type { Diagram } from "./diagram";
export type { Content, PageText, Project } from "./load";
export * from "./view";

/** Loads the real content. This is the only place that sets its paths and reads the env. */
export function getContent(): Content {
  const root = path.join(process.cwd(), "content");
  return loadContent({
    projectsDir: path.join(root, "projects"),
    assetsDir: path.join(root, "assets"),
    diagramsDir: path.join(root, "diagrams"),
    pagesDir: path.join(root, "pages"),
    messagesDir: path.join(process.cwd(), "messages"),
    careerFile: path.join(root, "trayectoria.yaml"),
    blocklist: parseBlocklist(process.env.ANON_BLOCKLIST),
    today: utcToday(),
  });
}
