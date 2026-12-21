# portfolio

Código del portafolio de Jesús Adrián Garza Zavala: un sitio estático y bilingüe (es/en) que convierte una bitácora de proyectos en casos de estudio.

*Source of a static, bilingual portfolio site that turns project logs into case studies. The code is in English; the docs are in Spanish.*

## Qué tiene de particular

- **Un filtro contra filtraciones.** Los casos de empresas y clientes están anonimizados. Un solo módulo lee el contenido, y el build falla si una entrada es privada, si un caso anonimizado no tiene fecha de revisión o si aparece un término de una lista que vive fuera del repo. Los errores dan archivo y línea, nunca el término. No sustituye la revisión humana: la obliga.
- **Diagramas generados desde datos.** Cada diagrama es un YAML sin coordenadas. El acomodo se calcula en el build con `elkjs` y llega como SVG: funciona con teclado, sin JavaScript y en papel.
- **Sitio 100% estático.** Sin base de datos, cookies ni analítica. Agregar un caso es agregar archivos.

Stack: Next.js 16, TypeScript, Tailwind CSS, next-intl, zod y Vitest.

## Cómo correrlo

Requiere Node 22.12+ o 24.

```bash
npm ci
export ANON_BLOCKLIST="demo-$(date +%s)"   # obligatoria: sin lista de términos no hay build
npm run dev                                # http://localhost:3000
```

La lista real no está en el repo. Para probarlo sirve cualquier término que no aparezca en él; este cambia cada vez.

| Comando | Qué hace |
| --- | --- |
| `npm run check` | Lint, tipos y tests |
| `npm run build` | Valida el contenido y genera el sitio |
| `npm run smoke` | Revisa el último build: rutas, idiomas, enlaces y diagramas |
| `npm run scan:blocklist` | Busca los términos de la lista en los archivos del repo |

## Dónde está cada cosa

- `content/`: casos, diagramas y textos.
- `src/lib/content/`: el módulo que lee y valida el contenido.
- `src/lib/diagram/`: del YAML al SVG.
- [`docs/dossier.md`](docs/dossier.md): diseño, decisiones y criterios de aceptación.
- [`docs/bitacora.md`](docs/bitacora.md): avances, hallazgos y errores, por sesión.
- [`CLAUDE.md`](CLAUDE.md): reglas de trabajo para Claude Code, con el que se construyó.

## Historial

El desarrollo ocurre en un repo privado. Este recibe un commit por versión, así que su historial no muestra el proceso; la bitácora sí.

## Licencia

- **Código:** [MIT](LICENSE).
- **Excepción, [`content/`](content/LICENSE) y [`docs/`](docs/LICENSE):** © 2026 Jesús Adrián Garza Zavala, todos los derechos reservados. Se pueden leer aquí, pero no copiar, modificar ni redistribuir sin permiso escrito.
