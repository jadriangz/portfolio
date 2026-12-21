# Bitácora · portfolio

Decisiones y avances, del más reciente al más antiguo. Cada entrada: fecha, qué se hizo, qué se decidió y por qué, y qué sigue.

## 2026-12-21 · H4, sesión C (primera parte): listo para el repo público
- **Hecho:** `LICENSE` raíz con MIT puro, para que GitHub lo etiquete, y avisos de derechos reservados en `content/LICENSE` y `docs/LICENSE` (el loader admite y escanea el primero); README para quien llega al repo público, versión `0.9.0` y textos que sirven en ambos repos. Los pasos exactos están en el Anexo D del Dossier, paso 3.
- **Verificado con remotos locales y términos inventados:** el release se niega a correr si el privado aún se llama `portfolio`; después deja 1 commit. Un clon del repo público, siguiendo el README, instala, pasa `check` (473 tests), compila, pasa el humo y sale limpio con `--history`.
- **Goldfish (`8d3fbb0..668e9de`, todo el hito):** 0 altos, 5 medios y 7 bajos. Los medios, corregidos con tests:
  1. El hook decidía qué era nuevo según lo que recordaba del remoto. Si el `portfolio` público tomaba el nombre viejo, el historial privado pasaba. Ahora mira la dirección y solo admite commits privados hacia `portfolio-dev`.
  2. Los tests "sin dominio" pasaban `undefined`, que en un parámetro con valor por defecto significa "usa `SITE_URL`": habrían fallado al definir el dominio. Ahora es `null`, y la suite se corre también con un dominio ficticio.
  3. El escaneo, llamado por un enlace simbólico, salía con 0 sin revisar nada.
  4. El hook no revisaba el nombre de la rama ni del tag.
  5. Faltaban tests de condiciones que detienen el release.
  - **Bajos, decididos por Adrián:** corregidos 4, con tests; 3 pasan a H5 (`docs/plan.md`).
    - El release crea el commit fuera de `main` y solo lo mueve si su escaneo sale limpio.
    - El hook y el release usan siempre `.env.local` si existe: una lista de ejemplo olvidada en la terminal ya no puede dar un escaneo limpio.
    - Vercel corre `--tree` antes de compilar. Es viable porque clona el repo (`--depth=10`) y ese clon está disponible en el build. Falta verlo en el primer deploy.
    - El término de ejemplo del README cambia cada vez.
  - La revisión no cubre estas correcciones ni los avisos de licencia, comprobados con tests.
- **Ajustes de la relectura de Adrián:** textos más generales en el checklist de anonimización, el nodo de serverless heredado del diagrama y el problema de reportería (es y en); propósito del sitio en el Dossier; `docs/brief.md` y `docs/prd.md` apuntan al Dossier, como `docs/spec.md`; `docs/research.md`, marcado como histórico; la trayectoria ya no menciona el ascenso. Adrián releyó completas las entradas de reportería y plataforma: `revisado: 2026-12-21`.
- **Relectura de `content/` y `docs/`:** completa el 2026-12-21 (Adrián, con una segunda revisión del Estudio sobre el texto completo).
- **Siguiente:** Adrián renombra el privado y publica `v0.9.0`.

## 2026-12-21 · H4, sesión B: release, SEO y enlaces
- **Corrección de la sesión A:** el hook revisaba todo el historial, así que las coincidencias viejas del repo privado detenían cualquier push. Ahora mira los archivos actuales y lo que agregan los commits del push, en todo push y no solo si cambian `content/` o `docs/`. El escaneo tiene modos `--tree`, `--range` y `--history` (Enmienda 5, punto 13).
- **Hecho:**
  - `npm run release`: un commit por versión en el repo público, con el mismo árbol que el último commit de este y sin su historial. No hace push. Exige que el remoto de este repo ya sea `portfolio-dev`.
  - Canonical, `hreflang`, sitemap, robots y Open Graph con imagen por idioma, generada en el build. Sin `SITE_URL` no sale ninguna dirección, y un build de producción en Vercel falla.
  - `npm run check:links`, y `--tree` en la CI.
