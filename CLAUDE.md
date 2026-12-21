# portfolio
Proyecto personal · Tier 2 · metodología `eg-completo` (en el lock de project-starter figura como `eg`) · visibilidad publico. Generado el 2026-11-26 con project-starter.
Landing estática bilingüe (es/en) del portafolio de Adrián: convierte las entradas de bitácora de `content/projects/` en casos de estudio públicos para presentar mi perfil profesional.

## Comandos
- Instalar: `npm install` · Dev: `npm run dev` · Test: `npm test` · Lint: `npm run lint` · Tipos: `npm run typecheck`
- Verificación completa: `npm run check` (lint + tipos + tests con fixtures) · Build: `npm run build` (valida el contenido real) · Humo de rutas: `npm run smoke`
- `npm run smoke` revisa el último build: córrelo después de `npm run build`, que exige `ANON_BLOCKLIST`. CI en `.github/workflows/ci.yml`: `check`, `scan:blocklist -- --tree`, `build` y `smoke`. Vercel corre `scan:blocklist -- --tree` antes de cada build (`vercel.json`).
- Escaneo del repo: `npm run scan:blocklist` (archivos actuales; con `-- --range <a>..<b>`, los commits de un push; con `-- --history`, todo). El historial privado tiene coincidencias viejas aceptadas (Enmienda 5): `--history` solo debe salir limpio en el repo público. El script lee `ANON_BLOCKLIST` del entorno. El hook `pre-push` (opcional: `npm run hooks:install`) y el release usan la de `.env.local` si existe, y se detienen si la del entorno es otra. El hook no deja subir commits privados a un repo que no sea `portfolio-dev`.
- Release al repo público: `npm run release -- vX.Y.Z <carpeta-pública>`, con la versión de `package.json`. Hace el commit, no el push: lo corre Adrián.
- Enlaces externos: `npm run check:links`, sobre el último build. Manual, fuera de la CI.
- Next.js 16 (Node 22.12+ o 24, por Vitest 5): `npm run dev` · `npm run build` · `npm run start` · lint con el script del linter de `package.json` (`next lint` ya no existe) · tipos de rutas: `npx next typegen`.

## Stack
Next.js 16.x (App Router) + TypeScript, Tailwind CSS, next-intl, gray-matter + yaml + zod 4 + react-markdown (remark-gfm), elkjs (solo en build), Vitest. Node 22.12+ o 24 (CI en Node 22). Despliegue en Vercel (Hobby). Versiones exactas en el lockfile; confirmar la última 16.x estable al hacer el scaffold.

## Estructura
- `content/projects/<slug>.md` (es, canónico) y `<slug>.en.md` (en, opcional) · `content/assets/<slug>/` (solo `.png`, `.jpg`, `.jpeg`, `.webp`, `.avif`)
- `content/diagrams/<slug>.yaml` (diagrama del caso, etiquetas es/en, sin coordenadas) · `content/trayectoria.yaml` (empleadores anonimizados) · `content/pages/about.md` y `about.en.md` (Sobre mí, sin frontmatter) y `home.yaml` (stack de Inicio)
- `src/lib/content/`: ÚNICO lector de `content/` (esquema, filtro de visibilidad, blocklist; incluye los YAML). Las páginas usan `getContent()` de `index.ts`; los tests, `loadContent()` con los fixtures de `tests/fixtures/content/`
- `src/lib/diagram/`: YAML validado → elkjs → 4 acomodos por idioma (horizontal, vertical, vertical de la última etapa e impresión), solo en build. El cliente solo puede importar tipos de aquí: un valor arrastraría `elkjs` (lo vigila `npm run smoke`)
- `src/lib/seo.ts`: canonical, `hreflang`, Open Graph y sitemap; cada página usa `pageMetadata()`. Sin `SITE_URL` no se publica ninguna dirección
- `src/app/[locale]/`: páginas · `src/i18n/`: next-intl, sin proxy · `messages/{es,en}.json`: textos de la UI y de Inicio (el loader los escanea con el blocklist) · `src/config/site.ts`: LinkedIn y `SITE_URL` (sin valor hasta H4) · `src/app/global-not-found.tsx`: 404 única y bilingüe
- `docs/dossier.md` (qué, hitos y criterios; incluye las Enmiendas 1 a 5) · `docs/plan.md` (checklist de avance) · `docs/bitacora.md` (decisiones y avances) · `docs/anonimizacion.md` (checklist) · `docs/research.md` (investigación de opciones) · `docs/adr/` (plantilla). `docs/spec.md`, `docs/brief.md` y `docs/prd.md` solo apuntan al Dossier.

