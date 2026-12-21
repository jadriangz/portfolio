import type { Diagram } from "@/lib/content";

export type Stage = Diagram["etapas"][number];

/** The stage shown on load and on paper: the last one. */
export const finalStage = (diagram: Diagram): Stage | undefined => diagram.etapas.at(-1);

/** Nodes and flows a stage leaves out. A flow goes with either of its ends. */
export function retiredIn(diagram: Diagram, stage: Stage | undefined): Set<string> {
  const named = new Set(stage?.retira);
  const flows = diagram.flujos.filter(({ de, a }) => named.has(de) || named.has(a));
  return new Set([...named, ...flows.map(({ id }) => id)]);
}

/** Only what is in use in the stage, without the layers it leaves empty. */
export function onlyStage(diagram: Diagram, stage: Stage | undefined): Diagram {
  const retired = retiredIn(diagram, stage);
  const nodos = diagram.nodos.filter(({ id }) => !retired.has(id));
  return {
    ...diagram,
    nodos,
    flujos: diagram.flujos.filter(({ id }) => !retired.has(id)),
    capas: diagram.capas.filter(({ id }) => nodos.some(({ capa }) => capa === id)),
  };
}