- **Verificado en copias temporales, con términos y dominio inventados:**
  - Hook con `git push` reales y release entre repos de prueba; cada condición que lo detiene tiene su test.
  - 12 páginas con canonical y `hreflang` recíproco, y 12 en el sitemap. Con un caso excluido y otro sin traducir, 9. 0 rutas dinámicas.
  - Las 5 comprobaciones de SEO del humo fallan al romper lo que vigilan.
  - La URL sale en el diagrama impreso; los casos conservan sus hojas.
  - Enlaces externos: los 2 de GitHub responden 200; LinkedIn se abre a mano.
- **Aprendido:** `runnerImport` de Vite cambia `NODE_ENV` a `development`: el servidor del humo se lanza con `production` explícito.
- **Siguiente:** sesión C (publicación), con la relectura de Adrián.

## 2026-12-21 · H4, sesión A: calidad y escaneo del blocklist
- **Hecho:**
  - Los bajos de H2 y H3, salvo la URL del diagrama impreso, que espera a `SITE_URL` (sesión B).
  - `npm run scan:blocklist`: archivos, historial, commits, rutas, ramas y tags, con las reglas del build (sin copiarlas) y sin imprimir términos.
  - Hook `pre-push` versionado y opcional: escanea si algún commit del push toca `content/` o `docs/`.
- **Decidido (Adrián):** Enmienda 5 del Dossier. En el escaneo, `ANON_BLOCKLIST` se lee solo del entorno; ni el script ni el hook abren `.env*`.
- **Verificado en una copia temporal, con términos inventados:** 425 tests, build de 15 páginas estáticas y humo. Las 5 comprobaciones nuevas del humo fallan al romper lo que vigilan.
  - Lighthouse móvil local, en Inicio y el caso omnicanal, en ambos temas: rendimiento 95 a 97; accesibilidad y SEO, 100.
  - Impresión: 2 hojas en dos casos y 4 en el omnicanal (3 y 1 de diagrama), en es y en, desde 10.5 pt.
- **Aprendido:** `next start` sirve las páginas desde `.next/server/route-cache/`, no desde `.next/server/app/`: editar estas últimas no cambia lo servido.
- **Pendiente de Adrián:** correr el escaneo con la lista real.
- **Siguiente:** sesión B (release, SEO y enlaces).

## 2026-12-16 · Cierre de H3: motor de diagramas
- **Hecho:** el caso omnicanal muestra su diagrama interactivo, generado desde el YAML en el build, en es y en, en ambos temas y en papel. Detalle por sesión en las entradas siguientes.
- **Decisiones:** Enmienda 3 (impresión, estado inicial en la última etapa y animación), ADR-4 actualizado (4 acomodos, límites de tamaño y límite conocido de alto en móvil) y Enmienda 4 (repo público con historial nuevo, para H4).
- **Criterios, comprobados sobre `b738f08`:**
  1. Dos builds dan los mismos SVG; 4 snapshots.
  2. Dos diagramas inventados de 30 nodos, sin cajas encimadas.
  3. Teclado: Tab, Enter, Espacio y Escape a 360 y 1440 px, con el foco siempre visible.
  4. Sin JavaScript, a 360, 768 y 1440 px se ve la última etapa.
  5. Impresión: omnicanal, 4 hojas (3 de texto y 1 de diagrama, con letra de 10.4 pt o más); los otros dos casos, 2. La URL se probó con un dominio ficticio. Adrián aprobó los PDF.
  6. Isla de 2.1 KB con gzip.
  7. 15 páginas estáticas, ninguna dinámica, con el blocklist real.
  8. `elkjs` no llega al cliente.
- **Revisión goldfish (`acb35ec..df9b5ae`):** 1 hallazgo alto y 3 medios, corregidos y verificados; 4 bajos, a H4. No cubrió lo posterior (`b738f08`: esas correcciones y los ajustes de móvil), comprobado con tests y en el navegador.
- **Siguiente:** H4 (calidad, dominio y publicación).

## 2026-12-16 · Decisión para H4: historial nuevo en el repo público
- **Decidido (Adrián):** el repo público nace con un solo commit, copia del árbol limpio, y el escaneo previo corre sobre ese historial. El repo actual sigue privado y conserva el historial de desarrollo. Registrado como Enmienda 4 del Dossier y en las condiciones de publicación de H4.
- **Por decidir en H4:** nombre del repo público, a cuál se conecta Vercel y cómo se publican los cambios posteriores.