## Convenciones
- Licencia: MIT para el código; derechos reservados para `content/` y `docs/` (`LICENSE` raíz, MIT puro para que GitHub lo etiquete; avisos en `content/LICENSE` y `docs/LICENSE`).
- Código, commits y nombres de archivo en inglés; contenido y docs en español; UI en es/en con next-intl.
- Ninguna página ni componente lee `content/` directamente: todo pasa por `src/lib/content`.
- Todas las rutas deben ser estáticas. Si `next build` marca una como dinámica, es un bug.
- Cambios pequeños, con mensaje claro; un tema por commit.
- Nunca leer ni escribir secretos (`.env`, `.env.*`, `secrets/`). `ANON_BLOCKLIST` vive solo en variables de entorno (`.env.local`, Vercel, secret de GitHub Actions); si hace falta una variable nueva, dime la línea exacta para que la añada yo.
- Cada push a `main` publica en producción (desde el primer deploy, H4). Todo cambio en `content/` o `docs/` requiere relectura de Adrián y `npm run scan:blocklist` limpio antes del push. Los binarios que lista el escaneo se revisan a ojo.
- El blocklist se aplica al texto crudo y también al Markdown interpretado (`src/lib/content/rendered.ts`). Si cambian los plugins de `src/components/markdown.tsx`, cambia también ese parser.
- Sin HTML crudo en los `.md` de `content/`, tampoco comentarios `<!-- -->`: rompe el build (`RAW_HTML`). Tampoco imágenes en Markdown (`IMAGE_NOT_ALLOWED`): ninguna ruta las sirve.
- Los errores del loader dan `archivo:línea · código · campo` y nunca repiten contenido (ni el término del blocklist, ni valores de zod o YAML); en `content/assets/` solo la carpeta del proyecto y la posición del archivo. Los logs de CI son públicos.
- Visibilidad publico, con dos repos (Enmiendas 4 y 5 del Dossier): `portfolio-dev`, donde se desarrolla, es PRIVADO de forma permanente; `portfolio` es público y solo recibe un commit por release. Todo se escribe como si fuera público. No commitear entradas `privado`, nombres de empresa o cliente, cifras internas ni capturas con datos reales.
- Tests, fixtures y docs solo usan términos inventados (acme, ejemplo, demo), nunca nombres reales ni términos del blocklist, tampoco como ejemplo.
- Next.js 16: `params` es asíncrono (`await params`). Sin `src/proxy.ts`: `/` redirige a `/es` (307) en `next.config.ts`.
- El idioma se lee con `next/root-params`, no con `setRequestLocale`. No uses `notFound()` para la 404: su HTML llega vacío (ADR-2).
- Las 6 secciones `##` llevan el título exacto de la plantilla, en orden y en el idioma del archivo (admite una nota entre paréntesis, que no se publica). La página muestra los títulos de `messages/`.
- `tier` y `metodologia` son de uso interno: no se muestran en el sitio (Enmienda 2). `orden` (opcional) pone una entrada primero en Inicio y listados.
- `estado` decide qué se publica: `idea` y `por-publicar` se validan y escanean, pero no generan página, listados ni sitemap.
- Impresión: cuerpo ≥ 10.5 pt, objetivo 2 hojas A4 de texto y máximo 3; un caso con diagrama suma como máximo 1 (total ≤ 4): solo la etapa final, en vertical y sin interactividad, en el espacio libre si cabe legible o en hoja propia (Enmienda 3). Nunca recortar contenido para que quepa. Siempre en tema claro: el oscuro vive en `@media screen`.
- El selector de idioma es un `<a>` con carga completa: una navegación de cliente recrea `<html>` y pierde `data-theme`.
- Colores solo por tokens CSS (en `src/app/globals.css`; `tests/theme.test.ts` comprueba el contraste; única copia: `src/config/og.ts`, para la imagen Open Graph) con variante clara y oscura (también en el SVG de los diagramas); nada de colores fijos.
- Los diagramas nunca llevan coordenadas: las calcula elkjs en el build. La isla cliente solo cambia clases; nunca calcula layout.
- Los diagramas cargan en su última etapa, con y sin JavaScript; no hay vista con todo visible (Enmienda 3).
- Animaciones solo en CSS, sin bucles, sobre `transform` y `opacity`, y dentro de `prefers-reduced-motion: no-preference`.

## Cómo trabajar aquí
- Plan mode antes de cambios no triviales. Cada sesión trabaja un solo hito de `docs/plan.md` (un hito puede ocupar varias sesiones).
- Fuente de verdad: `docs/dossier.md` (qué, por qué y criterios) y `docs/plan.md` (cuándo). Si el código y el Dossier difieren, preguntar.
- Al empezar el Hito 1, llenar `docs/plan.md` con la checklist de la sección 7 del Dossier.
- Metodología: Tier 2 · E/G completo acotado. El Dossier se revisa con goldfish antes de codificar y cada hito cierra con `/revisar-diff N` (goldfish con solo el diff y el criterio).
- Skills: `/hito N` (plan del hito), `/revisar-diff N` (goldfish del diff), `/cierre-hito N`, `/bitacora` y `/revisar-diseno`.
- No commitear sin que se pida. No modificar entradas de `content/` sin que se pida: las revisa Adrián.

## Definición de hecho
`npm run check` en verde, criterio de aceptación del hito cumplido, `docs/plan.md` y `CLAUDE.md` actualizados si se aprendió algo, y entrada en `docs/bitacora.md`.
