# Plan · portfolio

Derivado de la sección 7 de `docs/dossier.md`. Los criterios de aceptación no cambian sin cambiar antes el Dossier.

- **Estado global:** H0 y H1 cerrados el 2026-12-15; H2 y H3, el 2026-12-16; H4 en curso. El repo de desarrollo es siempre privado; el público nace en H4.
- **Regla:** cada sesión de Claude Code trabaja un solo hito, en plan mode; un hito puede ocupar varias sesiones.
- **Cierre de cada hito:** checks verdes, revisión goldfish del diff y entrada en `docs/bitacora.md`.

| Hito | Nombre | Sesiones | Estado |
| --- | --- | --- | --- |
| 0 | Contenido, repo y revisión del diseño | 1–2 del Estudio + 1 corta | Cerrado (2026-12-15) |
| 1 | Esqueleto y contrato de contenido | 3 | Cerrado (2026-12-15) |
| 2 | Páginas, i18n y vista imprimible | 3 | Cerrado (2026-12-16) |
| 3 | Motor de diagramas | 3 | Cerrado (2026-12-16) |
| 4 | Calidad, dominio y publicación | 3 | En curso |
| 5 | Cierre y bitácora | 1 | Pendiente |

El detalle de cada hito está en el Dossier; su checklist se llena aquí al empezarlo.

## Hito 0 · Contenido, repo y revisión del diseño

- **Estado:** Cerrado (2026-12-15). Su detalle está en el Dossier. El punto pendiente, el visto bueno del cliente de `reporteria-financiera`, pasa a H4.

## Hito 1 · Esqueleto y contrato de contenido

- **Estado:** Cerrado (2026-12-15).
- **Objetivo:** base ejecutable con el loader validado y las 5 condiciones de fallo de ADR-3 probadas, más las reglas de la Enmienda 1.
- **Entregables:** scaffold Next.js 16; `src/lib/content`; reglas ESLint de lector único; página raíz mínima; fixtures y tests; scripts `lint`, `typecheck`, `test` y `check`; CI con `check` y `build`.
- **Criterio de aceptación:**
  1. `npm run check` en verde.
  2. Pasan el caso feliz, los 5 fallos de ADR-3 (cada uno con exactamente su código), `ANON_BLOCKLIST` ausente y "ningún mensaje repite el valor que lo provocó".
  3. Pasan los tests de la Enmienda 1: `id` inexistente, etiqueta sin `en`, clave de coordenadas, diagrama huérfano y `empleador` ausente en `trabajo`, inexistente y presente en otro `tipo`.
  4. `npm run build` con el contenido real termina sin error e informa "3 entradas validadas" y "1 diagrama validado".
  5. `ANON_BLOCKLIST="<término presente en una entrada real>" npm run build` falla, nombra archivo y línea y no muestra el término, sin modificar `content/`.
  6. Ningún archivo de `src/` fuera de `src/lib/content` lee `content/` ni importa `fs` o sus variantes; el lint lo impide.
  7. El secret `ANON_BLOCKLIST` existe en GitHub Actions y la CI está en verde en `main`.
  8. Adrián busca los términos del blocklist en todo el árbol y en el historial de git, sin coincidencias. Hacer público el repo pasa a H4.
- **Riesgo:** sobre-diseñar el esquema; cambios de la plantilla F a mitad de hito.

Tareas:

Paso 0 · Diseño
- [x] Revisión goldfish del Dossier con la Enmienda 1
- [x] Validar `content/` contra la sección 6 (sin rechazos; blocklist sin probar)
- [x] Aplicar al Dossier los cambios acordados y llenar este plan
- [x] Adrián revisa y aprueba el diff de `docs/`

Sesión 1 · Scaffold
- [x] `create-next-app@16` en un directorio temporal y fusión con el repo, sin perder nada
- [x] Versiones fijadas: Node `^22.12 || ^24`, TypeScript < 6.1, ESLint 9, Vitest 5, zod 4, gray-matter 4, yaml 2
- [x] Scripts `lint`, `typecheck` (con `next typegen`), `test` y `check`
- [x] Reglas ESLint de lector único, comprobadas con un test permanente (`tests/single-reader.test.ts`)
- [x] `cacheComponents` desactivado (la plantilla lo trae activo y habilita rutas parcialmente dinámicas) y `dynamic = "error"` en el layout raíz