## 2026-12-16 · H3: ajustes de Adrián antes del cierre
- **Contenido (aprobado por Adrián):** nueva redacción de los diarios contables en el caso omnicanal y del cierre de turno en su diagrama, en es y en.
- **Panel en móvil:** abre como barra inferior con "Ver detalle" y cerrar; expandido conserva su máximo de un tercio de la pantalla. Los avisos de "fuera de esta etapa" se ven también en la barra.
- **Controles en móvil:** etapas y recorridos en una fila cada uno, con desplazamiento propio y degradado al borde. El elegido y el enfocado con teclado quedan siempre a la vista.
- **Medido a 360 px, con el panel minimizado:** los seis recorridos se ven completos desde 735 px de alto en es y 720 px en en. En pantallas más bajas hay que desplazar la página; reducir el dibujo dejaría la letra por debajo de 12 px. Adrián lo aceptó como límite conocido (ADR-4).
- **Verificado:** 398 tests, build y humo sobre una copia temporal; 411 comprobaciones nuevas en Chromium, más las 188 de foco y las 159 anteriores, sin fallos y con axe en 0. Isla de 2.1 KB con gzip. Los PDF conservan sus hojas.
- **Siguiente:** revisión del PDF por Adrián y `/cierre-hito 3`.

## 2026-12-16 · H3: revisión goldfish del hito completo
- **Alcance:** `git diff acb35ec..HEAD` (HEAD = `df9b5ae`), las tres sesiones, contra los 8 criterios. Sustituye a `/revisar-diff 3`, que solo ve lo que no tiene commit. Veredicto: cumple con reservas.
- **Corregido, alto:** el foco de teclado no se distinguía en los sistemas de un recorrido activo, en los retirados ni junto a uno elegido. Ahora tiene una marca propia en todos los estados.
- **Corregido, medio:**
  - Al quitar un recorrido o cerrar el panel, el foco saltaba a otro control o se perdía. Ahora solo se mueve si desaparece el botón de cerrar, y va al sistema que está a la vista.
  - Nada vigilaba la legibilidad: un diagrama que no cabe ahora detiene el build.
  - Una capa sin nodos, o una última etapa que los retira todos, daba coordenadas infinitas. Ahora la validación la rechaza.
- **Bajos (4):** en la checklist de H4.
- **Verificado:** 398 tests; build y humo sobre una copia temporal; 188 comprobaciones de foco en Chromium (el build anterior falla 96) y las 159 de la sesión 3, sin fallos. Los PDF conservan sus hojas.
- **Siguiente:** revisión del PDF por Adrián y `/cierre-hito 3`.

## 2026-12-16 · H3, sesión 3: impresión
- **Hecho:** el caso con diagrama imprime al final la última etapa, en vertical y con las etiquetas de los flujos. `npm run smoke` comprueba los SVG en el HTML, el peso de la isla y que `elkjs` no llegue al cliente. El selector de idioma se anuncia "ES, Español" y "EN, English" (WCAG 2.5.3).
- **Medido (PDF de Chromium, es y en):** omnicanal, 4 hojas (3 de texto y 1 de diagrama); reportería y project-starter, 2. Cuerpo de 10.5 pt; diagrama, 10.5 pt en en y 10.9 pt en es. Sale igual desde el tema oscuro y con otra etapa elegida.
- **URL de la versión interactiva:** probada con un dominio ficticio. `SITE_URL` (`src/config/site.ts`) queda sin valor hasta H4 y, mientras tanto, la línea no se imprime.
- **Verificado sobre una copia temporal:** 393 tests, build, humo, dos builds con los mismos SVG y 159 comprobaciones en Chromium, con axe en 0 en todas las páginas.
- **Siguiente:** revisión del PDF por Adrián, `/revisar-diff 3` y `/cierre-hito 3`.

