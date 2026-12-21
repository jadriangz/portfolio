# Dossier · Landing del portafolio

Nov 26, 2026 · @Adrián Garza · Enmienda 1: Dec 15, 2026

> **Enmienda 1 (15 dic 2026).** Cambios respecto a la versión del 26 nov, decididos por Adrián en el Estudio:
> 1. v1 pasa de 2 a 3 casos: se suma la plataforma omnicanal sobre Odoo (trabajo, anonimizada, con visto bueno del empleador).
> 2. Los proyectos se presentan en dos grupos: **Trayectoria laboral** (`tipo: trabajo`, por empleador anonimizado) y **Proyectos independientes** (`personal` y `cliente`). La portada mezcla los destacados de ambos.
> 3. Diagramas interactivos generados en el build (ADR-4) y un hito nuevo para su motor (H3).
> 4. Tema claro y oscuro (ADR-5).
> 5. Dominio propio en v1 (antes, no-objetivo).
> 6. Esquema: campo nuevo `empleador`; valor nuevo `propia` en `metodologia`; archivos nuevos `content/diagrams/<slug>.yaml` y `content/trayectoria.yaml`, dentro del alcance del blocklist.
> 7. Se mantienen sin cambio: ADR-1, ADR-2, ADR-3, npm, react-markdown (sin MDX), Playwright fuera, umbrales de Lighthouse y la regla de rutas estáticas.
> 8. Fuera de v1, en v1.1: chat "Pregúntale a mi portafolio" y paleta ⌘K. Investigación de opciones: `docs/research.md`.
> 9. Revisión goldfish de la enmienda (15 dic 2026): 2 hallazgos altos, 10 medios y 17 bajos. Aplicados los acordados con Adrián: diagrama huérfano, esquemas de diagramas y trayectoria, alcance y mensajes del loader, versiones mínimas y el riesgo aceptado de §9.
> 10. Ajuste al cerrar H1 (15 dic 2026): hacer público el repo pasa del cierre de H1 a H4, con el visto bueno del cliente de `reporteria-financiera` y la relectura de `content/` confirmados por Adrián, y con el escaneo del blocklist (árbol, historial, commits y rutas) repetido justo antes y limpio. H4 suma el escaneo como script del repo.
> 11. Cierre de H0 (15 dic 2026): su único punto pendiente, el visto bueno del cliente de `reporteria-financiera`, pasa a H4 como condición de publicación.
> 12. Condiciones de publicación (15 dic 2026): las del punto 10 aplican también al primer deploy de producción en Vercel y a cualquier dominio público. Los previews exigen sesión desde antes del primer deploy. Si el visto bueno se retrasa, el sitio puede lanzarse sin el caso de reportería (mecanismo: punto 13).
> 13. Decisiones de H2 (16 dic 2026), tomadas por Adrián:
>     - **Exclusión:** valor nuevo `por-publicar` en `estado`. La entrada se valida y se escanea, pero no genera página, listados ni sitemap; el build informa aparte cuántas quedaron excluidas.
>     - **i18n:** next-intl sin proxy; `/` redirige siempre a `/es` (307), sin negociar el idioma.
>     - **404:** una sola página bilingüe con `global-not-found`.
>     - **Impresión:** cuerpo ≥ 10.5 pt; objetivo de 2 hojas A4 y se aceptan 3. Nunca se recorta contenido para que quepa.
>     - **CV y contacto:** v1 no publica el CV en PDF: enlaza a LinkedIn y dice "CV disponible a solicitud". El correo público se define en H4, con el dominio. Sin foto en v1.
>     - **Traducción del rol:** `rol` opcional en el `.en.md`; si falta, se muestra en español con `lang="es"`.
>     - **Títulos de sección:** salen de los textos de la interfaz, por idioma. A cambio, el loader valida el título y el orden de las 6 secciones, no solo la cantidad.
>     - **Textos del sitio:** Sobre mí vive en `content/pages/` e Inicio en `messages/{es,en}.json`; el loader escanea ambos con el blocklist (ADR-3).
>     - **SEO:** el sitemap sigue en H4, que suma `hreflang` y canonical por página.
>
> Revisión goldfish de la enmienda hecha el 15 dic 2026 (punto 9).

> **Enmienda 2 (16 dic 2026).** Cambios decididos por Adrián tras ver el diseño de H2:
> 1. `tier` y `metodologia` ya no se muestran en el sitio, con ninguna etiqueta. Se conservan en el esquema, obligatorios, para uso interno. Motivo: un tier autoasignado invita a comparar a la baja, y la sección 4 de cada caso ("Cómo se usó Claude Code") ya explica el método.
> 2. La cabecera del caso muestra rol, periodo, tipo (trabajo o independiente) y stack, además de los enlaces que existan.
> 3. Campo nuevo `orden` (entero, opcional): Inicio y los listados muestran primero las entradas que lo tienen, en orden ascendente, y después el resto por fecha.
> 4. Barra superior fija en todas las páginas, en una sola fila desde 360 px: navegación, idioma "ES / EN" y tema con un ícono (sol o luna) que indica la acción. "Proyectos" se marca activo también dentro de un caso. La 404 no lleva barra: es una sola página bilingüe, fuera del layout.

> **Enmienda 3 (16 dic 2026).** Impresión de los casos con diagrama, decidida por Adrián al empezar H3. Es una regla general, para todos los casos:
> 1. El texto de un caso ocupa como máximo 3 hojas A4 (objetivo 2). Un caso con diagrama suma como máximo 1 hoja más: total ≤ 4.
> 2. El diagrama impreso muestra solo la etapa final, en orientación vertical y sin interactividad. Si cabe legible en el espacio libre de la última hoja de texto, va ahí; si no, en hoja propia.
> 3. Sigue igual: cuerpo ≥ 10.5 pt, tema claro y nunca recortar contenido para que quepa.
> 4. La leyenda del diagrama impreso incluye "Versión interactiva: <URL canónica del caso>" (en inglés, "Interactive version: <URL>"). El dominio se define en H4: hasta entonces la línea no se imprime.
>
> Decisiones del plan de H3, del mismo día:
> 5. **Estado inicial:** la última etapa, con y sin JavaScript. Las etapas previas se ven con los controles. No existe una vista con todo visible, porque mezclaría sistemas retirados con sus reemplazos; la lista accesible sí describe todas las etapas. Un diagrama sin `etapas` se muestra entero.
> 6. **Animación:** sin bucles. Al resaltar un recorrido hay una transición de entrada ≤ 200 ms y después queda estático; con `prefers-reduced-motion`, es instantáneo.
> 7. **Criterio nuevo de H3:** `elkjs` no aparece en ningún archivo de JavaScript del cliente.

> **Enmienda 4 (16 dic 2026).** Publicación del repo en H4, decidida por Adrián. Reemplaza lo que decían la enmienda 1 (punto 10) y el Anexo D sobre hacer público el repo actual:
> 1. El repo público se publica con un **historial nuevo de un solo commit**: una copia del árbol limpio, sin el historial de desarrollo.
> 2. El repo privado actual conserva el historial completo y **nunca cambia a público**. Por eso el público es otro repo de GitHub: la visibilidad aplica al repo entero, así que una rama huérfana en el actual no basta.
> 3. El escaneo previo a publicar el repo corre sobre ese historial nuevo (árbol, commit y rutas).

> **Enmienda 5 (21 dic 2026).** Decisiones de publicación de H4, tomadas por Adrián en el Estudio. Completa la enmienda 4 y reemplaza lo que el resto del documento diga distinto:
> 1. **Visto bueno:** el cliente de `reporteria-financiera` lo dio; Adrián lo confirmó el 21 dic 2026 (`docs/anonimizacion.md`). El sitio sale con los 3 casos.
> 2. **Repos:** el privado se renombra a `portfolio-dev`; el público se llama `portfolio` y nace con un solo commit. Adrián renombra el privado en GitHub y actualiza el remoto local.
> 3. **Publicación posterior:** un commit por release en el repo público, sin historial privado. Lo prepara un script versionado que corre Adrián: escaneo del blocklist, copia del árbol y commit `release vX`. El push lo hace Adrián.
> 4. **Vercel** se conecta al repo privado `portfolio-dev`.
> 5. **Dominio y primer deploy:** el dominio se compra al final (registrador por decidir). El primer deploy de producción es el último paso del hito, porque `*.vercel.app` ya es público; hasta entonces no se despliega nada, tampoco previews. `SITE_URL` se define en ese paso.
>
> Al aprobar el plan de H4, el mismo día:
> 6. **Regla de publicación:** desde el primer deploy, cada push a `main` publica en producción. Por eso, todo cambio en `content/` o `docs/` requiere relectura de Adrián y `npm run scan:blocklist` antes del push. Un hook `pre-push` versionado y opcional corre el escaneo (alcance: punto 13).
> 7. **`docs/` se publica completo** en el repo público, previa relectura de Adrián.
> 8. **Versiones del repo público:** `v0.9.0` al nacer, `v0.9.1` con el dominio y `v1.0.0` en H5.
> 9. **Licencia:** MIT para el código; derechos reservados para `content/` y `docs/`. El `LICENSE` raíz es MIT puro, para que GitHub lo etiquete; la excepción se declara en el README y en `content/LICENSE` y `docs/LICENSE`. El loader admite `content/LICENSE` y lo escanea.
> 10. **Correo público:** opcional. Si el registrador no ofrece reenvío gratis, v1 sale solo con LinkedIn.
> 11. **Contenido:** una entrada `pausado` sin `fin` muestra "En pausa". Una imagen en Markdown rompe el build (`IMAGE_NOT_ALLOWED`), porque ninguna ruta sirve `content/assets/`.
> 12. **Sesiones de H4:** 3 (antes 2), con una pausa para commit al cerrar cada una.
> 13. **Alcance del escaneo** (ajuste de la sesión B). El historial privado tiene coincidencias en commits viejos, ya retiradas del árbol. Se acepta: ese historial nunca se publica (enmienda 4). Por eso el escaneo tiene modos, y "limpio" significa:
>     - **Push a `portfolio-dev` (hook):** `--tree` (archivos actuales) y `--range` (lo que agregan los commits del push: contenido, rutas, mensaje y autor).
>     - **CI:** `--tree`.
>     - **Builds de Vercel (producción y previews):** `--tree` antes de compilar, con `buildCommand` en `vercel.json`. Si hay una coincidencia o falta la lista, el build falla y no se publica nada. Vercel no espera a la CI. Requiere un deploy desde Git: la CLI no sube `.git`, y sin él el escaneo falla.
>     - **Repo público (release):** `--history`, con todo su historial.
>
>     El hook revisa también el nombre de la rama o tag, y solo deja subir commits privados a `portfolio-dev`: hacia cualquier otro repo, todos deben ser `release vX`. El hook y el release usan siempre la lista de `.env.local` si existe el archivo; si la del entorno es otra, se detienen. Sin ninguna, también.
> 14. **SEO:** `x-default` apunta a `/es`. Un caso sin traducción tiene una sola versión indexable: `/en/...` apunta su canonical a `/es/...`, no declara `hreflang` en inglés y queda fuera del sitemap. Un build de producción en Vercel sin `SITE_URL` falla.

## 1. Resumen y decisión

La landing es un sitio estático bilingüe (es/en) en Next.js que convierte las entradas de bitácora del Estudio en casos de estudio públicos, con una URL estable para presentar mi perfil profesional. Es el primer uso real de project-starter v0.1.0 y entra a su propia bitácora como un caso más.

