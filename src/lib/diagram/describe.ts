import type { Diagram, Locale } from "@/lib/content";
import { finalStage, onlyStage, retiredIn } from "./stages";

/** Every text of a diagram in one language: what the list, the panel and the controls show. */
export interface DiagramText {
  layers: { id: string; name: string; systems: { id: string; name: string; detail: string }[] }[];
  flows: { id: string; from: string; to: string; both: boolean; label?: string }[];
  /** `parts` names nodes and flows. */
  routes: { id: string; name: string; steps: string[]; parts: string[] }[];
  /** `retired` also names the flows that go with a retired system. */
  stages: { id: string; name: string; detail: string; retired: string[] }[];
}

export function describeDiagram(diagram: Diagram, locale: Locale): DiagramText {
  return {
    layers: diagram.capas.map(({ id, etiqueta }) => ({
      id,
      name: etiqueta[locale],
      systems: diagram.nodos
        .filter(({ capa }) => capa === id)
        .map((node) => ({ id: node.id, name: node.etiqueta[locale], detail: node.detalle[locale] })),
    })),
    flows: diagram.flujos.map(({ id, de, a, bidireccional, etiqueta }) => ({
      id,
      from: de,
      to: a,
      both: bidireccional,
      ...(etiqueta && { label: etiqueta[locale] }),
    })),
    routes: diagram.recorridos.map(({ id, etiqueta, pasos, nodos, flujos }) => ({
      id,
      name: etiqueta[locale],
      steps: pasos.map((step) => step[locale]),
      parts: [...nodos, ...flujos],
    })),
    stages: diagram.etapas.map((stage) => ({
      id: stage.id,
      name: stage.etiqueta[locale],
      detail: stage.detalle[locale],
      retired: [...retiredIn(diagram, stage)],
    })),
  };
}

/** Systems in use in the final stage, by layer: `Layer: A, B. Layer: C.` */
export function altText(diagram: Diagram, locale: Locale): string {
  const { layers } = describeDiagram(onlyStage(diagram, finalStage(diagram)), locale);
  return layers
    .map(({ name, systems }) => `${name}: ${systems.map((system) => system.name).join(", ")}.`)
    .join(" ");
}