## 2026-12-16 · H3, sesión 2: SVG, página e isla
- **Hecho:** el caso omnicanal muestra su diagrama interactivo al final de Solución, en es y en: etapas, recorridos, panel por sistema, leyenda y lista en texto. Sin JavaScript se ve la última etapa completa.
- **Decidido (Adrián):** etiquetas de los flujos solo en papel, panel y lista; variante vertical de la última etapa como vista por defecto en móvil; atenuado fuerte de lo ajeno al recorrido. Detalle y peso medido en ADR-4.
- **Etiquetas impresas:** cada una va ahora sobre su propio flujo y no toca ningún otro (test sobre el modelo). No hizo falta numerarlas.
- **Verificado:** 392 tests. En Chromium, sobre una copia temporal: 109 comprobaciones a 360, 768, 1024 y 1440 px, en ambos temas e idiomas (letra ≥ 12 px, sin scroll horizontal, teclado, axe, atenuado y movimiento reducido). Isla de 1.8 KB con gzip; `elkjs` no llega al cliente.
- **Corregido al ver las capturas:** el panel fijo tapaba el diagrama. Ahora solo queda fijo en móvil, con algo elegido y hasta un tercio de la pantalla.
- **Fuera de alcance:** axe marca el selector "ES / EN" de H2 (nombre accesible distinto del texto visible). Corregido en la sesión 3.
- **Siguiente:** sesión 3 (impresión y cierre), con el visto bueno de Adrián.

## 2026-12-16 · H3, sesión 1: motor de diagramas
- **Hecho:** `src/lib/diagram/` (etapas, medida de texto y acomodo con `elkjs` 0.12.2), con 3 variantes por idioma: horizontal, vertical e impresión. Todavía no se usa en ninguna página. 31 tests nuevos (353 en total), con dos diagramas inventados de 30 nodos.
- **Prueba de legibilidad, con el diagrama real y letra de 12 px (9 pt en papel):** cabe en las 3 variantes, en es y en, sin pistas de orden por capa.
  - Horizontal: hasta 703 px de ancho, de 728 disponibles a 768 px. Vertical: hasta 298, de 320 disponibles a 360 px. Impresión: hasta 669 × 633 px, de 680 de ancho; necesita hoja propia.
  - Ninguna caja encimada, ningún flujo sobre una caja y ningún tramo compartido entre flujos. 7 cruces en pantalla y 1 como máximo en papel.
- **Aprendido:**
  - Unir flujos (`mergeEdges`) angosta mucho el dibujo, pero junta sistemas sin relación en una misma línea: descartado.
  - ELK ignora las capas entre partes sin conexión; se corrige con `separateConnectedComponents: false`. Lo destapó el test de 30 nodos.
  - Algunos navegadores redondean cada letra a píxeles enteros: la medida del texto lleva un margen de 6 %.
- **Verificado en una copia temporal:** `elkjs` compila con Turbopack, las rutas siguen estáticas y no aparece en el JavaScript del cliente.
- **Por decidir:** las etiquetas de los flujos no caben en pantalla a 12 px; hoy solo están en la variante de impresión.
- **Siguiente:** sesión 2, con el visto bueno de Adrián.

## 2026-12-16 · Cierre de H2
- **Hecho:** sitio navegable en es y en (12 páginas estáticas y una 404 bilingüe), tema claro y oscuro, vista imprimible y exclusión de casos con `estado: por-publicar`. El detalle está en las entradas de las 3 sesiones.
- **Verificado sobre `809a00c`:** lint, tipos, 322 tests, build y humo en verde. Los 12 criterios se comprobaron de nuevo: copia temporal (5, 7 y 8), navegador (10 y 11) y PDF (12: 2 hojas en dos casos y 3 en el omnicanal, desde 10.5 pt).
- **Decidido:** punto 13 de la Enmienda 1 y Enmienda 2 del Dossier.
- **Goldfish:** dos revisiones, `7500d72..HEAD` (hasta `1c37155`) y la corrección posterior. Ningún hallazgo alto; los dos medios eran huecos del blocklist con Markdown y están corregidos, con tests y mutaciones. Los bajos sin corregir están en la checklist de H4. El último ajuste, escanear el título completo de cada sección, no tuvo goldfish: se validó con un test y 2 mutaciones.
- **Sin comprobar aquí:** la corrida de la CI de `809a00c`; `gh` no está instalado en este equipo.
- **Siguiente:** H3 en plan mode. Lo primero es decidir cómo se imprime el diagrama del caso omnicanal: quedan unas 0.4 hojas.