| Decisión | Valor |
| --- | --- |
| Puntaje de complejidad | 11/18 (antes 10): Alcance 2 · Integraciones 1 · Riesgo y datos 2 · Incertidumbre 2 (motor de diagramas nuevo) · Vida útil 3 · Superficie 1 |
| Tier | 2 (rango 9–13). Sin overrides: Riesgo ≠ 3 e Incertidumbre ≠ 3 |
| Metodología E/G | Completa, acotada: design doc revisado por 1–2 goldfish antes de escribir código, implementación por hitos y goldfish precommit por hito. Sin PRD; 5 ADRs |
| ¿Proyecto de Claude propio? | No (cumple 1 de 5 criterios). Vive como chat del Estudio; el Dossier se copia a `docs/dossier.md` del repo |
| Visibilidad en portafolio | `publico`, tipo personal |
| Repo | Privado, cuenta personal, con el historial de desarrollo: `portfolio`, que en H4 se renombra a `portfolio-dev`. En H4 nace aparte el **público**, `portfolio`, con un solo commit y después uno por release (enmiendas 4 y 5). Local en `~/projects/personal/portfolio` |
| Contenido de v1 | 3 casos: project-starter (personal, terminado), webapp de reportería financiera (cliente, anonimizado) y plataforma omnicanal sobre Odoo (trabajo, anonimizado, con visto bueno del empleador) |
| Organización | Trayectoria laboral (`tipo: trabajo`) y Proyectos independientes (`personal`, `cliente`) |
| Diferenciador visual | Diagramas de arquitectura interactivos generados desde datos (ADR-4); tema claro y oscuro (ADR-5) |
| Idioma | Bilingüe es/en desde v1 |
| Fecha objetivo | Sin fecha fija; el sitio y el repo se publican en H4, con las condiciones de publicación de ese hito |

**Confirmado por Adrián el 26 nov 2026:** Tier 2 con E/G completo acotado; repo público con la regla de contenido (solo se commitean entradas `publico` o `anonimizado`; las `privado` viven fuera del repo); como backfill de v1 solo la webapp de reportería financiera; los demás proyectos se suman después del MVP.

## 2. Problema y usuario

Adrián tiene 8+ años implementando ERP (Odoo) y práctica real de IA aplicada, pero hoy solo puede respaldarlo con un CV en español e inglés y su perfil de LinkedIn: afirman, no demuestran. Quien los lee no ve cómo decide ni cómo trabaja.

| Usuario | Qué necesita |
| --- | --- |
| Visitante con poco tiempo | Entender quién es Adrián y qué hace, y ver 1–2 casos relevantes sin buscar |
| Responsable de TI o datos | Evidencia de juicio: qué se decidió, qué se descartó y por qué, cómo se usó Claude Code y resultados con respaldo |
| Adrián (mantenedor) | Sumar un proyecto sin tocar código y no filtrar información de empresa o cliente por error |

**Costo de no resolverlo:** el trabajo se describe, pero no se muestra: no hay dónde ver las decisiones, los descartes ni los resultados. Además, buena parte de su trabajo es de empresa o de clientes y no puede mostrarse sin un proceso de anonimización que hoy no existe.

## 3. Objetivos y no-objetivos

V1 está lista cuando una URL pública estable en dominio propio muestra 3 casos de estudio bilingües, al menos uno con diagrama interactivo, y el sistema impide publicar por error información que no debe salir.

**Objetivos medibles de v1**

1. La URL pública en dominio propio (con HTTPS) responde 200 en `/es` y en `/en`; el `*.vercel.app` sigue respondiendo.
2. Hay 3 casos publicados (project-starter, reportería financiera y plataforma omnicanal), cada uno en es y en, con las 6 secciones de la plantilla F, agrupados en Trayectoria laboral y Proyectos independientes.
2b. La plataforma omnicanal muestra su diagrama interactivo (recorridos, panel por sistema y etapas) en ambos idiomas y ambos temas; el diagrama se opera con teclado y su texto alternativo se genera del YAML.
3. Cero filtraciones por construcción: el build falla ante cada una de 5 condiciones (entrada `privado`, visibilidad ausente o inválida, `anonimizado` sin fecha de revisión, término del blocklist, `.en.md` con campos no permitidos) y cada una tiene su test.
4. Sumar un proyecto es sumar archivos `.md` y assets: una entrada nueva aparece en el inicio y en su página sin cambiar código (verificado con un fixture).
5. Lighthouse móvil sobre la URL de producción: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95 (umbrales propuestos, ajustables), en tema claro y oscuro, incluida la página del caso con diagrama.
6. Todas las rutas son estáticas: la tabla de rutas de `next build` no marca ninguna como dinámica.
7. Un caso de estudio impreso o guardado como PDF tiene como objetivo 2 hojas A4 de texto y como máximo 3, con cuerpo ≥ 10.5 pt y sin recortar contenido; su diagrama, si lo tiene, suma como máximo 1 hoja (total ≤ 4; enmienda 3).
8. Costo recurrente de $0, salvo el dominio.
9. El caso de estudio de la propia landing está publicado y la bitácora actualizada.

**No-objetivos de v1**

- CMS, base de datos, Supabase o autenticación.
- Chat de IA "Pregúntale a mi portafolio" y paleta ⌘K: v1.1.
- Demos con datos sintéticos, explicadores interactivos, 3D: v1.2 o después.
- CV interactivo: después de v1 (ver "Versiones futuras").
- React Flow u otra librería de diagramas en el cliente (ADR-4).
- Analytics y cookies, y por tanto sin banner de consentimiento.
- Formulario de contacto: solo LinkedIn y, desde H4, `mailto`.
- CV en PDF: el escaneo no cubre PDFs y el CV trae nombres reales. Un PDF anonimizado y escaneado queda como opción de H4.
- PDF pre-generado y descargable: v1 usa la vista imprimible.
- Más idiomas, blog, comentarios o RSS.
- Backfill de otros proyectos además de los 3 de v1 (módulo de portafolio de Odoo, etc.): después del MVP, una sesión del Estudio por proyecto. Los empleadores anteriores pueden aparecer en la trayectoria (`content/trayectoria.yaml`) sin caso de estudio.

### Versiones futuras (backlog posterior a v1)

Sin diseñar ni implementar:

- CV interactivo: página del sitio que presenta la trayectoria como CV navegable; cada experiencia, habilidad o logro enlaza a la sección del caso que lo demuestra. Se genera de `trayectoria.yaml` y los casos (sin contenido duplicado).

## 4. Requisitos

Los requisitos funcionales salen del contrato ya definido en el doc 03 del Estudio; los no funcionales fijan umbrales que se verifican en los hitos.

**Funcionales**

1. **RF1 · Inicio:** propuesta de valor, proyectos destacados (`destacado: true`), stack (lista corta y curada, en `content/pages/home.yaml`) y contacto: LinkedIn y el texto "CV disponible a solicitud". El `mailto` se suma en H4, si el dominio trae reenvío gratis (enmienda 5).
2. **RF2 · Caso de estudio** en `/[locale]/projects/[slug]`: Problema → Enfoque → Solución → Cómo se usó Claude Code → Resultados → Aprendizajes, más rol, periodo, tipo (trabajo o independiente), stack y enlaces (`repo`, `demo`, `caso`) solo si existen. Los títulos de sección son fijos por idioma y salen de los textos de la interfaz.
3. **RF3 · Sobre mí:** texto de `content/pages/about.md` y `about.en.md`, contacto y trayectoria (RF10). Sin traducción, se muestra en español con aviso, igual que un caso.
4. **RF4 · Selector de idioma** que conserva la ruta. Si un caso no tiene traducción, se muestra en español con un aviso visible y `lang="es"` en el contenido.
5. **RF5 · Vista imprimible** del caso de estudio (`@media print`): cuerpo ≥ 10.5 pt, objetivo de 2 hojas A4 de texto y máximo 3. Un caso con diagrama suma como máximo 1 hoja (total ≤ 4): solo la etapa final, en vertical y sin interactividad, en el espacio libre de la última hoja si cabe legible o en hoja propia (enmienda 3). Nunca se recorta contenido para que quepa.
6. **RF6 · Publicación:** solo se renderizan entradas con `visibilidad` `publico` o `anonimizado` y `estado` publicable: `en-curso`, `terminado` o `pausado`. Las de `estado` `idea` o `por-publicar` quedan excluidas de páginas, listados y sitemap, junto con su diagrama. Toda entrada presente en `content/projects/` se valida y se escanea con el blocklist, también las excluidas. El build informa aparte cuántas se excluyeron, solo con el conteo.
7. **RF7 · Raíz `/`:** redirige siempre a `/es` con un 307 definido en `next.config.ts`, sin negociar el idioma. Al compartir el sitio se usa la URL con idioma explícito (`/es` o `/en`).
8. **RF8 · 404** única y bilingüe: español primero y la sección en inglés con `lang="en"`.
9. **RF9 · Grupos de proyectos** (enmienda 1): Inicio muestra los destacados de ambos grupos juntos; `/[locale]/projects` lista **Trayectoria laboral** (entradas `tipo: trabajo`, agrupadas por `empleador`, con los empleadores por periodo y sus casos por `orden` y periodo) y **Proyectos independientes** (`personal` con etiqueta "Standalone", `cliente` con etiqueta "Freelance").
10. **RF10 · Trayectoria** (enmienda 1): Sobre mí incluye una línea de tiempo desde `content/trayectoria.yaml`: empleador anonimizado, periodo, rol y resumen en es/en, y enlaces solo a los casos publicados (una entrada excluida no se enlaza); sin ellos, la fila aparece sin enlace.
11. **RF11 · Diagrama interactivo** (enmienda 1): si existe `content/diagrams/<slug>.yaml`, el caso lo muestra al final de la sección Solución: clic o Enter en un sistema muestra su responsabilidad; elegir un recorrido resalta sus sistemas y flujos y lista sus pasos; un control muestra las etapas de evolución. Al cargar se ve la última etapa; sin JavaScript se ve el SVG completo en esa etapa, con la leyenda (enmienda 3).
12. **RF12 · Tema** (enmienda 1): claro y oscuro; por defecto sigue la preferencia del sistema, con un control para cambiarlo y sin parpadeo al cargar.

**No funcionales**

