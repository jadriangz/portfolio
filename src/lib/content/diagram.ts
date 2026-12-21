import { z } from "zod";
import type { FileIssue } from "./errors";
import { formatPath } from "./errors";
import { isRecord, localized, slugId, toIssues, type Validation } from "./schema";
import type { YamlFile } from "./yaml-file";

// Strict on purpose: coordinates are never admitted, elkjs computes them (ADR-4).

const retiring = z.literal("retiro").optional();

const diagramSchema = z.strictObject({
  capas: z.array(z.strictObject({ id: slugId, etiqueta: localized })).min(1),
  nodos: z
    .array(
      z.strictObject({
        id: slugId,
        capa: z.string(),
        etiqueta: localized,
        detalle: localized,
        estado: retiring,
      }),
    )
    .min(1),
  flujos: z
    .array(
      z.strictObject({
        id: slugId,
        de: z.string(),
        a: z.string(),
        etiqueta: localized.optional(),
        bidireccional: z.boolean().default(false),
        estado: retiring,
      }),
    )
    .min(1),
  recorridos: z
    .array(
      z.strictObject({
        id: slugId,
        etiqueta: localized,
        nodos: z.array(z.string()),
        flujos: z.array(z.string()),
        pasos: z.array(localized),
      }),
    )
    .default([]),
  etapas: z
    .array(
      z.strictObject({
        id: slugId,
        etiqueta: localized,
        detalle: localized,
        retira: z.array(z.string()).default([]),
      }),
    )
    .default([]),
});

export type Diagram = z.output<typeof diagramSchema>;

const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** Ids and references run on the raw data, so they are reported along with zod's issues. */
export function validateDiagram({ data, locator }: YamlFile): Validation<Diagram> {
  const parsed = diagramSchema.safeParse(data);
  const issues: FileIssue[] = toIssues(parsed.error, locator, () => "INVALID_FIELD");
  const root = isRecord(data) ? data : {};
  const items = (list: string) =>
    asList(root[list]).map((item) => (isRecord(item) ? item : {}));

  /** Collects the ids of the lists, which share one namespace. */
  function collectIds(...lists: string[]): Set<string> {
    const ids = new Set<string>();
    for (const list of lists) {
      items(list).forEach(({ id }, i) => {
        if (typeof id !== "string") return;
        if (ids.has(id)) {
          const path = [list, i, "id"];
          issues.push({ code: "DUPLICATE_ID", line: locator.line(path), field: formatPath(path) });
        }
        ids.add(id);
      });
    }
    return ids;
  }

  function checkReference(value: unknown, ids: Set<string>, path: PropertyKey[]) {
    if (typeof value !== "string" || ids.has(value)) return;
    issues.push({ code: "UNKNOWN_REFERENCE", line: locator.line(path), field: formatPath(path) });
  }

  function checkReferences(value: unknown, ids: Set<string>, path: PropertyKey[]) {
    asList(value).forEach((id, i) => checkReference(id, ids, [...path, i]));
  }

  const layers = collectIds("capas");
  const parts = collectIds("nodos", "flujos"); // `retira` names both.
  collectIds("recorridos");
  collectIds("etapas");
  const idsOf = (list: string) =>
    new Set(items(list).flatMap(({ id }) => (typeof id === "string" ? [id] : [])));
  const nodes = idsOf("nodos");
  const flows = idsOf("flujos");

  items("nodos").forEach(({ capa }, i) => checkReference(capa, layers, ["nodos", i, "capa"]));
  items("flujos").forEach(({ de, a }, i) => {
    checkReference(de, nodes, ["flujos", i, "de"]);
    checkReference(a, nodes, ["flujos", i, "a"]);
  });
  items("recorridos").forEach((route, i) => {
    checkReferences(route.nodos, nodes, ["recorridos", i, "nodos"]);
    checkReferences(route.flujos, flows, ["recorridos", i, "flujos"]);
  });
  items("etapas").forEach(({ retira }, i) =>
    checkReferences(retira, parts, ["etapas", i, "retira"]),
  );

  // Nothing to place: ELK would give infinite coordinates. Only once the references are right.
  if (issues.length === 0 && parsed.data) {
    const { capas, nodos, etapas } = parsed.data;
    const reject = (path: PropertyKey[]) =>
      issues.push({ code: "INVALID_FIELD", line: locator.line(path), field: formatPath(path) });
    capas.forEach(({ id }, i) => {
      if (!nodos.some(({ capa }) => capa === id)) reject(["capas", i]);
    });
    const last = etapas.at(-1);
    if (last && nodos.every(({ id }) => last.retira.includes(id))) {
      reject(["etapas", etapas.length - 1, "retira"]);
    }
  }

  return issues.length > 0 ? { issues } : { issues, value: parsed.data };
}