## 2026-12-16 · H2, sesión 3: ajustes visuales e impresión
- **Hecho:**
  - Ajustes de Adrián: barra superior fija en una fila desde 360 px, idioma "ES / EN", tema con ícono que indica la acción y "Proyectos" activo dentro de un caso.
  - Vista imprimible: A4, 10.5 pt como mínimo, tema claro siempre, nombre y LinkedIn en el encabezado, sin navegación ni pie.
- **Medido (PDF de Chromium):** reportería y project-starter, 2 hojas; plataforma omnicanal, 3. Igual en es y en, sin recortar contenido.
- **Goldfish:** la revisión cubrió `7500d72..HEAD` (hasta `1c37155`), no solo el diff sin commitear, porque `f4b3309` agrupó las sesiones 1 y 2. Veredicto: cumple con reservas; 0 altos, 1 medio y 5 bajos, más 3 notas fuera de alcance.
  - El medio se trató como alto: un término partido por marcado (`**Acme** Ficticia`, un enlace, una entidad) se publicaba completo con el build en verde. Se reprodujo en 13 formas y se corrigió: el loader escanea también el Markdown interpretado. 16 tests nuevos; el contenido real sigue limpio.
  - Los bajos quedan en la checklist de H4: ninguno afecta al contenido actual ni incumple un criterio.
  - **Segunda revisión (`/revisar-diff 2`, solo sobre esa corrección):** 1 medio y 3 bajos. El medio: se escaneaba el cuerpo completo, mientras la página interpreta cada sección recortada, y una sangría o un comentario abierto podían ocultar un término. Ahora se escanean las mismas cadenas que recibe la página. Además: HTML crudo prohibido (`RAW_HTML`), escaneo del código dentro de citas y resumen derivado con GFM. Dos límites quedan documentados en `docs/anonimizacion.md`.
  - El título completo de cada sección, con su nota entre paréntesis, también se escanea ya interpretado.
  - 16 tests nuevos más: 14 fallaban antes de corregir y 2 protegen lo que ya funcionaba. Las 13 mutaciones dirigidas se detectan.
- **Verificado:** los 12 criterios de H2, con 322 tests al cierre de las revisiones; axe en 0 y sin parpadeo después de los ajustes.
- **Por decidir en H3:** el caso omnicanal deja unas 0.4 hojas para el diagrama impreso si se mantiene el máximo de 3.
- **Siguiente:** `/cierre-hito 2`.

## 2026-12-16 · H2, sesión 2: diseño y tema
- **Hecho:**
  - Diseño de las 12 páginas y la 404: filas con periodo a la izquierda y texto a la derecha, índice de secciones en los casos (escritorio) y pie con contacto.
  - Tema claro y oscuro con tokens, script en el `<head>` y botón (ADR-5). Stack de Inicio en `content/pages/home.yaml`.
  - Verificado en Chromium, fuera del repo: 13 páginas a 360, 768 y 1440 px en ambos temas, sin scroll horizontal y sin hallazgos de axe; sin parpadeo en 5 recargas por cada combinación de sistema y preferencia.
- **Decidido:** las tablas se apilan por fila en móvil, en lugar de desplazarse a los lados. Colores con Tailwind solo por token: su paleta está desactivada.
- **Enmienda 2 (Adrián):** campo `orden` opcional, con `1` en la plataforma omnicanal; `tier` y `metodologia` dejan de mostrarse, porque un tier autoasignado invita a comparar a la baja.
- **Aprendido:** al cambiar de idioma con `Link`, React recrea `<html>` y borra `data-theme`. El selector usa enlaces normales.
- **Siguiente:** ronda de ajustes de diseño de Adrián y sesión 3 (impresión y cierre).