| Atributo | Requisito |
| --- | --- |
| Rendimiento | Sitio 100% estático; Lighthouse móvil Performance ≥ 90 |
| Accesibilidad | HTML semántico, contraste AA en ambos temas, foco visible y navegación por teclado (incluido el diagrama); `prefers-reduced-motion` desactiva las animaciones de flujo; Lighthouse Accessibility ≥ 95 |
| Responsivo | Legible de 360 a 1440 px; cada diagrama tiene una variante horizontal (≥ 768 px) y una vertical (< 768 px), ambas generadas en el build |
| SEO | `title` y `description` por página, canonical y `hreflang` es/en por página, `sitemap.xml`, `robots.txt` y Open Graph con imagen por defecto; Lighthouse SEO ≥ 95 |
| Privacidad | Sin analytics ni cookies; fuentes autoalojadas con `next/font`; ningún recurso de terceros en runtime |
| Seguridad | Sin secretos en el repo; el blocklist de anonimización vive en la variable de entorno `ANON_BLOCKLIST` (`.env.local`, Vercel y secret de GitHub Actions) y ningún mensaje de error ni log lo imprime |
| Compatibilidad | Navegadores que soporta Next.js 16: Chrome, Edge y Firefox 111+, Safari 16.4+ ([fuente](https://nextjs.org/blog/next-16)) |
| Mantenibilidad | Node.js `^22.12 \|\| ^24` (`engines` en `package.json`; CI en Node 22 LTS), porque Vitest 5 ya no admite Node 20, y TypeScript ≥ 5.5 y < 6.1 (tope de `eslint-config-next` 16.5). Consultado en npm el 15 dic 2026; al hacer el scaffold se confirma y, si cambia, `engines` y esta fila se actualizan; un solo comando de verificación, `npm run check` = lint + `tsc --noEmit` + Vitest; la CI corre además `npm run build` como paso aparte |
| Costo | $0 recurrente, salvo el dominio (H4) |
| Contenido | Resultados solo con evidencia; en entradas `anonimizado`, sin nombres, cifras internas ni capturas con datos reales |

## 5. Arquitectura y stack

El sitio es estático: un único módulo de contenido valida y filtra los `.md`, Next.js genera las páginas por idioma en build y Vercel solo sirve archivos.

```text
content/projects/<slug>.md      es, canónico, plantilla F
content/projects/<slug>.en.md   en, opcional; solo titulo, resumen, rol y cuerpo
content/assets/<slug>/*         capturas y diagramas sin datos reales
        |
        v
src/lib/content   leer *.md -> rechazo de `privado` -> zod (esquema estricto) -> cuerpo (6 `##`)
        |             -> blocklist (env, sobre TODAS las entradas) -> filtro por `estado` -> unir es/en
        |             los errores se acumulan y cualquier violación rompe `next build` (y `next dev`)
        v
content/diagrams/<slug>.yaml    nodos, flujos, recorridos y etapas; etiquetas es/en (enmienda 1)
content/trayectoria.yaml        empleadores anonimizados, periodos y roles; es/en (enmienda 1)
        |
        v
src/lib/content   (mismo loader: valida y escanea también estos YAML con zod y el blocklist)
        |
        v
src/lib/diagram   YAML validado -> elkjs (layout, en build) -> modelo con posiciones -> SVG horizontal y vertical
        |
        v
src/app/[locale]/   inicio | projects | projects/[slug] | about | not-found
        |           generateStaticParams -> HTML estático; el SVG va en el HTML
        |           isla cliente mínima en el caso: recorridos, panel y etapas (cambia clases, no dibuja)
        v
Vercel (Hobby): deploy desde `main`, preview por PR
```

| Componente | Elección | Alternativa descartada y por qué |
| --- | --- | --- |
| Framework | Next.js 16.x (App Router) + TypeScript. Fijar la última 16.x estable al hacer el scaffold (`npm view next version`) | Astro es válida y más ligera para un sitio de contenido. Se mantiene Next.js por ser el default de Adrián y reutilizarse en los casos futuros; revisitar si el mantenimiento pesa |
| Estilos | Tailwind CSS, incluido en `create-next-app` ([fuente](https://nextjs.org/blog/next-16)) | Librería de componentes (shadcn/ui): sobrecarga para \~5 páginas |
| Contenido | `gray-matter` (frontmatter) + `yaml` 2 (archivos `.yaml`: conserva la línea de cada valor) + `zod` 4 (versión mayor fijada) + `react-markdown` con `remark-gfm` (este último desde H2) | MDX: ejecuta código dentro del contenido y suma complejidad de build; las entradas son markdown plano. CMS: fuera de alcance |
| i18n | `next-intl` con segmento `[locale]` (ADR-2) | Diccionario propio, `react-i18next` |
| Pruebas | Vitest para `src/lib/content`; ESLint y `tsc --noEmit`; script de humo de rutas | Playwright completo: excesivo para un sitio estático de \~10 rutas |
| Hosting | Vercel Hobby, conectado al repo privado `portfolio-dev` (enmienda 5) | GitHub Pages o Netlify: sin motivo para salir del default |
| Diagramas (enmienda 1) | `elkjs` en build + SVG propio + isla React mínima (ADR-4) | React Flow, Mermaid en cliente (ver ADR-4) |
| Tema (enmienda 1) | Tokens de color en variables CSS con variante clara y oscura + script en línea antes del primer render (ADR-5) | `next-themes`: válida, pero un script de ~10 líneas basta y evita una dependencia |
| Animación (enmienda 1) | CSS (transiciones y `@keyframes` en `transform`/`opacity`) | Motion o GSAP: innecesarios para resaltar flujos |

### ADR-1: Contrato de contenido bilingüe

Estado: propuesta · Fecha: 2026-11-26

**Contexto:** la bitácora del Estudio ya produce `content/projects/<slug>.md` en español (plantilla F). Hay que servir es y en sin que una traducción pueda cambiar lo que se publica.

**Decisión:** `<slug>.md` es canónico y la única fuente de metadatos y visibilidad. `<slug>.en.md` es opcional y solo puede traer `titulo` (obligatorio), `resumen` (opcional, ≤ 160 caracteres), `rol` (opcional, desde H2) y el cuerpo, que cumple la misma regla de 6 secciones que el canónico (§6). Rompen el build: cualquier otra clave en el frontmatter del `.en.md` (incluido `slug`) y un `.en.md` huérfano, sin su `<slug>.md`. Se agregan dos campos opcionales a la plantilla F: `resumen` (≤ 160 caracteres, para tarjetas) y `revisado` (`YYYY-MM-DD`, obligatorio si `visibilidad: anonimizado`).

**Alternativas descartadas:** frontmatter completo duplicado por idioma (la visibilidad podría divergir y filtrar un caso); carpeta por proyecto con `es.md` y `en.md` (rompe la ruta de los doc 02 y 03 y la entrada ya existente); campos bilingües en un solo archivo (el cuerpo no se parte de forma legible).

**Consecuencias:** hay que actualizar la plantilla F del doc 02 y la entrada de project-starter; un `.en.md` con claves extra rompe el build; si se suman idiomas, revisar el esquema.

### ADR-2: i18n con next-intl

Estado: propuesta · Fecha: 2026-11-26

**Contexto:** el App Router no trae enrutamiento i18n propio y se requieren `/es` y `/en` estáticos.

**Decisión:** `next-intl` con `[locale]`, prefijo de idioma siempre y español por defecto. Archivos: `src/i18n/routing.ts`, `src/i18n/request.ts` y `src/i18n/navigation.ts`, sin `src/proxy.ts` (ver la actualización de H2) ([next-intl](https://next-intl.dev/docs/routing/setup), [Next.js 16](https://nextjs.org/blog/next-16)). Para mantener el renderizado estático: `generateStaticParams` y `next/root-params`, disponible por defecto desde Next.js 16.3; en versiones previas, `experimental.rootParams` o `setRequestLocale` ([next-intl](https://next-intl.dev/docs/routing/setup)).

**Alternativas descartadas:** diccionario propio (menos dependencias para \~40 cadenas, pero habría que escribir enrutamiento y negociación de idioma); `react-i18next`, que requiere más adaptación en el App Router.

**Consecuencias:** riesgo de perder el renderizado estático sin aviso, por eso el criterio de aceptación "ninguna ruta dinámica en `next build`". Con `globalNotFound` experimental, una actualización de Next.js puede cambiar la 404: el script de humo lo vigila.

**Actualización de H2 (16 dic 2026):** verificado con un proyecto de prueba, next-intl 4.17.3 y Next.js 16.5.2:
- Se usa `next/root-params`, disponible por defecto desde 16.3; next-intl ya marca `setRequestLocale` como legacy.
- Sin proxy y con `dynamic = "error"`, todas las rutas quedan estáticas, y usar una API dinámica rompe el build.
- `/` redirige a `/es` con `redirects` de `next.config.ts`. Sin proxy no hay negociación de idioma ni cabecera `Link` con los idiomas alternos: los `hreflang` van en los metadatos (H4). La cookie de idioma se desactiva (`localeCookie: false`).
- `notFound()` con `[...rest]` entrega un HTML sin texto ni `lang`, que depende de JavaScript. Por eso la 404 es `src/app/global-not-found.tsx`, con `experimental.globalNotFound`.

### ADR-3: Filtro de visibilidad único, con fallo en build

Estado: propuesta · Fecha: 2026-11-26

**Contexto:** el repo es público y la landing muestra proyectos de empresa o cliente anonimizados. Un error aquí es reputacional y contractual.

**Decisión:** un solo módulo (`src/lib/content`) lee `content/`; ninguna página lo lee por su cuenta, y una regla ESLint `no-restricted-imports` prohíbe importar `fs`, `node:fs`, `fs/promises` y `node:fs/promises` en `src/**` fuera de `src/lib/content`; `no-restricted-syntax` bloquea esos mismos módulos por `require` e `import()`. Su función interna recibe por parámetro `projectsDir`, `assetsDir`, `diagramsDir`, `pagesDir`, `messagesDir`, `careerFile`, el blocklist ya parseado y la fecha de "hoy" (así los tests usan fixtures sin tocar `content/`); solo su `index.ts` fija las rutas reales (`content/projects`, `content/assets`, `content/diagrams`, `content/pages`, `content/trayectoria.yaml` y `messages/`) y lee `ANON_BLOCKLIST`. El contenido real lo valida `next build`; `npm run check` solo prueba las reglas con fixtures. Rompen el build, cada una con su propio código de error (tabla más abajo):

1. una entrada `privado` en el repo: `visibilidad: privado` en un `<slug>.md`. Se comprueba antes del esquema; esa entrada emite solo este error (no pasa por el esquema ni por la regla del cuerpo), pero sí se escanea con el blocklist;
2. `visibilidad` ausente o fuera del enum en un `<slug>.md`;
3. `anonimizado` sin `revisado`, o con una fecha inválida o futura;
4. una coincidencia con el blocklist;
5. un `.en.md` con claves no permitidas: cualquier clave distinta de `titulo`, `resumen` y `rol`, incluida `visibilidad` con cualquier valor (`privado` en un `.en.md` es condición 5, no 1).

Cada test de condición comprueba que aparece exactamente su código y ningún otro.

Además, `ANON_BLOCKLIST` ausente o vacía (tras descartar términos vacíos) rompe **cualquier** `next build` (local, CI, preview y producción) y también `next dev`: `next build` siempre fija `NODE_ENV=production`, así que no se distingue por entorno. La lectura se separa en una función pura, `parseBlocklist(raw)`, que lanza el error si `raw` es `undefined` o queda vacía; `index.ts` solo hace `parseBlocklist(process.env.ANON_BLOCKLIST)`. Vitest no lee ni modifica `process.env`: los tests llaman a `parseBlocklist(undefined)` y `parseBlocklist(" , ")` e inyectan su propia lista al loader.

**Mensajes de error:** formato `archivo:línea · código · campo`. Ningún mensaje del loader repite valores del contenido (ni el término del blocklist, ni el valor recibido por zod, ni fragmentos de línea de los errores de YAML): los errores de gray-matter/js-yaml, de `yaml` y de zod se capturan y se transforman a ese formato. `campo` es la ruta en el esquema (por ejemplo, `nodos[3].etiqueta.en`); ante una clave desconocida se informa la ruta del padre, no su nombre. Si falta un campo, la línea es la del objeto que debería contenerlo. Un test comprueba que el mensaje no contiene el valor que lo provocó.

**Códigos de error:**

| Código | Causa |
| --- | --- |
| `PRIVATE_ENTRY` | Condición 1: entrada `privado` |
| `INVALID_VISIBILITY` | Condición 2: `visibilidad` ausente o fuera del enum |
| `INVALID_REVIEW_DATE` | Condición 3: `revisado` ausente en `anonimizado`, inválido o futuro |
| `BLOCKLIST_MATCH` | Condición 4: coincidencia con el blocklist |
| `TRANSLATION_KEY` | Condición 5: clave no permitida en un `.en.md` |
| `BLOCKLIST_MISSING` | `ANON_BLOCKLIST` ausente o vacía |
| `UNEXPECTED_FILE` | Archivo o carpeta no admitidos en `content/` |
| `UNREADABLE_FILE` | Archivo o carpeta que no se puede leer, o falta `content/projects/` |
| `ASSET_TYPE_NOT_ALLOWED` | Archivo de `content/assets/` con una extensión no admitida, o enlace simbólico |
| `INVALID_YAML` | Frontmatter o `.yaml` que no se puede interpretar, o que usa anclas o alias |
| `INVALID_FIELD` | Cualquier otra violación del esquema de §6 (incluidas claves desconocidas y coordenadas) |
| `INVALID_BODY` | El cuerpo no cumple la regla de las 6 secciones (cantidad, título, orden o contenido) |
| `RAW_HTML` | HTML crudo en el cuerpo de una entrada, en una traducción o en `about`, incluidos los comentarios `<!-- -->`, cerrados o no |
| `IMAGE_NOT_ALLOWED` | Imagen en Markdown, en los mismos textos (enmienda 5) |
| `ORPHAN_TRANSLATION` | `.en.md` sin su `<slug>.md` |
| `ORPHAN_DIAGRAM` | Diagrama sin su `<slug>.md` |
| `EMPLOYER_RULE` | `empleador` ausente en `trabajo` o presente en otro `tipo` |
| `UNKNOWN_EMPLOYER` | `empleador` que no existe en la trayectoria |
| `DUPLICATE_ID` | `id` de diagrama o `empleador` de la trayectoria repetido |
| `UNKNOWN_REFERENCE` | Referencia de un diagrama a un `id` inexistente |

**Semántica del blocklist:**
- Formato: términos separados por comas; se recortan espacios y se descartan los vacíos.
- Comparación por **subcadena**, con la misma normalización en ambos lados (término y texto):
  - minúsculas y NFD sin marcas diacríticas, para no distinguir mayúsculas ni acentos;
  - se eliminan los caracteres invisibles (guion blando, ZWSP, ZWJ, BOM y demás caracteres de formato Unicode);
  - guiones, guiones bajos, `%20`, espacios y saltos de línea simples cuentan como un espacio, y los repetidos se colapsan. Así, `acme-compras` detecta también `acme compras` y `acme_compras`, pero no `acmecompras`.
- Los términos de 3 caracteres o menos, ya normalizados, solo coinciden como palabra completa: entre inicio o fin de texto o caracteres que no sean letra ni dígito. Los de 4 o más, como subcadena.
- Se aceptan los falsos positivos: se corrigen ajustando la redacción o el término.
- Alcance: el texto crudo completo (frontmatter y cuerpo) de cada `.md` y `.en.md` de `content/projects/`, sin importar `visibilidad` ni `estado`; los valores de su frontmatter ya interpretados, porque un escape de YAML puede ocultar un término en el texto crudo; el texto crudo y los valores interpretados de `content/diagrams/*.yaml` y `content/trayectoria.yaml`; los nombres de archivo de `content/projects/` y `content/diagrams/`; y los nombres de archivos y subdirectorios de `content/assets/`, recorridos de forma recursiva. Si `content/assets/` no existe (git no versiona directorios vacíos), equivale a vacío.
- Mensajes: nombran archivo y línea, **nunca el término**, porque los logs de CI del repo público son públicos. Para una coincidencia en un nombre de `content/assets/`, el mensaje no incluye ni el nombre ni el término: solo la carpeta del proyecto (`content/assets/<slug>/`) y la posición del archivo en el listado ordenado de esa carpeta (por ejemplo, "archivo 3 de 5"). Si la ruta de cualquier archivo contiene un término, incluido el `<slug>` de una carpeta de assets, todos sus mensajes la sustituyen por la carpeta contenedora sin el término y la posición en su listado ordenado (por ejemplo, "content/projects/ archivo 2 de 6").
- Markdown (desde el cierre de H2): además del texto crudo, se escanea el texto ya interpretado de cada bloque (párrafos, encabezados, celdas y código), sobre las mismas cadenas que recibe la página: cada sección y el `about`, recortados. También se escanea el título completo de cada sección, con su nota entre paréntesis: no se publica en el sitio, pero el repo es público. Si las secciones no son válidas, se escanea el cuerpo completo. Incluye las direcciones y los títulos de los enlaces. Así se detectan los términos que la página muestra completos aunque el marcado los parta: negritas (`**Acme** Ficticia`, `Ac**me**`), enlaces, código, escapes, entidades HTML (`&#65;`) y citas de varias líneas.
- Fuera de su alcance: términos repartidos entre bloques distintos (dos párrafos o dos celdas de una tabla) y el texto dentro de imágenes. Quedan a la revisión humana del checklist (`docs/anonimizacion.md`).

**Archivos obligatorios y legibles:** `content/projects/` es obligatorio: si falta, el build falla en lugar de informar 0 entradas. `assets/`, `diagrams/` y `trayectoria.yaml` pueden faltar. Los errores de lectura se informan como `UNREADABLE_FILE`, nunca con el mensaje de Node.js, que incluye la ruta completa.

**Tipos de assets:** `content/assets/` solo admite `.png`, `.jpg`, `.jpeg`, `.webp` y `.avif`, en minúsculas. Los assets se publican tal cual y su contenido no se escanea, así que un documento ahí quedaría fuera de todos los filtros.

Los errores de todas las entradas se acumulan y se informan juntos; la validación corre también en `next dev`. El blocklist vive en `ANON_BLOCKLIST` (Vercel, `.env.local` y secret de GitHub Actions), nunca en el repo. Los PRs desde forks no reciben secretos, así que su build falla: es aceptable en un repo personal. Las entradas `privado` no se commitean: viven en el Estudio.

**Alternativas descartadas:** filtrar solo al renderizar (dejaría material privado legible en un repo público); blocklist dentro del repo (publicaría justo los nombres que se quieren ocultar); revisión solo manual (depende de la memoria).

**Consecuencias:** el blocklist cubre solo términos conocidos y no sustituye la revisión humana (`revisado`); no revisa el contenido de imágenes ni detecta ediciones posteriores a la fecha de `revisado`. Hay que mantenerlo al sumar proyectos y configurar la variable en Vercel, en GitHub Actions y en local.

La regla ESLint evita accesos por descuido (`import`, `export`, `import()` y `require()` con literal de texto), no evasión deliberada (template literals, `process.getBuiltinModule`).

**Enmienda 1:** el alcance del blocklist (texto crudo y valores interpretados) y de los mensajes sin contenido se extiende a `content/diagrams/*.yaml` y `content/trayectoria.yaml`. En todo `content/` (frontmatter de los `.md` y `.en.md`, diagramas y trayectoria), las anclas (`&`) y los alias (`*`) de YAML están prohibidos y dan `INVALID_YAML`: no hacen falta, y un alias circular haría interminable el recorrido de los datos. Un diagrama sin su `<slug>.md` rompe el build, igual que un `.en.md` huérfano. Si la entrada está excluida (`idea` o `por-publicar`), el diagrama se valida y se escanea, pero no se publica.

**Actualización de H2 (16 dic 2026), textos del sitio:** el escaneo cubre todo texto que se publica, no solo `content/`.
- `content/pages/*.md` (Sobre mí): nombre de archivo y texto crudo, como las entradas.
- `content/pages/home.yaml` (stack de Inicio, una sola lista para ambos idiomas): igual que los demás YAML, texto crudo y valores interpretados.
- `messages/*.json` (Inicio y demás textos de la interfaz): nombre de archivo, texto crudo y valores interpretados, porque un escape de JSON puede ocultar un término. Cualquier otro archivo en `messages/` da `UNEXPECTED_FILE`.
- Aplican la misma normalización, la regla de términos cortos y los mensajes sin contenido (`messages/es.json:12 · BLOCKLIST_MATCH`).
- Queda fuera `src/`: solo contiene la URL de LinkedIn (`src/config/site.ts`). El escaneo de H4 cubre todo el árbol.

### ADR-4: Diagramas generados en el build con elkjs y SVG propio (enmienda 1)

Estado: propuesta · Fecha: 2026-12-15

**Contexto:** el diferenciador del sitio son diagramas de los sistemas implementados (capas, sistemas, flujos de datos). Deben crecer a decenas de nodos sin posicionarse a mano, verse bien en móvil, imprimirse, funcionar sin JavaScript y no comprometer Lighthouse ni la regla de rutas estáticas.

**Decisión:** cada diagrama es un YAML en `content/diagrams/<slug>.yaml` validado por el mismo loader. En el build, `src/lib/diagram` calcula el acomodo con `elkjs` (algoritmo `layered`, capas como particiones) dos veces: dirección derecha para la variante horizontal y abajo para la vertical. La enmienda 3 suma un tercer acomodo, vertical y solo con la última etapa, para la impresión. Genera SVG con clases semánticas y lo inserta en el HTML estático; CSS muestra una u otra variante según el ancho. Una isla cliente pequeña solo cambia clases (resaltar recorrido, panel, etapas) y nunca recalcula posiciones. Los colores salen de los tokens del tema (ADR-5). El texto alternativo y una lista accesible de sistemas y recorridos se generan del mismo YAML.

**Alternativas descartadas:** React Flow (dibuja en el cliente, agrega peso y su fuerte, el zoom y paneo libre, no se necesita en v1; se reconsidera si un diagrama lo exige); Mermaid en el cliente (poco control visual y carga en runtime); posiciones a mano (no escala); imágenes exportadas de otra herramienta (no interactivas ni bilingües).

**Consecuencias:** `elkjs` es dependencia de build, no del cliente. Hay que fijar los parámetros de ELK para que dos builds den el mismo SVG (test de snapshot). Si el acomodo automático no convence en un diagrama grande, H3 puede agregar al esquema de §6 pistas de orden por capa, nunca coordenadas; hasta entonces el esquema no las admite.

**Actualización de H3 (16 dic 2026):**
- **Cuatro acomodos por idioma:** horizontal (≥ 768 px), vertical completo, vertical de la última etapa e impresión. Los dos últimos no incluyen lo que retira la última etapa.
- **Móvil (< 768 px):** por defecto se ve el vertical de la última etapa, sin los sistemas retirados, cuyos flujos llenaban el dibujo de líneas paralelas. Al elegir otra etapa se cambia al vertical completo. Costo medido en el caso omnicanal: el HTML pasa de 96.7 a 109.5 KB (de 21.3 a 22.8 KB con gzip). Si la última etapa no retira nada, esta variante no se genera.
- **Etiquetas de los flujos:** en pantalla no caben a 12 px; van en el panel y en la lista. En papel cada una va sobre su propio flujo (`edgeLabels.inline`), y un test lo comprueba.
- **Legibilidad:** letra ≥ 12 px en pantalla y ≥ 9 pt en papel. Cada variante prueba varios acomodos en orden y usa el primero que cabe en su ancho.
- **Recorrido activo:** los flujos ajenos usan el color de borde (contraste ≤ 1.6:1 con el fondo) y 1 px; los elegidos, el de acento (≥ 4.5:1) y 2.5 px. Los textos siguen legibles.
- **Impresión:** la figura va al final del caso, con `break-inside: avoid`: usa el espacio libre de la última hoja si cabe, o pasa a hoja propia. Si mide más de media hoja, crece hasta el ancho de la página. Suma 2.3 KB con gzip al HTML.
- **Panel y controles en móvil (< 768 px):** el panel abre como barra inferior (título, "Ver detalle" y cerrar), y expandido ocupa como máximo un tercio de la pantalla. Etapas y recorridos van en una fila cada uno, con desplazamiento horizontal propio y un degradado en el borde.
- **Límite conocido (aceptado por Adrián, 16 dic 2026):** a 360 px de ancho, con el panel minimizado, los recorridos se ven completos desde unos 735 px de alto en es y 720 px en en. En pantallas más bajas hay que desplazar la página para ver los últimos sistemas: encoger el dibujo dejaría la letra por debajo de 12 px.
- **Límites de tamaño:** si ningún acomodo de una variante cabe en su ancho (o, en papel, en 235 mm de alto), el build falla, porque la letra quedaría por debajo del mínimo. También se rechaza una capa sin nodos o una última etapa que los retira todos (`INVALID_FIELD`).
- **Opciones descartadas de ELK:** `mergeEdges` junta en una línea flujos sin relación, y `postCompaction` falla con etiquetas.

### ADR-5: Tema claro y oscuro con tokens y sin parpadeo (enmienda 1)

Estado: propuesta · Fecha: 2026-12-15

**Decisión:** todos los colores son variables CSS semánticas (fondo, texto, borde, acento y una rampa por `capa` del diagrama) con valor claro y oscuro. Un script en línea en el `<head>`, antes del primer render, aplica `data-theme` desde `localStorage` o `prefers-color-scheme`. El control de tema es un botón accesible. Sin cookies: la preferencia vive en `localStorage`, que no es analytics ni se envía al servidor.

**Alternativas descartadas:** `next-themes` (válida, pero suma una dependencia para ~10 líneas); solo tema oscuro o solo claro (Adrián eligió ambos).

**Actualización de H2 (16 dic 2026):** los tokens viven en `src/app/globals.css` y `tests/theme.test.ts` comprueba su contraste AA y que no haya colores fijos en `src/`. La rampa por `capa` se agrega en H3, con el diagrama. El cambio de idioma es una carga completa, no una navegación de cliente: esta recrea `<html>` y pierde `data-theme`. Sin JavaScript se ve el tema claro y el botón se oculta. El tema oscuro solo existe en pantalla (`@media screen`): la impresión siempre sale en claro.

**Consecuencias:** cada componente y el SVG de los diagramas deben usar tokens, nunca colores fijos; Lighthouse se mide en ambos temas.

## 6. Datos e integraciones

La única fuente de datos son los archivos `.md` y `.yaml` de `content/`; no hay base de datos ni APIs externas. El esquema de las entradas es la plantilla F del doc 02 más `resumen` y `revisado` (ADR-1), `empleador` y el valor `propia` (enmienda 1).

**Esta tabla es el esquema completo y es estricto:** cualquier clave que no aparezca aquí rompe el build. Si la plantilla F del doc 02 cambia, primero cambia esta tabla.

| Campo | Valores | Regla |
| --- | --- | --- |
| `slug` | kebab-case: `^[a-z0-9]+(-[a-z0-9]+)*$` | Obligatorio; igual al nombre del archivo sin `.md`. Si difiere, rompe el build |
| `titulo` | texto no vacío | Obligatorio |
| `tipo` | `personal` \| `trabajo` \| `cliente` | Obligatorio |
| `visibilidad` | `publico` \| `anonimizado` | Obligatorio; `privado` en el repo rompe el build con su propio mensaje |
| `estado` | `idea` \| `por-publicar` \| `en-curso` \| `terminado` \| `pausado` | Obligatorio; `idea` y `por-publicar` se validan pero no se publican. `por-publicar` = contenido completo en espera de visto bueno |
| `inicio` | `YYYY-MM`: `^\d{4}-(0[1-9]\|1[0-2])$` | Obligatorio |
| `fin` | `YYYY-MM` o `null` | Clave obligatoria (puede valer `null`); `estado: terminado` exige un valor; `fin ≥ inicio` |
| `tier` | entero 0–3 | Obligatorio; uso interno, no se muestra (enmienda 2) |
| `metodologia` | `ninguna` \| `eg-ligero` \| `eg-completo` \| `propia` (enmienda 1) | Obligatorio; uso interno, no se muestra (enmienda 2). `propia` = metodología documentada distinta de E/G; se describe en la sección "Cómo se usó Claude Code" |
| `rol` | texto no vacío | Obligatorio |
| `stack` | lista no vacía de textos | Obligatorio |
| `destacado` | booleano | Obligatorio |
| `orden` (enmienda 2) | entero | Opcional. Las entradas que lo tienen van primero, en orden ascendente; los empates y el resto, por fecha |
| `enlaces` | `{ repo, demo, caso }`, cada uno URL `https:` o `mailto:`, `null` o vacío | El objeto y cada subclave son opcionales; `null` o vacío equivale a ausente (`demo: ,` en YAML da `null`). Cualquier otro esquema de URL (`http:`, `javascript:`…) o cualquier otra clave rompe el build |
| `resumen` (nuevo) | hasta 160 caracteres | Opcional. En H1 solo se valida; derivarlo del primer párrafo de Problema cuando falta (sin Markdown, truncado a 160 caracteres en un límite de palabra, del mismo idioma) es de H2, junto con react-markdown |
| `revisado` (nuevo) | `YYYY-MM-DD` | Obligatorio si `visibilidad: anonimizado`; fecha de calendario válida y no posterior a "hoy" (fecha UTC del build) |
| `empleador` (enmienda 1) | slug kebab-case de un empleador definido en `content/trayectoria.yaml` | Obligatorio si `tipo: trabajo`; en otro caso la clave no puede aparecer, ni con `null`. Si no existe en la trayectoria, rompe el build |

**Tipos de YAML:** gray-matter (js-yaml) convierte una fecha sin comillas (`revisado: 2026-11-26`) en un `Date` a medianoche UTC y deja `2026-11` como texto. Reglas:
- `revisado` como `Date` se normaliza con `toISOString().slice(0, 10)`, nunca con getters locales (en México, UTC-6, daría un día antes).
- La validez de calendario se comprueba sobre el texto crudo de la línea `revisado:` del frontmatter, porque js-yaml puede desbordar una fecha imposible sin comillas (`2026-02-30` → 2 de marzo) y el `Date` ya no lo delata.
- "Hoy" es la fecha UTC del build; el loader la recibe por parámetro para que los tests la fijen.
- `inicio` y `fin` se validan como texto.

**Cuerpo:** exactamente 6 encabezados `##` (nivel 2, sin contar los que estén dentro de bloques de código), en el orden de la plantilla: Problema, Enfoque, Solución, Cómo se usó Claude Code, Resultados y Aprendizajes. Ninguna sección puede estar vacía y no puede haber contenido antes del primer `##`. Desde H2 se valida también cada título, en su posición, porque la página lo sustituye por el de la interfaz: debe ser exactamente el de la plantilla y solo admite después una nota entre paréntesis, que no se publica. La misma regla aplica al `.en.md`, con Problem, Approach, Solution, How Claude Code was used, Results y Lessons learned.

**HTML:** está prohibido en los cuerpos y en `about` (`RAW_HTML`), también como comentario: la página lo mostraría como texto. Para mencionar una etiqueta se escribe como código (`` `<b>` ``).

**Archivos:** en la raíz de `content/` solo se admiten `projects/`, `assets/`, `diagrams/`, `pages/` y `trayectoria.yaml`; si `diagrams/` no existe, equivale a vacía. En `content/projects/` solo se admiten `<slug>.md` y `<slug>.en.md`; cualquier otro archivo rompe el build. `projects/` es obligatorio. En `content/assets/` solo se admiten imágenes `.png`, `.jpg`, `.jpeg`, `.webp` y `.avif` (ADR-3).

**Páginas (H2):** en `content/pages/` solo se admiten `about.md` (es), `about.en.md` (en, opcional) y `home.yaml`. `home.yaml` tiene una única clave, `stack`: lista no vacía de textos, que se muestra en ese orden; sin el archivo, Inicio rompe el build. Los `about` son Markdown sin frontmatter y no pueden estar vacíos (`INVALID_BODY`). El título sale de la interfaz y la descripción para buscadores, del primer párrafo. Un `about.en.md` sin `about.md` da `ORPHAN_TRANSLATION`; sin `about.md`, la página Sobre mí rompe el build.

**Diagramas (enmienda 1):** en `content/diagrams/` solo se admiten `<slug>.yaml` con un `<slug>.md` correspondiente; sin él, rompe el build. Esta tabla es el esquema completo y es estricto:

| Clave | Contenido | Regla |
| --- | --- | --- |
| `capas` | lista de `{ id, etiqueta: { es, en } }` | Obligatoria, ≥ 1; el orden es el de arriba abajo (o izquierda a derecha) |
| `nodos` | lista de `{ id, capa, etiqueta: {es, en}, detalle: {es, en}, estado?: retiro }` | Obligatoria, ≥ 1; `capa` debe existir; `detalle` es obligatorio (RF11 lo muestra en el panel) |
| `flujos` | lista de `{ id, de, a, etiqueta?: {es, en}, bidireccional?, estado?: retiro }` | Obligatoria, ≥ 1; `de` y `a` son nodos que existen; `bidireccional` es booleano, `false` por defecto |
| `recorridos` | lista de `{ id, etiqueta: {es, en}, nodos: [id], flujos: [id], pasos: [{es, en}] }` | Opcional; todos los `id` referenciados existen |
| `etapas` | lista de `{ id, etiqueta: {es, en}, detalle: {es, en}, retira?: [id] }` | Opcional; `retira` cita nodos o flujos que existen y controla cuáles se atenúan en la etapa |

Reglas comunes:
- Ninguna clave admite coordenadas. Todo texto bilingüe exige `es` y `en`, no vacíos.
- Todo `id` es kebab-case y único dentro de su lista; nodos y flujos comparten espacio de nombres, porque `retira` cita ambos. Una capa y una etapa sí pueden repetir `id`.
- `retira` no es acumulativa: cada etapa da su lista completa. Un flujo se atenúa si está en `retira` o si lo está cualquiera de sus extremos.
- `estado: retiro` marca un sistema o flujo destinado a retirarse. Es solo una marca visual, independiente de `etapas`.

**Trayectoria (enmienda 1):** `content/trayectoria.yaml` es una lista de `{ empleador (slug), nombre: {es, en} (descripción anonimizada, p. ej. "Empresa de retail omnicanal con manufactura propia"), inicio, fin, rol: {es, en}, resumen: {es, en} }`. Esquema estricto: todos los campos son obligatorios y los textos bilingües exigen `es` y `en`, no vacíos. `inicio` y `fin` siguen las reglas de la tabla de entradas (`YYYY-MM`, `fin ≥ inicio`; `fin: null` = empleo actual). `empleador` es kebab-case y único; varios puestos en la misma empresa se resumen en una sola fila. Si el archivo falta, equivale a una lista vacía. Los nombres reales de empleadores nunca van aquí: el blocklist lo comprueba.

**Qué NO se guarda ni se publica:** nombres de empresa o cliente en entradas `anonimizado`; cifras internas (montos, volúmenes, márgenes); capturas con datos reales; secretos; entradas `privado`; analytics o cualquier dato de visitantes.

**Integraciones**

| Sistema | Uso | Notas |
| --- | --- | --- |
| GitHub | Repo `portfolio` en la cuenta personal, privado; desde H4, además, un repo público con historial nuevo (enmienda 4) | Push a `main` dispara el deploy; CI (GitHub Actions, Node 22) con `npm run check` y `npm run build`. `ANON_BLOCKLIST` como secret de Actions |
| Vercel (Hobby) | Build y hosting estático, preview por PR | La variable `ANON_BLOCKLIST` se configura en el proyecto de Vercel, para preview y producción. Deployment Protection activo para previews antes del primer deploy; no protege los dominios de producción |
| Enlaces salientes | LinkedIn, `mailto` (desde H4), repos de los casos | Sin SDK ni scripts de terceros |

## 7. Plan por hitos

Son 6 hitos (enmienda 1: antes 5): H0 (sesiones del Estudio y 1 corta de Claude Code) y 13 sesiones de Claude Code estimadas para H1–H5 (3 + 3 + 3 + 3 + 1; enmienda 5). Cada hito cierra con checks en verde, `CLAUDE.md` actualizado y entrada de bitácora; cada sesión trabaja un solo hito, con plan mode.

### H0 · Contenido, repo y revisión del diseño

- **Objetivo:** tener el repo creado, el diseño revisado y las 3 entradas listas en es y en.
- **Estado (15 dic 2026):** cerrado. El visto bueno del cliente de `reporteria-financiera` (punto 7 del checklist) pasa a H4 como condición para hacer público el repo. Hecho desde el 26 nov: primer commit y repo **privado** `jadriangz/portfolio` en GitHub (15 dic; el historial local del 26 nov se perdió al reinicializar `.git`, sin impacto: nunca se había subido). Agregado por la enmienda 1: entrada `plataforma-omnicanal-erp.md` + `.en.md` (borradores listos para revisión), `content/diagrams/plataforma-omnicanal-erp.yaml`, `content/trayectoria.yaml` y nueva revisión goldfish del Dossier enmendado.
- **Estado (26 nov 2026):** abierto. Hecho: carpeta generada con `bin/new-project` (Tier 2, `nextjs`) y este Dossier corregido tras la primera revisión goldfish. Segunda revisión goldfish: sin preguntas bloqueantes; sus hallazgos alto y medios están aplicados. Pendiente (Adrián): `docs/anonimizacion.md`, las 2 entradas con sus `.en.md`, `ANON_BLOCKLIST` en `.env.local`, primer commit limpio y repo **privado** en GitHub.
- **Entregables:** carpeta `~/projects/personal/portfolio` generada con `bin/new-project` de project-starter (Anexo D) y repo `portfolio` en GitHub, creado **privado** después del primer commit limpio (se hace público en H4); este Dossier en `docs/dossier.md`; `docs/anonimizacion.md` con un checklist de 7 puntos (sin nombres de empresa o cliente, sin cifras internas, sin capturas con datos reales, sin nombres de personas, sector descrito de forma genérica, sin detalles de seguridad, visto bueno del empleador o cliente); entrada `project-starter.md` migrada y su `.en.md`; entrada `reporteria-financiera.md` (anonimizada, plantilla F) y su `.en.md`; plantilla F del doc 02 con `resumen` y `revisado`; `ANON_BLOCKLIST` definido en local.
- **Criterio de aceptación:** (1) las 3 entradas tienen frontmatter completo y las 6 secciones; (2) cada anonimizada tiene `revisado` con fecha y Adrián confirmó el checklist punto por punto (enmienda 1: el checklist pasa a 7 puntos; `revisado` cubre también el diagrama de la entrada, y Adrián revisa `content/trayectoria.yaml` contra el mismo checklist; el punto 7 de `reporteria-financiera` se comprueba en H4); (3) su sección Resultados solo trae cifras respaldadas o dice que no hay dato; (4) el repo existe en GitHub como privado y no contiene ninguna entrada `privado`; (5) 1–2 goldfish con solo este Dossier propusieron un plan de H1 sin preguntas bloqueantes, y los hallazgos severos están resueltos o justificados.
- **Sesiones:** 1–2 del Estudio y 1 corta de Claude Code para crear el repo.
- **Riesgos:** falta de evidencia numérica en reportería; la anonimización exige decisiones de Adrián.

### H1 · Esqueleto y contrato de contenido

- **Objetivo:** base ejecutable con el loader validado y las 5 condiciones de fallo probadas.
- **Enmienda 1:** el loader también valida `empleador` (contra la trayectoria), `content/diagrams/*.yaml` (esquema estricto, referencias entre `id`, etiquetas es/en) y `content/trayectoria.yaml`, y los escanea con el blocklist. Se suman tests: diagrama con `id` inexistente, etiqueta sin `en`, clave de coordenadas, diagrama huérfano, `empleador` ausente en `trabajo`, empleador inexistente y `empleador` presente en otro `tipo`. Sesiones: 3 (antes 2).
- **Punto de partida:** el repo contiene solo lo que genera `bin/new-project` (`CLAUDE.md`, `.claude/` con lock, agente y skills, `.gitignore`, `.gitattributes` y `docs/`), este Dossier, `docs/anonimizacion.md` `content/projects/` con las 3 entradas y sus `.en.md`, `content/diagrams/plataforma-omnicanal-erp.yaml` y `content/trayectoria.yaml`. Como el directorio no está vacío, `create-next-app` se ejecuta en un directorio temporal, con `--disable-git` y nombre de paquete `portfolio`, y sus archivos se mueven al repo:
  - nunca se copia un `.git` del temporal;
  - los que no existen en el repo se mueven tal cual;
  - los que chocan se fusionan a mano, sin perder nada del repo: `.gitignore` es la unión de líneas de ambos (para no commitear `node_modules`, `.next` ni `next-env.d.ts`), y `README.md`, `CLAUDE.md` o `AGENTS.md`, si el scaffold los genera, conservan el contenido del repo y solo suman lo útil del scaffold.
- **Entregables:** scaffold Next.js 16 + TypeScript + Tailwind con `--src-dir`; `src/lib/content` (gray-matter, zod 4, esquema estricto, cuerpo, filtro de visibilidad, blocklist, mensajes sin contenido); reglas ESLint de ADR-3 contra `fs` y sus variantes fuera de `src/lib/content`; una página raíz mínima (`src/app/page.tsx`, sin i18n) que llama al loader durante el build e imprime en la consola del build cuántas entradas y diagramas validó, para que `next build` valide el contenido (H2 la reemplaza); fixtures válidos e inválidos en `tests/fixtures/content/`, fuera de `content/`; Vitest; scripts `lint`, `typecheck`, `test` y `check`; CI en GitHub Actions (Node 22) con `check` y `build`, y `ANON_BLOCKLIST` como secret (lo crea Adrián en GitHub: Claude no toca secretos).
- **Criterio de aceptación:** `npm run check` en verde; 1 test de caso feliz y 5 tests de fallo (uno por condición de ADR-3, cada uno comprobando que aparece exactamente su código) pasan, más un test de `ANON_BLOCKLIST` ausente, uno de que ningún mensaje repite el valor que lo provocó y los tests de la enmienda 1; `next build` con las 3 entradas reales termina sin error e informa "3 entradas validadas" (enmienda 1: y "1 diagrama validado"); `ANON_BLOCKLIST="<término presente en una entrada real>" npm run build` falla con un mensaje que nombra archivo y línea pero no el término, sin modificar `content/`; ningún archivo fuera de `src/lib/content` lee `content/` ni importa `fs` (la regla ESLint lo impide); el secret `ANON_BLOCKLIST` existe en GitHub Actions y la CI está en verde en `main`; Adrián busca los términos del blocklist en todo el árbol (incluido `docs/`) y en el historial de git (contenido y mensajes de commit), sin coincidencias (hacer público el repo pasa a H4).
- **Sesiones:** 3.
- **Riesgos:** sobre-diseñar el esquema; cambios de plantilla F a mitad de hito.

### H2 · Páginas, i18n y vista imprimible

- **Objetivo:** sitio completo y navegable en es y en.
- **Entregables:** layout y diseño responsive; Inicio, listado de proyectos en dos grupos (RF9), caso de estudio, Sobre mí con trayectoria (RF10) y 404; selector de idioma con aviso de fallback; tema claro y oscuro con tokens (RF12, ADR-5); vista imprimible; enlace a LinkedIn y "CV disponible a solicitud"; exclusión por `estado` (`por-publicar`). El caso deja reservado el lugar del diagrama (H3 lo llena).
- **Criterio de aceptación:** `next build` sin rutas dinámicas; el script de humo recorre todas las rutas generadas (inicio, proyectos, sobre mí y 3 casos, en cada idioma) y verifica 200 y `<html lang>` correcto, `/` con 307 a `/es` y la 404 bilingüe con su texto en el HTML; el build informa cuántas entradas excluyó y una entrada `por-publicar` no deja rastro en lo generado; cada caso imprime en ≤ 3 hojas A4 (objetivo 2) con cuerpo ≥ 10.5 pt y sin recortar contenido; sin parpadeo de tema al recargar en ambos modos; contraste AA verificado en ambos temas; sin enlaces internos rotos; legible a 360, 768 y 1440 px; un fixture agregado y retirado demuestra que sumar un proyecto es sumar archivos.
- **Decidido (16 dic 2026):** para lanzar sin `reporteria-financiera` si su visto bueno se retrasa (H4), Adrián cambia su `estado` a `por-publicar`. Sin listas en configuración ni variables de entorno. El detalle de aceptación está en `docs/plan.md`.
- **Sesiones:** 3 (una de ellas acotada a diseño visual).
- **Riesgos:** perder el renderizado estático con next-intl; que el diseño consuma sesiones sin límite.

### H3 · Motor de diagramas (enmienda 1)

- **Objetivo:** el caso de la plataforma omnicanal muestra su diagrama interactivo, generado desde el YAML.
- **Entregables:** `src/lib/diagram` (YAML validado → elkjs → modelo con posiciones → SVG horizontal y vertical con clases semánticas y tokens de tema); isla cliente con recorridos, panel por sistema y etapas; lista accesible de sistemas y recorridos y texto alternativo generados del YAML; transición de entrada ≤ 200 ms al resaltar un recorrido, sin bucles y solo con `prefers-reduced-motion: no-preference`; estilos de impresión (variante vertical, solo la etapa final, sin interactividad ni animación; enmienda 3).
- **Criterio de aceptación:** tests de snapshot del SVG (dos builds dan el mismo resultado); test con un diagrama de prueba de 30 nodos sin cajas encimadas (comprobación de rectángulos en el modelo); el diagrama se recorre y opera solo con teclado (Tab, Enter, Escape); sin JavaScript se ve el SVG completo, en la última etapa; el texto de cada caso imprime en ≤ 3 hojas A4 y el diagrama suma ≤ 1 (total ≤ 4), con la etapa final legible (enmienda 3); JavaScript de la isla ≤ 15 KB comprimido; `elkjs` no aparece en ningún archivo de JavaScript del cliente; `next build` sigue sin rutas dinámicas.
- **Sesiones:** 3.
- **Dato de H2 (16 dic 2026):** sin diagrama, el caso omnicanal ocupa unas 2.6 hojas impresas en es y 2.4 en en, a 10.5 pt. El espacio libre de la hoja 3 es de unas 0.4 hojas; si el diagrama no cabe legible ahí, va en hoja propia (decidido en la enmienda 3).
- **Riesgos:** acomodo de ELK poco legible (mitigación: agregar al esquema de §6 pistas de orden por capa, nunca coordenadas); que la isla crezca (todo cálculo de layout queda en el build).

### H4 · Calidad, dominio y publicación

- **Objetivo:** URL pública en dominio propio, lista para presentar mi perfil profesional.
- **Entregables:** metadatos, `sitemap.xml` (solo entradas publicables), `hreflang` alternates y canonical por página, `robots.txt` y Open Graph; correo público (`mailto`) con el dominio propio, opcional (enmienda 5); opcional, CV en PDF anonimizado y escaneado; deploy a Vercel desde `main` con previews; `ANON_BLOCKLIST` en Vercel; dominio propio conectado con HTTPS (enmienda 1: lo compra Adrián; ~$10–20 USD/año, a confirmar con el registrador); auditoría de accesibilidad y rendimiento en ambos temas; prueba con 1–2 lectores externos; escaneo del blocklist versionado (`scripts/scan-blocklist.mjs` y `npm run scan:blocklist`), con la misma normalización y la regla de términos cortos de `src/lib/content/blocklist.ts`, que cubre árbol, historial, commits y rutas y nunca imprime términos; en los `.md` de `content/` escanea también el texto interpretado (`src/lib/content/rendered.ts`).
- **Criterio de aceptación:** la URL en dominio propio responde 200 en `/es` y `/en` con HTTPS; Lighthouse móvil en producción con Performance ≥ 90, Accessibility ≥ 95 y SEO ≥ 95, en tema claro y oscuro, incluido el caso con diagrama; un caso imprime en ≤ 3 hojas A4 de texto (objetivo 2), más 1 como máximo si tiene diagrama; un build sin `ANON_BLOCKLIST` falla (probado en un preview de Vercel sin la variable); 1–2 lectores externos identifican rol y propuesta de valor en la primera pantalla; Vercel Deployment Protection está activo para previews desde antes del primer deploy y un preview abierto sin sesión no muestra el sitio; el repo público existe, con un solo commit y sin el historial de desarrollo, y el actual sigue privado (enmienda 4); las condiciones de publicación se cumplieron antes de cada publicación.
- **Condiciones de publicación:** aplican por igual al primer deploy de producción en Vercel (incluido `*.vercel.app`), a cualquier dominio público y a publicar el repo: (1) visto bueno del cliente de `reporteria-financiera`; (2) relectura de `content/` confirmada por Adrián; (3) escaneo del blocklist repetido justo antes y limpio, con el alcance de la enmienda 5, punto 13. Para publicar el repo, además: (4) historial nuevo de un solo commit, y el escaneo de (3) corre sobre él (enmienda 4).
- **Si el visto bueno se retrasa:** el sitio puede lanzarse sin el caso de reportería, excluido con `estado: por-publicar`; (2) y (3) siguen aplicando. El caso se publica cuando llegue el visto bueno, y hasta entonces no se cumple el criterio de 3 casos de §3. El repo público no se crea mientras falte el visto bueno, porque contiene la entrada.
- **Sesiones:** 3 (enmienda 5; antes 2).
- **Riesgos:** Lighthouse bajo por imágenes o fuentes; mala configuración de variables de entorno.

### H5 · Cierre y bitácora

- **Objetivo:** la landing queda registrada como caso de estudio y es reproducible.
- **Entregables:** entrada `portafolio-landing.md` y su `.en.md` (estado `terminado`); `CLAUDE.md` actualizado con lo aprendido; tag `v1.0.0`; fricciones encontradas en project-starter registradas como issues.
- **Criterio de aceptación:** la entrada pasa `npm run build` y aparece publicada en el sitio; su sección Resultados incluye las métricas reales (Lighthouse y sesiones usadas contra estimadas); cada fricción de project-starter tiene un issue, o la entrada dice explícitamente que no hubo.
- **Sesiones:** 1.

## 8. Estrategia de pruebas y verificación

La prueba que más importa es la de no filtrar: cada condición de ADR-3 tiene un test que falla si alguien la rompe. Los nombres de los scripts son propuestos y se crean en H1.

| Qué se verifica | Cómo | Comando |
| --- | --- | --- |
| Estilo y tipos | ESLint y `tsc --noEmit` | `npm run lint`, `npm run typecheck` |
| Loader de contenido | Vitest: 1 caso feliz, 5 fallos (uno por condición de ADR-3), `ANON_BLOCKLIST` ausente, `idea` y `por-publicar` filtradas, `slug`, fechas, `empleador`, trayectoria y esquema de los diagramas (H1); el fixture de alta y baja de proyecto (H2) | `npm test` |
| Verificación completa | Lint, tipos y tests con fixtures. No incluye el build: la CI lo corre como paso aparte | `npm run check` |
| Contenido real | El loader valida y escanea todo `content/` durante el build | `npm run build` |
| Sitio 100% estático | La tabla de rutas de `next build` no marca ninguna como dinámica | `npm run build` |
| Rutas e idioma | Script que levanta el build y pide cada ruta generada: espera 200 y `<html lang>` correcto | `npm run smoke` |
| Calidad en producción | Lighthouse móvil sobre la URL pública: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95 | Manual en v1 |
| Impresión | El texto de un caso cabe en ≤ 3 hojas A4 (objetivo 2), con cuerpo ≥ 10.5 pt; el diagrama suma ≤ 1 (total ≤ 4) | Manual en H2, H3 y H4 |
| Diagramas (enmienda 1) | Vitest: esquema del YAML (H1); snapshot del SVG por variante y sin cajas encimadas con 30 nodos (H3); manual: operación con teclado y sin JavaScript | `npm test` y manual en H3 |

**Revisión goldfish**

- **Antes de codificar (H0):** 1–2 goldfish reciben solo este Dossier. Prueba clave: ¿pueden planear H1 sin preguntas bloqueantes? Si no, el Dossier está incompleto.
- **Precommit por hito:** un goldfish con solo el diff y los criterios de aceptación del hito, con `/revisar-diff N` (skill del agente `goldfish-revisor` que instala project-starter). Foco por hito: H1, ¿existe algún camino para leer `content/` sin pasar por el filtro? (incluidos los YAML de diagramas y trayectoria); H2, rutas dinámicas, accesibilidad y tema; H3, peso de la isla, teclado y que nada del layout se calcule en el cliente; H4, configuración de producción, dominio y variables de entorno.
- **Revisión humana obligatoria:** cada entrada `anonimizado` la revisa Adrián contra el checklist antes de poner `revisado`, que cubre también su diagrama; `content/trayectoria.yaml` se revisa contra el mismo checklist. Ningún goldfish sustituye ese paso.

## 9. Riesgos, supuestos y preguntas abiertas

El riesgo dominante es publicar por error información de empresa o cliente; el segundo es que la landing se vea delgada con solo 3 casos.

| Riesgo | Prob. / impacto | Mitigación |
| --- | --- | --- |
| Filtrar información de empresa o cliente en una entrada anonimizada | Media / Alto | ADR-3: build que falla, `revisado`, checklist y blocklist en variable de entorno |
| Perder el renderizado estático por la integración i18n | Media / Media | Criterio "sin rutas dinámicas" en H2; goldfish precommit de H2 |
| Resultados de reportería sin evidencia | Media / Media | Regla de la plantilla F: solo cifras respaldadas; si no hay dato, se dice |
| Landing delgada: 3 casos y uno es meta-tooling | Baja / Media (enmienda 1: antes Alta) | v1 suma la plataforma omnicanal con diagrama interactivo y la trayectoria; los siguientes backfills arrancan justo después del MVP |
| El diagrama retrasa el lanzamiento (enmienda 1) | Media / Media | Hito propio (H3) con criterios cerrados; chat de IA y ⌘K fuera de v1 |
| Una entrada laboral describe de más un sistema vivo del empleador (enmienda 1) | Media / Alto | Punto 6 del checklist (sin detalles de seguridad), blocklist con nombres internos y visto bueno del empleador |
| Identificación del empleador (enmienda 1) | Alta / Bajo | Riesgo aceptado: el empleador puede identificarse cruzando con perfiles públicos; el caso no incluye datos internos. |
| Cuota de Claude Code ajustada | Baja / Media | 13 sesiones estimadas para H1–H5; si la cuota aprieta, bajar a E/G ligero y conservar solo el goldfish de diseño de H0 |
| Uso de Vercel Hobby fuera de lo personal | Baja / Media | La landing es personal. Vercel [documenta Hobby como plan gratuito](https://vercel.com/docs/plans/hobby) y regula el uso comercial en sus [guidelines de uso justo](https://vercel.com/docs/limits/fair-use-guidelines); si el sitio llegara a captar clientes, confirmar los términos vigentes |
| Cambios de API en Next.js 16.x o next-intl | Baja / Baja | Lockfile, confirmar versión al hacer el scaffold y actualizar al cerrar cada hito |

**Supuestos explícitos** (los no respondidos por Adrián; se corrigen sin costo antes de H1)

1. El repo de desarrollo es privado (`portfolio-dev` desde H4); `portfolio` pasa a ser la copia pública, con historial nuevo (enmiendas 4 y 5). En ambos solo se commitean entradas publicables.
2. ~~La URL de v1 es `*.vercel.app`; el dominio propio se evalúa después.~~ Enmienda 1: v1 usa dominio propio (decidido por Adrián el 15 dic 2026).
3. Las rutas usan segmentos en inglés en ambos idiomas (`/projects/[slug]`, `/about`), no localizados; es una desviación menor del doc 03, que menciona `/proyectos/[slug]`.
4. Las entradas con `estado` `idea` o `por-publicar` no se publican; `en-curso`, `pausado` y `terminado` sí.
5. Estilos con Tailwind CSS, sin librería de componentes.
6. Si falta la traducción de un caso, se muestra en español con aviso visible, en lugar de ocultarlo.
7. Los umbrales de Lighthouse (90 / 95 / 95) son propuestos.
8. Sin analytics ni cookies en v1.
9. El copy de Inicio y Sobre mí se redacta a partir del CV de Adrián (es y en), sin agregar datos que él no haya dado.

**Preguntas abiertas**

- Resuelta el 26 nov 2026: no hay evidencia numérica de la webapp de reportería y la webapp no almacena datos del cliente. La entrada declara que no hay métricas y describe solo evidencia cualitativa que Adrián pueda respaldar.
- Resuelta el 26 nov 2026: el CV se enlaza de forma externa (por ejemplo Drive), con una versión pública por idioma sin teléfono ni domicilio, y las URLs viven en un solo archivo de configuración del sitio. Adrián ya tiene un CV en cada idioma y prepara las dos versiones públicas antes de H2. **Sustituida el 16 dic 2026:** v1 no publica el CV; enlaza a LinkedIn con "CV disponible a solicitud".
- Resuelta el 16 dic 2026: el contacto de v1 es LinkedIn (`src/config/site.ts`). El correo se define en H4, con el dominio.
- Resuelta el 26 nov 2026: project-starter v0.1.0 no trae comandos `eg-*`. Con `bin/new-project --tier 2` instala el agente `goldfish-revisor` y los skills `/hito`, `/cierre-hito`, `/revisar-diff`, `/revisar-diseno` y `/bitacora`; el precommit de cada hito usa `/revisar-diff N`.
- Resuelta el 16 dic 2026: Sobre mí no lleva foto en v1.
- Enmienda 1: ¿qué dominio se compra y con qué registrador? Se decide en el último paso de H4 (enmienda 5).
- Resuelta el 15 dic 2026: `content/trayectoria.yaml` trae 4 empleadores anonimizados, de 2017 a la fecha, con periodo, rol y resumen en es/en.
- Resuelta el 15 dic 2026: la plataforma omnicanal usó una metodología propia (`metodologia: propia`), un framework de migración asistida por IA descrito en la sección "Cómo se usó Claude Code" de su entrada.

## 10. Anexos

Los cuatro anexos están listos para copiar: el `CLAUDE.md` del repo, el prompt de arranque, la entrada de bitácora de la propia landing y los comandos para crear la carpeta.

### A. CLAUDE.md

```markdown
# portfolio
Proyecto personal · Tier 2 · metodología `eg-completo` (en el lock de project-starter figura como `eg`) · visibilidad publico. Generado el 2026-11-26 con project-starter.
Landing estática bilingüe (es/en) del portafolio de Adrián: convierte las entradas de bitácora de `content/projects/` en casos de estudio públicos para presentar mi perfil profesional.

## Comandos
- Instalar: `npm install` · Dev: `npm run dev` · Test: `npm test` · Lint: `npm run lint` · Tipos: `npm run typecheck`
- Verificación completa: `npm run check` (lint + tipos + tests con fixtures) · Build: `npm run build` (valida el contenido real) · Humo de rutas: `npm run smoke`
- Estos scripts se crean en el Hito 1 (`smoke`, en el Hito 2); hasta entonces no existen.
- Next.js 16 (Node 22.12+ o 24, por Vitest 5): `npm run dev` · `npm run build` · `npm run start` · lint con el script del linter de `package.json` (`next lint` ya no existe) · tipos de rutas: `npx next typegen`.

## Stack
Next.js 16.x (App Router) + TypeScript, Tailwind CSS, next-intl, gray-matter + yaml + zod 4 + react-markdown (remark-gfm), elkjs (solo en build), Vitest. Node 22.12+ o 24 (CI en Node 22). Despliegue en Vercel (Hobby). Versiones exactas en el lockfile; confirmar la última 16.x estable al hacer el scaffold.

## Estructura
- `content/projects/<slug>.md` (es, canónico) y `<slug>.en.md` (en, opcional) · `content/assets/<slug>/`
- `content/diagrams/<slug>.yaml` (diagrama del caso, etiquetas es/en, sin coordenadas) · `content/trayectoria.yaml` (empleadores anonimizados)
- `src/lib/content/`: ÚNICO lector de `content/` (esquema, filtro de visibilidad, blocklist; incluye los YAML)
- `src/lib/diagram/`: YAML validado → elkjs → SVG horizontal y vertical, solo en build
- `src/app/[locale]/`: páginas · `src/i18n/`: next-intl, sin proxy
- `docs/dossier.md` (qué, hitos y criterios) · `docs/plan.md` (checklist de avance) · `docs/bitacora.md` (decisiones y avances) · `docs/anonimizacion.md` (checklist) · `docs/research.md` (investigación de opciones) · `docs/adr/` (plantilla). `docs/spec.md`, `docs/brief.md` y `docs/prd.md` solo apuntan al Dossier.

## Convenciones
- Código, commits y nombres de archivo en inglés; contenido y docs en español; UI en es/en con next-intl.
- Ninguna página ni componente lee `content/` directamente: todo pasa por `src/lib/content`.
- Todas las rutas deben ser estáticas. Si `next build` marca una como dinámica, es un bug.
- Cambios pequeños, con mensaje claro; un tema por commit.
- Nunca leer ni escribir secretos (`.env`, `.env.*`, `secrets/`). `ANON_BLOCKLIST` vive solo en variables de entorno (`.env.local`, Vercel, secret de GitHub Actions); si hace falta una variable nueva, dime la línea exacta para que la añada yo.
- Los errores del loader dan `archivo:línea · código · campo` y nunca repiten contenido (ni el término del blocklist, ni valores de zod o YAML); en `content/assets/` solo la carpeta del proyecto y la posición del archivo. Los logs de CI son públicos.
- Visibilidad publico, con dos repos (Enmiendas 4 y 5 del Dossier): `portfolio-dev`, donde se desarrolla, es PRIVADO de forma permanente; `portfolio` es público y solo recibe un commit por release. Todo se escribe como si fuera público. No commitear entradas `privado`, nombres de empresa o cliente, cifras internas ni capturas con datos reales.
- Next.js 16: `params` es asíncrono (`await params`). Sin `src/proxy.ts`: `/` redirige a `/es` en `next.config.ts`.
- Colores solo por tokens CSS con variante clara y oscura (también en el SVG de los diagramas); nada de colores fijos.
- Los diagramas nunca llevan coordenadas: las calcula elkjs en el build. La isla cliente solo cambia clases; nunca calcula layout.
- Animaciones solo en CSS, sobre `transform` y `opacity`, y dentro de `prefers-reduced-motion: no-preference`.

## Cómo trabajar aquí
- Plan mode antes de cambios no triviales. Cada sesión trabaja un solo hito de `docs/plan.md` (un hito puede ocupar varias sesiones).
- Fuente de verdad: `docs/dossier.md` (qué, por qué y criterios) y `docs/plan.md` (cuándo). Si el código y el Dossier difieren, preguntar.
- Al empezar el Hito 1, llenar `docs/plan.md` con la checklist de la sección 7 del Dossier.
- Metodología: Tier 2 · E/G completo acotado. El Dossier se revisa con goldfish antes de codificar y cada hito cierra con `/revisar-diff N` (goldfish con solo el diff y el criterio).
- Skills: `/hito N` (plan del hito), `/revisar-diff N` (goldfish del diff), `/cierre-hito N`, `/bitacora` y `/revisar-diseno`.
- No commitear sin que se pida. No modificar entradas de `content/` sin que se pida: las revisa Adrián.

## Definición de hecho
`npm run check` en verde, criterio de aceptación del hito cumplido, `docs/plan.md` y `CLAUDE.md` actualizados si se aprendió algo, y entrada en `docs/bitacora.md`.
```

### B. Prompt de arranque para Claude Code

```text
Lee CLAUDE.md y docs/dossier.md. Entra en plan mode.
1) Lanza 1 subagente goldfish con contexto limpio (2 si te lo pido) y entrégale SOLO docs/dossier.md. Pídele que proponga el plan de implementación del Hito 1 y que liste toda ambigüedad, contradicción o dato faltante que lo bloquee. No le pases esta conversación.
2) Resume sus hallazgos por severidad y propón qué cambios necesita el Dossier. No edites archivos sin mi confirmación.
3) Después propón tu propio plan SOLO del Hito 1 (archivos a crear, orden y cómo verificarás el criterio de aceptación) y compáralo con el del goldfish.
No escribas código hasta que apruebe el plan.
```

### C. Entrada de bitácora (borrador, `content/projects/portafolio-landing.md`)

```markdown
---
slug: portafolio-landing
titulo: Landing del portafolio
tipo: personal
visibilidad: publico
estado: en-curso
inicio: 2026-11
fin: null
tier: 2
metodologia: eg-completo
rol: Diseño, planeación y construcción con Claude Code
stack: [Next.js, TypeScript, Tailwind CSS, next-intl, Vercel]
destacado: true
enlaces: { repo: https://github.com/jadriangz/portfolio, demo: , caso: }
resumen: Landing bilingüe que convierte mi bitácora de proyectos en casos de estudio, con un filtro de build que impide publicar datos de empresa o cliente.
---

## Problema
Mi CV y mi perfil afirman experiencia, pero no la demuestran, y gran parte de mi trabajo es de empresas y clientes que no puedo mostrar tal cual. Necesitaba una URL estable para presentar mi perfil profesional que muestre cómo decido, no solo qué tecnología uso.

## Enfoque (decisiones clave y por qué)
- Clasificada Tier 2 (11/18) con la rúbrica del Estudio: pesan la vida útil larga y el riesgo de publicar datos de negocio.
- Repo público para que se pueda leer el código; el riesgo se controla con un filtro único que rompe el build si una entrada no es publicable, no ocultando el repo.
- Sitio estático sin CMS ni base de datos: agregar un proyecto es agregar un archivo.
- Bilingüe desde la v1 porque retrofitear i18n cuesta más que hacerlo al inicio.

## Solución (qué se construyó; captura/diagrama)
Pendiente: se completa al cerrar el Hito 5.

## Cómo se usó Claude Code (flujo, metodología, qué se delegó y qué no)
Planeada en el Estudio de Proyectos (clasificación, Dossier e hitos) y ejecutada en Claude Code con E/G completo acotado: el Dossier se revisó con un goldfish antes de escribir código. La revisión de lo que se publica como anonimizado quedó siempre en manos humanas.

## Resultados (métricas con evidencia; si no hay datos, decirlo)
En curso: aún sin resultados medidos. Al cierre se registrarán las métricas de Lighthouse y las sesiones usadas contra las estimadas.

## Aprendizajes
Pendiente.
```

### D. Comandos de terminal

Crean la carpeta con el generador de project-starter, no clonando el starter. El generador deja un primer commit local con lo generado (no se puede omitir). El repo de GitHub se crea **privado y solo después del primer commit limpio**: con el contenido de H0 completo y revisado, y nada sensible en el árbol. **En H4 se publica una copia en un repo nuevo, con un solo commit** (enmienda 4), con el visto bueno del cliente de `reporteria-financiera` y la relectura de `content/` confirmados por Adrián, y con el escaneo del blocklist repetido justo antes sobre ese historial nuevo y limpio.

```bash
# 1) Generar la carpeta (requiere project-starter clonado y la identidad de git por includeIf en ~/projects/personal)
cd ~/projects/personal/project-starter
bin/new-project portfolio --tipo personal --tier 2 --stack nextjs
cd ~/projects/personal/portfolio
mkdir -p content/projects content/assets content/diagrams
git config user.email   # debe mostrar tu correo personal
# Guarda el Dossier (exportado a Markdown) como docs/dossier.md,
# fusiona el bloque A con el CLAUDE.md generado (conserva su cabecera y la línea de comandos del perfil nextjs)
# y crea .env.local con ANON_BLOCKLIST (el .gitignore generado ya excluye .env.*)
```

```bash
# 2) Primer commit limpio y repo PRIVADO (solo tras revisar docs/, CLAUDE.md y content/)
git status --short --ignored   # .env.local debe salir como ignorado
git add -A && git status
git commit -m "docs: add dossier, portfolio CLAUDE.md and H0 content"
gh auth status   # debe mostrar la cuenta personal
gh repo create jadriangz/portfolio --private --source=. --remote=origin
git remote set-url origin git@github-personal:jadriangz/portfolio.git
git push -u origin main
```

```bash
# 3) En H4: nace el repo público (enmiendas 4 y 5). Lo corre Adrián, en este orden, con todo commiteado.
# El orden importa: si existe el `portfolio` público y este remoto aún se llama `portfolio`,
# un push llevaría ahí el historial privado.

# a) GitHub > portfolio > Settings > Rename: portfolio-dev. Sigue privado.
git remote set-url origin git@github-personal:jadriangz/portfolio-dev.git
git remote -v                    # las dos líneas deben decir portfolio-dev
git fetch && git push            # el hook solo admite commits privados hacia portfolio-dev: antes de este paso se niega
git status -sb                   # sin commits pendientes

# b) GitHub > New repository: portfolio, público y VACÍO (sin README, licencia ni .gitignore).
#    Antes del push: Settings > Secrets and variables > Actions > ANON_BLOCKLIST.

# c) La carpeta del repo público, junto a esta
git init -b main ../portfolio-public
git -C ../portfolio-public remote add origin git@github-personal:jadriangz/portfolio.git
git -C ../portfolio-public config user.email   # debe terminar en @users.noreply.github.com

# d) El release: toma la lista de .env.local, escanea, copia y hace el commit; no hace push
npm run release -- v0.9.0 ../portfolio-public
git -C ../portfolio-public rev-list --all --count   # debe ser 1
git -C ../portfolio-public push -u origin main
```