Sesión 2 · Loader de proyectos
- [x] `errors.ts` (códigos de ADR-3) y `blocklist.ts` (ya escanea también el texto de los YAML)
- [x] `frontmatter.ts`: solo `---` como apertura (`---js` ejecuta código) y sin la caché de gray-matter
- [x] `schema.ts`, `dates.ts`, `body.ts` y `locate.ts` (línea de cada campo; sirve también para los YAML de la sesión 3)
- [x] `load.ts` (todo por parámetro, errores acumulados) e `index.ts` (rutas reales y entorno)
- [x] `src/app/page.tsx` con los conteos en la consola del build
- [x] Fixtures y tests de los criterios 2 y 5

Sesión 3 · YAML, CI y cierre
- [x] Esquemas de diagramas y trayectoria, cruce de `empleador` (`EMPLOYER_RULE` y `UNKNOWN_EMPLOYER`), archivos admitidos en `content/diagrams/`, escaneo de los valores interpretados de ambos YAML y conteo "1 diagrama validado"
- [x] Tests del criterio 3
- [x] Adrián crea el secret `ANON_BLOCKLIST` en GitHub Actions
- [x] `.github/workflows/ci.yml` (Node 22, `check` y `build`); probado en local con Node 22 y `npm ci`
- [x] CI en verde en `main` (criterio 7): corrida #1, commit `01daf55`
- [x] `/revisar-diff 1`: hecho en la sesión 3, antes de `e295df3`; hallazgos altos resueltos. El ajuste `eca1b90` no tuvo goldfish (ver la bitácora)
- [x] `CLAUDE.md`, este plan y `docs/bitacora.md` al día

Revisión de Adrián
- [x] Búsqueda de términos en el árbol, el historial, los commits y las rutas (criterio 8)

## Hito 2 · Páginas, i18n y vista imprimible

- **Estado:** Cerrado (2026-12-16).
- **Objetivo:** sitio completo y navegable en es y en.
- **Decisiones:** punto 13 de la Enmienda 1 del Dossier y ADR-2.
- **Criterio de aceptación:**
  1. `npm run check` en verde; `npm run build` informa 3 entradas validadas, 0 excluidas y 1 diagrama validado.
  2. 12 páginas de contenido (6 por idioma) y 0 rutas dinámicas en la tabla de `next build`.
  3. `npm run smoke`: las 12 dan 200 con el `<html lang>` correcto; `/` da 307 a `/es`; una ruta inexistente en cada idioma da 404 con el texto en ambos idiomas en el HTML.
  4. `npm run smoke`: 0 enlaces internos rotos y 0 cabeceras `Set-Cookie`.
  5. Una entrada `por-publicar` suma 1 a excluidas, su URL da 404 y su slug aparece 0 veces en el HTML y el JS generados (build en una copia temporal).
  6. Un término del blocklist o un error de esquema en una entrada `por-publicar` rompe la carga (Vitest).
  7. Sin `.en.md`, `/en/projects/<slug>` da 200, con aviso visible y `lang="es"` en el contenido (copia temporal).
  8. Sumar un `.md` publicable lo muestra en el listado y en su página, y en Inicio si es destacado, con 0 cambios de código (copia temporal).
  9. Contraste ≥ 4.5:1 en texto y ≥ 3:1 en controles y foco, en ambos temas (Vitest sobre los tokens).
  10. `data-theme` fijado antes del primer render; 0 parpadeos en 5 recargas por tema (navegador).
  11. Sin scroll horizontal de página a 360, 768 y 1440 px (navegador).
  12. Cada caso imprime con cuerpo ≥ 10.5 pt, objetivo 2 hojas A4 y máximo 3, en es y en, sin recortar contenido (PDF desde Chrome).
- **Riesgo:** que el diseño consuma sesiones sin límite (acotado a la sesión 2, con una ronda de ajustes); `globalNotFound` es experimental (lo vigila el humo).

Tareas:

Paso 0 · Decisiones
- [x] Verificar next-intl con Next.js 16.5 y generación estática (proyecto de prueba fuera del repo)
- [x] Registrar las decisiones en el Dossier, este plan y `CLAUDE.md`
- [x] `docs/spec.md` apunta al Dossier; español de `consultora-odoo` igualado al inglés

Sesión 1 · Datos e i18n
- [x] `por-publicar` en el esquema, conteo de excluidas y tests
- [x] Resumen derivado de Problema, agrupación y orden de proyectos, con tests
- [x] next-intl: `src/i18n/`, `messages/` y `next.config.ts`
- [x] Rutas en `src/app/[locale]/` y `src/app/global-not-found.tsx`, sin diseño
- [x] `scripts/smoke.mjs`, `npm run smoke` y su paso en la CI
- [x] Criterios 5, 7 y 8 en una copia temporal

