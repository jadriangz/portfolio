---
slug: project-starter
titulo: project-starter
tipo: personal
visibilidad: publico
estado: terminado
inicio: 2026-11
fin: 2026-11
tier: 1
metodologia: eg-ligero
rol: Diseño, especificación y dirección de la construcción con Claude Code
stack: [bash, markdown, claude-code]
destacado: true
enlaces: { repo: https://github.com/jadriangz/project-starter, demo: , caso: }
resumen: Generador que crea proyectos listos para Claude Code según su complejidad, con revisión goldfish integrada y detección de divergencias frente a la plantilla.
---

## Problema
Cada proyecto nuevo con Claude Code obligaba a rehacer la misma estructura de contexto (CLAUDE.md, spec, plan, reglas y revisión), sin saber qué versión usaba cada proyecto.

## Enfoque (decisiones clave y por qué)
- Generador en lugar de clonar por proyecto: evita historial y archivos sobrantes, y permite comparar cada proyecto con la versión vigente.
- Plantilla en capas por Tier: un cambio se hace una vez y cada proyecto recibe solo lo que su complejidad justifica.
- Revisión goldfish como skills con contexto aislado, sin dependencias externas.
- Lock en texto plano con hashes, para detectar divergencias sin jq ni Python.
- Aplazado a propósito a la v0.2: el sandbox de Claude Code (cambia el contrato y exige probarlo en WSL2) y un modo para aceptar cambios desde `starter-diff` (escribiría en el lock y exige pruebas de escritura segura). La v0.1 solo reporta y sugiere la línea a editar.

## Solución
- `bin/new-project`: genera proyectos Tier 0 a 3, valida todo antes de escribir, construye en un temporal, mueve con `mv -T` y hace el primer commit. Deja `.claude/starter.lock` con versión, commit del starter y hashes.
- Capas: subagente `goldfish-revisor` (solo lectura, sin `CLAUDE.md`); skills `/hito`, `/revisar-diff`, `/cierre-hito`, `/bitacora` y `/revisar-diseno`; PRD y ADR en `t2`; CHANGELOG y gobierno en `t3`.
- Perfiles `nextjs` (Next.js 16), `supabase` (CLI v3) y `odoo-addon` (Odoo 19.0 y 20.0): cada uno con una regla que Claude carga solo al tocar archivos del stack.
- `bin/starter-diff`: compara un proyecto con el starter actual en 11 estados, sin escribir nada, e imprime la línea del lock a editar.
- Publicación: README (en español, con resumen en inglés), licencia MIT, CHANGELOG `0.1.0` y tag [`v0.1.0`](https://github.com/jadriangz/project-starter/tree/v0.1.0).

## Cómo se usó Claude Code
Planeación en el Estudio de Proyectos (clasificación por Tier y Dossier). Construcción con E/G ligero: revisión goldfish del contrato y del diff de cada hito.
- **Delegado en Claude Code:** implementación, tests, fixtures y las revisiones goldfish.
- **Decisión y verificación humana:** clasificación y alcance, respuesta a cada pregunta abierta, aprobación de cada plan antes de escribir código, pruebas manuales en un proyecto generado (`/memory` y la carga de la regla de Next.js) y la publicación.
- En el Hito 2, un spike con canarios comprobó el aislamiento antes de escribir los skills: uno en el chat (`context: fork`), uno en `CLAUDE.md` (`omitClaudeMd`) y uno en el agente (`agent:`).
- Antes de publicar, un goldfish que solo vio el README y el árbol del repo tuvo que explicar el starter; lo que no pudo deducir se corrigió.

## Resultados
- Generación sin red (`unshare -rn`): 0,10 s (Tier 0), 0,18 s (Tier 1), 0,21 s (Tiers 2 y 3), cada proyecto con 1 commit y sin divergencias en `starter-diff`.
- Smoke: 178 checks en verde en 6 s (Ubuntu 24.04.5 sobre WSL2), con combinaciones de stack y un proyecto manipulado que provoca los 11 estados de `starter-diff`. Dos mutaciones deliberadas hacen fallar el smoke.
- Skills probados sobre fixtures con defectos sembrados: `/revisar-diff` encontró el defecto, `/revisar-diseno` listó las dos omisiones, `/cierre-hito` no commiteó y `/bitacora` omitió los nombres en modo anonimizado.
- Revisiones goldfish: la del contrato encontró 35 hallazgos (7 altos) y, ya corregido, la segunda dio 0 altos; los diffs de los hitos 1 a 3 dieron 0 altos y todos los hallazgos se aplicaron.
- Antes de publicar: gitleaks 8.30.1 sin hallazgos sobre el historial completo (9 commits, hasta `798ed25`) y el árbol, más un grep de rutas y correos; un clon limpio siguiendo solo el README termina con código 0, 1 commit y árbol limpio.

## Aprendizajes
- Un comodín en `allowed-tools` preaprueba más de lo que parece: con `Bash(sed -n *)` y `Bash(git diff *)`, Claude ejecutó sin preguntar `sed -n -i` (truncó un archivo) y `git diff --output` (creó otro). Los skills pasaron a reglas exactas y una regla de smoke prohíbe el `*`.
- La documentación vigente cambió más de lo esperado: Supabase CLI v3 (2 nov 2026) pasó a local por defecto, y Odoo 20 movió los permisos de `ir.model.access.csv` a `ir.access.csv`. Una regla escrita de memoria habría salido mal; leer la página antes de cada viñeta es lo que hace confiable un perfil.
- Las instrucciones «para probar» del README fallaban en una máquina real: un directorio temporal queda fuera de las reglas `includeIf` y el primer commit falla sin identidad global. El smoke no lo detectaba porque trae su propia identidad; seguir el README con un `HOME` temporal sí.
- Las reglas `includeIf gitdir:` solo se evalúan dentro de un repo, así que un diagnóstico de identidad desde la carpeta padre no las ve.
- Un `deny` de `Read` también bloquea editar o crear el archivo: Claude no puede mantener `.env.example` con el `deny` actual.
- Una prueba de «solo lectura» basada en nombres de archivo y `git status` no detecta la reescritura de un archivo ya modificado; hace falta comparar contenido.
- Un canario por fuente de contexto es la forma más barata de probar el aislamiento de un subagente.