## 2026-12-16 · H2, sesión 1: datos e i18n
- **Hecho:**
  - `estado: por-publicar`, conteo de excluidas en el build, resumen derivado, grupos y orden de proyectos (`src/lib/content/view.ts`).
  - next-intl sin proxy, 12 páginas en `/es` y `/en` (sin diseño todavía), 404 bilingüe y `/` → `/es` con 307.
  - `npm run smoke`, también en la CI. Verificado: 242 tests, build y humo en verde.
  - En una copia temporal con entradas inventadas: la excluida da 404 y no deja rastro en lo generado; una sin `.en.md` se ve en `/en` con aviso; una nueva aparece sin tocar código.
- **Decidido (Adrián):** las decisiones del punto 13 de la Enmienda 1 del Dossier. `docs/spec.md` ya solo apunta al Dossier.
- **Aprendido:**
  - Next.js incluía `content/` completo en la lista de archivos de las funciones de servidor (`.nft.json`), también las entradas excluidas. No se servía, pero se habría subido a Vercel: se excluye con `outputFileTracingExcludes`.
  - Con `[locale]` como segmento raíz, `notFound()` entrega un HTML vacío; `global-not-found` no. En 16.5.2 esa página funciona incluso sin el flag; se deja porque la documentación lo exige.
- **Decidido después:** `rol` opcional en el `.en.md` y títulos de sección desde la interfaz. Como la página asigna el título por posición, el loader ahora exige el título y el orden de la plantilla, no solo 6 secciones. El CV interactivo queda en el backlog del Dossier.
- **Textos del sitio:** Sobre mí en `content/pages/` e Inicio en `messages/`. Como `messages/` también se publica, el loader lo escanea con el blocklist. Contacto de v1: LinkedIn y "CV disponible a solicitud".
- **Siguiente:** sesión 2.

## 2026-12-15 · Cierre de H0
- **Hecho:** las 3 entradas en es y en, el checklist de anonimización, el repo privado en GitHub y las revisiones goldfish del Dossier.
- **Decidido:** el único punto pendiente, el visto bueno del cliente de `reporteria-financiera`, pasa a H4, donde ya es condición para hacer público el repo. Hasta entonces sigue pendiente en `docs/anonimizacion.md`.
- **Siguiente:** H2 en plan mode.