Sesión 2 · Diseño y tema
- [x] Textos de Inicio (`messages/`) y Sobre mí (`content/pages/`), LinkedIn y "CV disponible a solicitud"
- [x] El loader escanea también `content/pages/` y `messages/*.json` con el blocklist (ADR-3)
- [x] Stack de Inicio: lista curada en `content/pages/home.yaml`, única para ambos idiomas y dentro del escaneo
- [x] `rol` opcional en el `.en.md`; títulos de sección desde la interfaz, con validación de título y orden en el loader
- [x] `rol` en los 3 `.en.md`, aprobado por Adrián
- [x] Tokens claro y oscuro, script en el `<head>` y botón de tema
- [x] Componentes, selector de idioma, aviso de traducción, grupos y trayectoria
- [x] Criterios 9, 10 y 11 verificados (Vitest y navegador)
- [x] Enmienda 2: campo `orden`; `tier` y `metodologia` fuera del sitio; tipo en la cabecera del caso
- [x] Ronda de ajustes visuales de Adrián: barra fija, idioma "ES / EN", ícono de tema y sección activa

Sesión 3 · Impresión y cierre
- [x] Vista imprimible y lugar reservado del diagrama
- [x] Verificación completa de los 12 criterios, bitácora y documentación
- [x] Revisión goldfish de `7500d72..HEAD` (hasta `1c37155`), no solo del diff sin commitear: `f4b3309` ya agrupaba las sesiones 1 y 2. Un hallazgo tratado como alto, corregido con tests; los bajos pasan a H4
- [x] `/revisar-diff 2` sobre esa corrección: el escaneo usa las mismas cadenas que la página, HTML crudo prohibido (`RAW_HTML`), código dentro de citas y resumen con GFM, con tests y mutaciones
- [x] `/cierre-hito 2`: los 12 criterios comprobados de nuevo sobre `809a00c`

## Hito 3 · Motor de diagramas

- **Estado:** Cerrado (2026-12-16).
- **Objetivo:** el caso de la plataforma omnicanal muestra su diagrama interactivo, generado desde el YAML.
- **Decisiones:** ADR-4, RF11 y Enmienda 3 del Dossier (impresión).
- **Entregables:** `src/lib/diagram` (YAML validado → elkjs → modelo con posiciones → SVG horizontal y vertical, con clases semánticas y tokens); isla cliente con recorridos, panel por sistema y etapas; lista accesible y texto alternativo generados del YAML; transición de entrada ≤ 200 ms al resaltar, sin bucles y solo con `prefers-reduced-motion: no-preference`; estilos de impresión.
- **Criterio de aceptación:**
  1. Tests de snapshot del SVG: dos builds dan el mismo resultado.
  2. Un diagrama de prueba de 30 nodos no tiene cajas encimadas (rectángulos del modelo).
  3. El diagrama se recorre y opera solo con teclado (Tab, Enter, Escape).
  4. Sin JavaScript se ve el SVG completo, en la última etapa, igual que al cargar con JavaScript.
  5. Impresión, en es y en: el texto de cada caso ocupa ≤ 3 hojas A4; el diagrama suma ≤ 1 (total ≤ 4) y muestra solo la etapa final, en vertical, legible (≥ 9 pt) y sin interactividad. La leyenda incluye la URL de la versión interactiva (probada con una URL ficticia hasta H4).
  6. JavaScript de la isla ≤ 15 KB comprimido.
  7. `next build` sigue sin rutas dinámicas.
  8. `elkjs` no aparece en ningún archivo de JavaScript del cliente (`npm run smoke`).
- **Riesgo:** acomodo de ELK poco legible (mitigación: pistas de orden por capa en el esquema de §6, nunca coordenadas); que la isla crezca (todo el layout se calcula en el build).

Tareas:

Paso 0 · Decisiones
- [x] Enmienda 3: regla de impresión de los casos con diagrama
- [x] Plan del hito aprobado por Adrián
- [x] Flujos de CFDI y banco en la última etapa, en el YAML del diagrama
- [x] Adrián aprueba el diff de `content/` y actualiza `revisado` en `plataforma-omnicanal-erp.md`

Sesión 1 · Motor
- [x] Prueba de legibilidad con el diagrama real (≥ 12 px en pantalla, ≥ 9 pt en papel); si no se logra, proponer pistas de orden por capa
- [x] `elkjs` con versión exacta y `src/lib/diagram/` (etapas, texto y acomodo en 3 variantes)
- [x] Tests de etapas, de resultado repetible y de 30 nodos sin cajas encimadas