## 2026-12-15 · Cierre de H1
- **Hecho:**
  - Verificado: `npm run check` (230 tests) y `npm run build` (3 entradas y 1 diagrama validados) en verde. Un build con un término presente en `content/` falla con archivo y línea, sin mostrar el término.
  - Adrián recreó el repo de GitHub: privado, con historial limpio y sin commits huérfanos. Creó el secret `ANON_BLOCKLIST` antes del push; la CI de `01daf55` quedó en verde (corrida #1).
  - Adrián escaneó el blocklist en el árbol, el historial, los commits y las rutas: sin coincidencias.
- **Goldfish (`/revisar-diff 1`, sesión 3, antes de `e295df3`):** 3 hallazgos altos, todos resueltos con tests.
  1. Las advertencias del parser de YAML podían mostrar valores: se usa `logLevel: "error"`.
  2. La trayectoria manejaba mal los valores `null`: corregido.
  3. Aliases circulares de YAML: aliases y anchors quedan prohibidos en todo `content/`, frontmatter incluido.
- **Sin goldfish:** el ajuste posterior de términos cortos del blocklist (`eca1b90`). Se validó con 3 mutaciones dirigidas (fallan 11, 1 y 2 tests) y 24 tests nuevos.
- **Decidido:** hacer público el repo pasa del cierre de H1 a los criterios de H4, condicionado al visto bueno del cliente de `reporteria-financiera` y a la relectura de `content/`. Dossier, plan y `CLAUDE.md` actualizados.
- **Decidido sobre el escaneo:** el de hoy no cubre los commits posteriores, así que se repite justo antes de publicar y debe salir limpio. Hoy vive fuera del repo; en H4 se versiona como `npm run scan:blocklist`, con las mismas reglas de `src/lib/content/blocklist.ts` y sin imprimir términos.
- **Decidido sobre el sitio:** las condiciones de publicación del repo aplican también al primer deploy de producción y a cualquier dominio público, y los previews exigen sesión. Si el visto bueno se retrasa, el sitio puede lanzarse sin el caso de reportería; cómo excluirlo se decide en H2.
- **Siguiente:** H2 en plan mode. Pendiente de Adrián, fuera del repo: el visto bueno del cliente.

## 2026-12-15 · H1: esqueleto y contrato de contenido
- **Hecho:**
  - Scaffold de Next.js 16 con Vitest y reglas ESLint de lector único.
  - Loader `src/lib/content`: valida entradas, traducciones, diagramas, trayectoria y assets; acumula los errores y rompe `next build`. Con el contenido real informa 3 entradas y 1 diagrama validados.
  - CI en GitHub Actions (Node 22) con `check` y `build`.
- **Decidido:**
  - El blocklist normaliza igual el término y el texto: guiones, guiones bajos, `%20` y espacios son equivalentes, y los caracteres invisibles se eliminan. La comparación literal no detectaba un nombre con espacios escrito como slug.
  - También se escanean los valores ya interpretados del YAML, porque un escape puede ocultar un término en el texto crudo.
  - `content/projects/` es obligatorio y los assets solo pueden ser imágenes: su contenido no se escanea.
  - Los errores de lectura no muestran el mensaje de Node.js, que incluye la ruta completa.
  - Si la trayectoria no se puede interpretar, no se informan empleadores desconocidos: serían errores falsos.
  - Tests, fixtures y docs solo usan términos inventados.
- **Aprendido:**
  - js-yaml desborda las fechas imposibles (`2026-02-30` pasa a marzo), así que se valida el texto crudo.
  - gray-matter ejecuta como código un frontmatter `---js` y guarda en caché un resultado vacío si el primer intento falla.
- **Siguiente:** secret `ANON_BLOCKLIST` en GitHub, CI en verde, visto bueno pendiente de `reporteria-financiera` y búsqueda de términos en el historial. Después, el repo pasa a público y empieza H2.

## 2026-11-26 · H0: base regenerada y Dossier revisado
- **Hecho:**
  - La carpeta creada con el Anexo D original (clon de project-starter) se movió a `~/projects/personal/portfolio.clon-starter`, sin borrarla.
  - Se regeneró con `bin/new-project portfolio --tipo personal --tier 2 --stack nextjs`. `docs/dossier.md` se trajo del clon y `CLAUDE.md` fusiona el Anexo A con el generado.
- **Revisión goldfish del Dossier:**
  - Ronda 1 (solo el Dossier): no podía planear H1; 6 altos, 14 medios y 7 bajos, todos aplicados. Ajuste de Adrián: el blocklist compara por subcadena.
  - Ronda 2: sin preguntas bloqueantes. Aplicados el alto, los 8 medios y 4 bajos; los demás bajos se deciden en el plan de H1.
- **Decidido:**
  - El repo de GitHub se crea privado tras el primer commit limpio y se hace público al cerrar H1.
  - Los mensajes de error del loader nunca repiten contenido.
- **Fricciones de project-starter v0.1.0** (para issues en H4):
  1. El Anexo D del Dossier, escrito en el Estudio, clonaba el repo del starter en lugar de usar `bin/new-project`, así que el proyecto heredó `bin/`, `lib/`, `template/`, `tests/` y los docs del propio starter, sin lock, agente ni skills. El README del starter no lo previene; conviene que la plantilla de Dossier del Estudio traiga el comando del generador.
  2. El lock y el `CLAUDE.md` generados dicen `metodologia=eg`, mientras la plantilla F y este Dossier usan `ninguna | eg-ligero | eg-completo`. Hay que unificar el vocabulario o documentar la equivalencia.
  3. `new-project` siempre hace un primer commit (`chore: proyecto generado…`) y no tiene opción para omitirlo. Choca con "no commitear sin que se pida" cuando se quiere revisar antes. Opción a evaluar: `--no-commit`.
- **Siguiente:** Adrián cierra H0 (`docs/anonimizacion.md`, las 2 entradas con `.en.md`, `ANON_BLOCKLIST`, primer commit limpio y repo privado). Después, H1 en plan mode.

## 2026-11-26 · Proyecto generado
- Generado con project-starter (Tier 2, metodología eg).
- Siguiente: completar `docs/brief.md` y `docs/spec.md`, y derivar `docs/plan.md`.