Sesión 2 · SVG, página e isla
- [x] Decidido (Adrián): etiquetas de los flujos solo en papel, en el panel y en la lista
- [x] Variante vertical de la última etapa para móvil, con su peso medido (ADR-4)
- [x] Etiquetas impresas sobre su propio flujo, con test
- [x] SVG con clases semánticas y snapshots; rampa por capa con contraste comprobado
- [x] Figura, leyenda, texto alternativo y lista accesible desde el YAML
- [x] Isla: recorridos, panel, etapas y teclado

Sesión 3 · Impresión y cierre
- [x] Impresión de la última etapa, con la URL de la versión interactiva
- [x] `npm run smoke`: SVG en el HTML, peso de la isla y `elkjs` fuera del cliente
- [x] Selector de idioma: el nombre accesible empieza con el texto visible (WCAG 2.5.3); axe en 0
- [x] Verificación de los 8 criterios
- [x] Ajustes de Adrián: panel minimizado y controles en una fila en móvil; texto de los diarios contables en el caso omnicanal (es y en)
- [x] Adrián revisa y aprueba el PDF impreso (es y en)
- [x] Revisión goldfish del hito completo, `acb35ec..HEAD` (HEAD = `df9b5ae`), en lugar de `/revisar-diff 3`: 1 hallazgo alto y 3 medios, corregidos; 4 bajos, a H4
- [x] `/cierre-hito 3`

## Hito 4 · Calidad, dominio y publicación

- **Estado:** En curso. Plan aprobado el 2026-12-21; sesión A en `aae9d7a`; sesión B en `41a53b1`; sesión C en curso, detenida antes de renombrar el repo.
- **Decisiones:** Enmiendas 4 y 5 del Dossier.
- **Regla:** cada sesión termina con una pausa para commit. Hasta el último paso no se despliega nada.
- **Criterio de aceptación:** el de H4 en el Dossier. Por paso:
  1. *Calidad:* `check`, `build` y `smoke` en verde; cada comprobación nueva del humo falla al romper lo que vigila; Lighthouse móvil local ≥ 90 / 95 / 95 en Inicio y en el caso omnicanal, en ambos temas; cada caso imprime ≤ 3 hojas de texto, más 1 de diagrama.
  2. *Escaneo:* detecta un término inventado en cada lugar; sale con 1 si hay coincidencia o falta la lista, y con 0 si está limpio; nunca imprime el término. Una coincidencia solo en historial viejo no detiene el hook; una en el árbol o en un commit del push, sí. Con la lista real (Adrián), 0 coincidencias en `--tree`.
  3. *Release:* la 1.ª corrida deja 1 commit y la 2.ª, 2; árbol idéntico al de `HEAD`; ningún commit privado en el destino; con un término plantado no hay commit; cada condición incumplida lo detiene, con su test.
  4. *SEO (dominio ficticio, copia temporal):* 12 páginas con canonical propio y `hreflang` recíproco; sitemap con 12 URLs y ninguna de un caso `por-publicar`; URL en el diagrama impreso; 0 rutas dinámicas.
  5. *Enlaces:* todos los externos responden 200; LinkedIn bloquea scripts y lo abre Adrián.
  6. *Condiciones:* relectura con fecha en este plan, escaneo en 0 y ningún hallazgo alto abierto.
  7. *Repo público:* 1 commit al nacer, CI en verde y `portfolio-dev` privado.
  8. *Producción:* `/es` y `/en` dan 200 con HTTPS en el dominio y en `*.vercel.app`; un build sin `ANON_BLOCKLIST` falla; un preview sin sesión no muestra el sitio; Lighthouse ≥ 90 / 95 / 95 en ambos temas; 1–2 lectores identifican rol y propuesta de valor.

Tareas:

Paso 0 · Decisiones
- [x] Enmienda 5 del Dossier y visto bueno del cliente de `reporteria-financiera` (`docs/anonimizacion.md`)
- [x] Plan aprobado por Adrián

Sesión A · Calidad y escaneo
- [x] `npm run smoke`: vista por defecto en móvil (`dg-vertical-final`), anclas e `id` repetidos, `.nft.json` sin `content/` y script de tema en el `<head>`
- [x] Mantener presionado Enter o Espacio sobre un sistema ya no alterna la selección
- [x] Lista de etapas en texto: dos puntos, y nombra los flujos que se retiran por sí solos
- [x] Impresión de la ficha con 2 o más enlaces
- [x] La 404 sin barra, en la Enmienda 2; comentario de `.theme-toggle`
- [x] `pausado` sin `fin` muestra "En pausa"; imágenes en Markdown rompen el build
- [x] Lighthouse local e impresión de los 3 casos, en es y en
- [x] `scripts/scan-blocklist.mjs`, `npm run scan:blocklist` y hook `pre-push` opcional
- [x] Adrián: escaneo con la lista real. Árbol limpio; 10 coincidencias solo en historial viejo, aceptadas (Enmienda 5, punto 13)
- [x] Adrián instala el hook

Sesión B · Publicación, SEO y enlaces
- [x] Escaneo por modos (`--tree`, `--range`, `--history`), hook que solo mira el árbol y los commits del push, y `--tree` en la CI
- [x] `scripts/release.mjs` y `npm run release -- vX.Y.Z <carpeta-pública>`, con tests; sin push
- [x] Canonical, `hreflang` con `x-default`, `sitemap.xml`, `robots.txt` y Open Graph. Un caso sin traducción apunta su canonical a `/es`
- [x] Un build de producción en Vercel sin `SITE_URL` falla
- [x] `npm run smoke`: la URL de la versión interactiva sale en la figura impresa, si existe `SITE_URL`
- [x] `npm run check:links`, manual y fuera de la CI
- [x] Adrián abre su enlace de LinkedIn

Sesión C · Publicación. Las condiciones valen antes de cada publicación: repo, primer deploy y dominio
- [x] Adrián relee `content/` (incluidos los textos señalados el 15 dic 2026) y `docs/`, después de las correcciones del goldfish: completa el 2026-12-21, con una segunda revisión del Estudio sobre el texto completo
  - [x] Ajustes de su relectura: anonimización, diagrama, reportería y Dossier
  - [x] `content/trayectoria.yaml`: sin la mención del ascenso; las dos filas quedan igual
  - [x] `revisado: 2026-12-21` en reportería y plataforma
- [x] `LICENSE` raíz con MIT puro, avisos de derechos reservados en `content/LICENSE` y `docs/LICENSE`, y README y `CLAUDE.md` que sirvan en ambos repos
- [x] Revisión goldfish del hito, `8d3fbb0..668e9de`, en lugar de `/revisar-diff 4` (que solo ve lo que no tiene commit): 0 altos, 5 medios y 4 bajos corregidos con tests; 3 bajos, a H5. No cubre lo posterior a `668e9de`: esas correcciones y los avisos de licencia, comprobados con tests
- [x] Adrián decide los bajos del goldfish (abajo)
- [x] `version` de `package.json` en `0.9.0`
- [ ] Escaneo limpio (Adrián): `--tree` aquí; `--history` en el público, incluido en el release
- [ ] Adrián, en este orden: renombra el privado a `portfolio-dev`, actualiza el remoto, comprueba `git remote -v`, crea `portfolio` vacío, agrega su secret `ANON_BLOCKLIST`, corre el release `v0.9.0` y hace push. Comandos: Dossier, Anexo D, paso 3
- [ ] Vercel: proyecto vacío, Standard Protection y conexión a `portfolio-dev` sin `ANON_BLOCKLIST`. El primer deploy siempre es de producción, y así falla sin publicar nada
- [ ] Un preview sin la variable falla; con ella, pide sesión
- [ ] Dominio, `SITE_URL`, escaneo limpio, variable en Production y primer deploy, con los 3 casos
- [ ] Release `v0.9.1`, con el dominio
- [ ] Opcional: correo público, solo si el registrador da reenvío gratis
- [ ] Lighthouse en producción, impresión y 1–2 lectores externos

Hallazgos bajos de la revisión goldfish de H4, decididos por Adrián
- [x] 2. Release: el commit se crea sin moverlo a `main`; entra solo si su escaneo sale limpio. Si se interrumpe, no queda nada que subir
- [x] 4. README: el término de ejemplo cambia cada vez y no coincide con nada del repo
- [x] 5. El hook y el release usan siempre `.env.local` si existe, y se detienen si el entorno trae otra lista
- [x] 7. Vercel corre `scan:blocklist -- --tree` antes de compilar (`vercel.json`)
- Los bajos 1, 3 y 6 pasan a H5

## Hito 5 · Cierre y bitácora

- **Estado:** Pendiente. Objetivo y criterio, en el Dossier.

Trasladado de H4 (bajos de su revisión goldfish)
- [ ] 1. Escaneo, textos que pasan sin aviso: archivos que no son UTF-8, binarios sin nulos al inicio (importa si se agrega el CV en PDF), HTML en línea que parte un término en `docs/` o README, y mensajes de tags firmados ya fusionados. Una segunda carpeta en la línea de comandos se ignora
- [ ] 3. Release: si la copia falla a medias quedan archivos sueltos en la carpeta pública, y un archivo ignorado ahí con el mismo nombre se sobrescribe
- [ ] 6. `build-server.mjs`: `next start` puede quedar vivo si el proceso recibe SIGTERM
