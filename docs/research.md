> Documento histórico (15 dic 2026): investigación previa al Dossier. Las decisiones vigentes están en docs/dossier.md.

# Portafolio web: investigación de opciones técnicas

Dec 15, 2026 · @Adrián Garza

## Resumen y recomendación

La pieza central recomendada es la **Opción A (casos de estudio con diagramas de arquitectura interactivos)**, más una **paleta de comandos ⌘K** y un **asistente de IA sin RAG**. Todo cabe en $0 al mes. El 3D y los explicadores animados quedan como acentos opcionales para después del MVP.

- **Por qué A:** tu trabajo es integración de sistemas (Odoo, Shopify, Supabase, webapps). Un diagrama vivo de cómo fluyen los datos muestra eso mejor que cualquier captura, y no expone datos de clientes.
- **Por qué ⌘K + IA:** son baratos de construir, se notan en 5 segundos y dan profundidad técnica sin estorbar al visitante que solo quiere escanear.
- **Por qué no 3D como base:** pesa en móvil, cuesta muchas sesiones de Claude Code y no explica tus soluciones. Funciona como acento (una constelación de proyectos en la portada), no como navegación.
- **Principio de arquitectura:** cada proyecto se describe una sola vez como datos (frontmatter + especificación del diagrama en el markdown). De ahí salen el diagrama interactivo, su versión estática imprimible, el texto alternativo y el contexto de la IA.

Este documento es insumo para la Fase 3 (Dossier) del proyecto `portfolio`. No cambia el Tier 2 ni el alcance de v1 ya acordado.

## Lo que enseñan tus referencias

Las tres son portafolios de diseñadores hechos en herramientas no-code (Webflow y Framer). Su impacto viene de la tipografía, el ritmo y las microinteracciones, no del 3D.

| Referencia | Construida con | Qué hace bien | Qué tomar para tu sitio |
| --- | --- | --- | --- |
| [perryw-2023.webflow.io](https://perryw-2023.webflow.io/) | Webflow | Cuatro proyectos como lista de texto, cada uno con su página de caso de estudio; minimalista y guiado por la tipografía | Pocos proyectos y mucha profundidad; la portada solo invita a entrar al caso |
| [danielsun.space](https://danielsun.space/) | Framer | Fondo casi negro con acentos dorados y morados, tira de logos en bucle, tarjetas con etiquetas | Estética oscura "premium" y prueba social; en tu caso sin logos de clientes (anonimizado) |
| [marco.fyi](https://www.marco.fyi/) | Webflow | Manifiesto breve en minúsculas; proyectos como pantallas de producto realistas, sonidos de interfaz y atajos de teclado | Mostrar el producto funcionando y cuidar los detalles: sonido opcional, teclado, estados |

**Tu ventaja:** puedes igualar ese pulido en código propio y sumar lo que un no-code no hace bien: diagramas vivos generados desde datos, un asistente de IA y demos con datos sintéticos. Eso convierte al sitio en un producto que demuestra tu perfil técnico.

## Base técnica común

Todas las opciones se montan sobre el mismo núcleo, que respeta tus valores por defecto (Next.js + TypeScript + Vercel) y el flujo `content/projects/*.md` ya definido.

| Capa | Elección | Nota |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), TypeScript | La versión estable más reciente es 16.5.0 (4 dic 2026); Turbopack es el bundler por defecto desde la 16 |
| Estilos | Tailwind CSS v4 | Tokens de diseño (color, tipografía, espaciado) en un solo archivo |
| Contenido | MDX + `gray-matter` en `content/projects/` | Sin CMS ni base de datos: agregar un proyecto es agregar un archivo |
| Idiomas | Rutas `/es` y `/en` con una librería i18n (p. ej. `next-intl`) | Un archivo por idioma por proyecto, o campos `es`/`en` en el frontmatter |
| Animación de componentes | Motion (`motion/react`, antes Framer Motion), licencia MIT | Hover, transiciones de página, layout animations |
| Animación de scroll | GSAP + ScrollTrigger | Gratis al 100% desde 2025, incluidos SplitText, DrawSVG y MotionPath, también para uso comercial |
| Hosting | Vercel Hobby ($0) | Restringido a uso personal no comercial: un portafolio califica |
| Imágenes para redes | `next/og` | Tarjeta OG generada por proyecto, por idioma |
| Calidad | Playwright + Lighthouse CI con presupuesto de rendimiento | Criterio de aceptación medible por hito |

**Regla de oro:** usa Motion como librería por defecto y suma GSAP solo donde haya narrativa ligada al scroll, para no cargar dos motores de animación en todas las páginas.

**Modelo de datos sugerido por proyecto** (ejemplo para el Dossier):

```yaml
---
slug: reporteria-financiera
visibilidad: anonimizado
stack: [nextjs, supabase, python]
diagrama:
  nodos:
    - { id: erp, tipo: sistema, etiqueta: "ERP del cliente" }
    - { id: etl, tipo: proceso, etiqueta: "ETL en Python" }
    - { id: app, tipo: webapp, etiqueta: "Webapp de reportería" }
  flujos:
    - { de: erp, a: etl, etiqueta: "exportación", paso: 2 }
    - { de: etl, a: app, etiqueta: "KPIs calculados", paso: 3 }
---
```

Ese mismo bloque alimenta el diagrama interactivo, el SVG imprimible, el texto alternativo y el contexto de la IA.

## Opción A · Casos de estudio con diagramas de arquitectura interactivos

Cada caso de estudio gira alrededor de un diagrama vivo de la solución: los nodos son sistemas (ERP, tienda en línea, base de datos, webapp, usuario) y las flechas animadas son los flujos de datos. Es la opción que mejor muestra lo que haces y la recomendada como núcleo.

**Cómo se vive:**

1. El visitante lee la narrativa (problema → enfoque → solución → resultados → aprendizajes).
2. Al avanzar, el diagrama resalta el tramo que explica cada párrafo (paso 1, 2, 3…).
3. Al hacer clic en un nodo se abre un panel con la decisión técnica, qué se descartó y por qué.
4. Un botón "Reproducir flujo" anima un dato recorriendo el sistema de punta a punta.

**Stack técnico:**

- [React Flow](https://reactflow.dev/) (`@xyflow/react`, versión 13.x, licencia MIT): nodos como componentes React, flechas animadas, zoom y paneo.
- [elkjs](https://github.com/kieler/elkjs) para el acomodo automático: con él no posicionas nodos a mano. `dagre` es más ligero pero no maneja bien grupos anidados (p. ej. "Odoo" conteniendo módulos).
- Motion para el resaltado ligado al scroll; nodos personalizados con Tailwind e íconos SVG propios.
- [Mermaid](https://mermaid.js.org/) (que ya trae ELK incluido) para diagramas secundarios sencillos dentro del MDX, renderizados a SVG en el build.

**Consideraciones:**

- React Flow es un componente de cliente: cárgalo con `next/dynamic` y entrega primero un SVG estático generado del mismo spec. Así el HTML inicial ya tiene el diagrama (SEO, impresión, conexiones lentas).
- En móvil: desactivar el paneo libre, usar vista "ajustar a pantalla" y pasos con botones.
- Accesibilidad: el texto alternativo se genera del spec ("El ERP envía exportaciones al ETL en Python, que calcula KPIs para la webapp").
- Confidencialidad: etiquetas genéricas ("ERP del cliente") y nunca nombres de clientes.

**Esfuerzo:** medio. Lo caro es el primer componente `<Diagrama>`; cada caso nuevo después es solo YAML.

**Ejemplo en la práctica:** un desarrollador convirtió el diseño de bajo nivel de su SaaS en un pipeline interactivo con React Flow para su portafolio ([Ayush Pandey, DEV](https://dev.to/ayush-dev/beyond-static-building-an-architecture-first-interactive-portfolio-50n8)).

## Opción B · Explicadores interactivos (scrollytelling)

Son ensayos visuales donde el lector manipula el concepto: sliders, play/pausa, escenarios. El referente es [samwho.dev](https://samwho.dev/): Sam Rose publica ensayos visuales sobre software y dice que cada uno le lleva de uno a tres meses. Es lo más vistoso para un perfil técnico, pero también lo más caro por pieza.

**Ideas aplicadas a tus proyectos:**

- "Cómo viaja un pedido de la tienda en línea al ERP": el visitante cambia el volumen de pedidos y ve dónde se atoraría un proceso manual frente al automatizado.
- "De captura manual a cero input": un contador animado de pasos y errores posibles antes y después de la automatización, con cifras ilustrativas marcadas como tales.
- "Cómo se calcula un KPI financiero": del dato crudo a la vista materializada y al dashboard.

**Stack técnico:**

- SVG propio + GSAP (ScrollTrigger para anclar al scroll, DrawSVG para dibujar trazos, MotionPath para mover paquetes por rutas).
- Canvas 2D si hay muchas partículas en pantalla (cientos de "pedidos" a la vez).
- Una máquina de estados (XState o un reducer propio) para que la simulación sea determinista y testeable.

**Consideraciones:** respetar `prefers-reduced-motion` con una versión de pasos estáticos; cada pieza necesita un guion antes del código.

**Esfuerzo:** alto. Recomendación: una sola pieza insignia, ligada al caso de estudio más fuerte, y no una por proyecto.

## Opción C · 3D / WebGL

El 3D impresiona, pero explica poco de soluciones de negocio. La variante que sí encaja contigo es una constelación de proyectos y competencias, no un mundo 3D. El referente del género es [Bruno Simon](https://bruno-simon.com/), que reconstruyó su portafolio-juego para WebGPU con Three.js.

| Variante | Qué es | Stack | Esfuerzo | Encaje |
| --- | --- | --- | --- | --- |
| C1 · Constelación | Grafo 3D: nodos = proyectos, tecnologías y competencias; clic en un proyecto abre su caso | [react-force-graph-3d](https://github.com/vasturiano/react-force-graph) o `r3f-forcegraph` (MIT) | Bajo–medio; sin modelos 3D | Alto: muestra la amplitud de tu trayectoria |
| C2 · Arquitectura isométrica | La Opción A en 3D: capas (datos, integraciones, apps) apiladas que se separan al hacer scroll | Three.js + React Three Fiber 9 + drei | Medio–alto | Medio: vistoso, pero menos legible que 2D |
| C3 · Mundo inmersivo | Escena navegable tipo videojuego | Three.js/R3F, modelos de Blender, física, shaders | Muy alto | Bajo: el visitante juega en vez de leer |

**Consideraciones técnicas:**

- WebGPU ya es soportado oficialmente por Chrome, Edge, Firefox y Safari, pero Firefox aún no lo tiene en Linux, Android ni Macs con Intel. Usa WebGL como base y WebGPU solo como mejora.
- Carga diferida: el lienzo 3D entra después del contenido principal y nunca bloquea el primer render.
- Ofrece un interruptor "vista simple" y respeta `prefers-reduced-motion`; en móviles de gama baja, muestra la versión 2D (`react-force-graph-2d`, misma API).
- Presupuesto: Three.js agrega cientos de KB; mantenlo fuera de las páginas de caso de estudio.

**Recomendación:** C1 como portada opcional en v2. C3 no aporta a tus objetivos.

## Opción D · Interfaz tipo app: sistema operativo, terminal o paleta de comandos

De las tres variantes, solo la paleta de comandos suma sin estorbar. El escritorio simulado y la terminal ya son un patrón muy repetido y esconden el contenido a quien no es técnico.

| Variante | Qué es | Stack | Esfuerzo | Riesgo |
| --- | --- | --- | --- | --- |
| D1 · Escritorio tipo macOS | Ventanas arrastrables, dock, "apps" por sección | React + Zustand + GSAP Draggable; decenas de repos open source de ejemplo | Medio | Alto: cliché, mala experiencia en móvil, el visitante no encuentra el CV |
| D2 · Terminal | Navegar con comandos (`projects`, `about`, `cv`) | Componente propio o librerías de terminal web | Bajo–medio | Medio: excluye a no técnicos, salvo que siempre haya botones clicables |
| D3 · Paleta ⌘K | Buscador universal: ir a un proyecto, filtrar por tecnología, cambiar idioma o tema, abrir el CV, preguntarle a la IA | [cmdk](https://github.com/dip/cmdk) (sin estilos, accesible, filtra y ordena solo) | Bajo | Bajo: es un atajo, no la navegación principal |

**Combinación recomendada:** D3 en v1. D2 puede vivir como *easter egg* dentro de la paleta ("> abrir terminal"), donde un proyecto se muestra como página `man` (NAME, DESCRIPTION, WHAT I BUILT, SEE ALSO). Descarta D1.

## Opción E · IA integrada: "Pregúntale a mi portafolio"

Un chat que responde preguntas sobre tu trayectoria ("¿Ha liderado implementaciones de ERP?", "¿Cómo resolvió la integración con la tienda en línea?") solo con tu contenido y enlazando al caso de estudio. Es el elemento que mejor refuerza tu especialización en IA, y puede funcionar en $0.

**Dos arquitecturas:**

|  | E1 · Contexto completo (sin RAG) | E2 · RAG |
| --- | --- | --- |
| Cómo funciona | Todo tu contenido (casos, CV, stack) va en el prompt del sistema en cada pregunta | El contenido se divide en fragmentos con embeddings; en cada pregunta se recuperan solo los relevantes |
| Cuándo conviene | Corpus pequeño: unas decenas de miles de tokens | Corpus grande (blog, documentación) o para reducir costo por pregunta |
| Piezas | Route handler de Next.js + [AI SDK de Vercel](https://ai-sdk.dev/) (v7, hook `useChat`) | Lo mismo + Supabase `pgvector` (ya está en tu stack) o Upstash Vector |
| Esfuerzo | Bajo | Medio |

**Proveedores con capa gratuita** (los límites cambian seguido; verifícalos en cada consola antes de decidir):

- **Google Gemini API:** tiene capa gratuita con modelos Flash y límites bajos (del orden de 5–15 solicitudes por minuto). Ojo: en la capa gratuita los datos se tratan distinto a la de pago; es aceptable porque tu contenido ya es público.
- **Groq:** capa gratuita sin tarjeta; al pasar el límite devuelve error 429, no cobra. Una fuente reporta que el 14 dic 2026 el límite bajó a 100 solicitudes diarias por modelo: hay que confirmarlo en la consola.
- **Cloudflare Workers AI:** 10,000 *neurons* diarias gratis, unas 15–25 respuestas de \~500 tokens con un modelo Llama según una estimación.

**Diseño recomendado:** el AI SDK permite cambiar de proveedor con una línea. Úsalo como cadena de respaldo (Gemini → Groq → Workers AI) y, si todos fallan, un mensaje amable con enlaces al CV y a los casos.

**Protecciones obligatorias:**

- Límite por IP con Upstash Redis (capa gratuita: 256 MB y 500,000 comandos al mes).
- Tope de tokens por respuesta y de preguntas por sesión.
- Prompt del sistema: responde solo con el contexto, cita el caso de estudio y nunca nombra clientes ni cifras internas. Con un set de preguntas de prueba como criterio de aceptación.
- Responde en el idioma de la pregunta.

**Toque diferenciador:** con *tool calling* del AI SDK, la IA puede responder "así lo integré" y renderizar dentro del chat el mismo componente `<Diagrama>` de la Opción A.

**Costo si se pasa a pago:** un modelo Flash de Gemini aparece a $0.75 USD por millón de tokens de entrada hasta el 31 dic 2026 y a $1.50 desde el 1 ene 2027. Estimación propia: 1,000 preguntas al mes con \~10,000 tokens de contexto completo cuestan unos $15 USD. Con RAG (\~2,000 tokens) bajan a unos $3 USD. Conclusión: E1 en capa gratuita; si algún día pasas a pago, cambia a E2.

## Opción F · Demos vivas con datos sintéticos

En lugar de capturas, el visitante usa una versión reducida de la solución, que corre en el navegador con datos inventados. Resuelve tu mayor límite: proyectos de clientes sin métricas ni datos publicables.

**Ideas:**

- **Reportería financiera (tu caso de v1):** un mini-dashboard con un generador de datos falsos de una empresa ficticia. El visitante cambia el periodo o la sucursal y ve los KPIs recalcularse. Demuestra el producto sin tocar datos del cliente.
- **Flujo ERP:** un "pedido" ficticio pasa por cotización → venta → factura → cobro, con el estado de cada documento visible. Se combina con el diagrama de la Opción A.
- **Antes/después:** el mismo proceso hecho "a mano" (formulario largo) frente al automatizado (un clic), cronometrado en vivo.

**Stack técnico:**

- `@faker-js/faker` con semilla fija para que los datos sean reproducibles.
- Gráficas con Recharts o visx; tablas con TanStack Table.
- Opcional: DuckDB-WASM para correr SQL real en el navegador, como prueba de que el cálculo es el mismo que en producción (verificar el peso del paquete antes de adoptarlo).

**Consideraciones:** no conectes un Odoo real en vivo. Mantenerlo encendido cuesta y abre una superficie de seguridad. Una etiqueta visible "Datos ficticios" evita malentendidos.

**Esfuerzo:** medio por demo; reutilizas componentes de la webapp original si el código es tuyo y no del cliente (confírmalo caso por caso).

## Matriz comparativa

A, D3, E y F explican tu trabajo a bajo costo. B y C1 son acentos de alto impacto visual para una segunda versión.

| Opción | Qué demuestra de ti | Esfuerzo | Costo mensual | Riesgo con visitantes | Veredicto |
| --- | --- | --- | --- | --- | --- |
| A · Diagramas de arquitectura | Integración de sistemas, criterio técnico | Medio (una vez) | $0 | Bajo | Núcleo de v1 |
| D3 · Paleta ⌘K | Pulido de producto, atención al detalle | Bajo | $0 | Bajo | v1 |
| E · IA sin RAG | Aplicación práctica de IA | Bajo–medio | $0 (capa gratuita) | Bajo, con límites de uso | v1.1 |
| F · Demo con datos sintéticos | Producto funcionando, análisis de datos | Medio por demo | $0 | Bajo | v1.2 (reportería) |
| B · Explicador interactivo | Capacidad de explicar lo complejo | Alto por pieza | $0 | Bajo | v2, una pieza |
| C1 · Constelación 3D | Amplitud de trayectoria, efecto "wow" | Bajo–medio | $0 | Medio (peso, móvil) | v2, opcional |
| D2 · Terminal | Cultura de desarrollador | Bajo | $0 | Medio | *Easter egg* |
| C2 · Arquitectura 3D | Lo mismo que A, menos legible | Medio–alto | $0 | Medio | No por ahora |
| C3 · Mundo 3D | Creatividad 3D (no es tu perfil) | Muy alto | $0 | Alto | Descartar |
| D1 · Escritorio tipo OS | Habilidad de frontend | Medio | $0 | Alto | Descartar |

## Costos: gratis frente a bajo costo

El plan recomendado cuesta $0 al mes. El único gasto recomendable es un dominio propio, por la URL estable para presentar tu perfil profesional.

| Componente | Opción gratuita | Opción de bajo costo | Nota |
| --- | --- | --- | --- |
| Hosting | Vercel Hobby: $0 | Vercel Pro: $20 USD/mes | Hobby es solo para uso personal no comercial. Si se exceden sus límites, Vercel puede pausar el proyecto o hay que esperar 30 días. En Hobby, Vercel puede usar tu contenido para entrenar IA (tu repo ya es público) |
| Dominio | Subdominio `*.vercel.app` | Dominio propio: \~$10–20 USD/año (aproximado; verificar en el registrador) | Recomendado |
| LLM del chat | Gemini, Groq o Workers AI en capa gratuita | Workers Paid desde $5 USD/mes + $0.011 por 1,000 *neurons* extra; o Gemini de pago (ver Opción E) | Solo si el tráfico supera las capas gratuitas |
| Vectores (si hay RAG) | Supabase `pgvector` (ya en tu stack) o Upstash Vector gratis | Upstash: $0.40 USD por 100,000 solicitudes | No hace falta en v1 |
| Límite de uso | Upstash Redis: 256 MB y 500,000 comandos/mes gratis | Pago por uso | Protege el chat de abusos |
| Librerías | React Flow, Motion, Three.js, cmdk (MIT); GSAP (licencia sin costo, uso comercial incluido) | Motion+ (pago único, opcional) | Nada de pago es necesario |

## Riesgos y consideraciones transversales

El mayor riesgo es que el portafolio sea más complejo que el trabajo que presenta y que nunca se termine. Cada pieza vistosa debe ganarse su lugar con un criterio medible.

| Tema | Riesgo | Mitigación |
| --- | --- | --- |
| Rendimiento | Las piezas interactivas inflan el JavaScript y empeoran los Core Web Vitals | Islas cargadas bajo demanda; presupuesto en Lighthouse CI (p. ej. Performance ≥ 90 en móvil para portada y casos) |
| Accesibilidad | Animaciones y lienzos inaccesibles con teclado o lector de pantalla | `prefers-reduced-motion`, navegación con teclado, texto alternativo generado del spec |
| Móvil | Diagramas y 3D incómodos en pantallas chicas | Vista "ajustar a pantalla", pasos con botones, versión 2D |
| Vista imprimible / PDF | Un lienzo interactivo no se imprime | SVG estático del mismo spec + hoja `@media print` |
| Bilingüe | Diagramas, demos y chat solo en un idioma | Etiquetas del diagrama en `es`/`en`; la IA responde en el idioma de la pregunta |
| Confidencialidad | Nombres de clientes o cifras internas en diagramas, demos o respuestas de la IA | Visibilidad `anonimizado` por defecto; etiquetas genéricas; datos sintéticos; lista de términos prohibidos probada en el chat |
| Mantenimiento | Agregar un proyecto exige tocar código | Todo sale del markdown; un proyecto nuevo es un archivo |
| Cuota de Claude Code | 3D y explicadores consumen muchas sesiones | Construirlos solo después del MVP, en sesiones acotadas |
| Dependencia de capas gratuitas | Los límites de los LLM cambian sin aviso | Cadena de proveedores de respaldo y degradación elegante |

## Combinación recomendada y decisiones pendientes

La propuesta va por versiones: cada una se puede publicar por sí sola y la siguiente se agrega sin rehacer nada.

| Versión | Incluye | Criterio de aceptación sugerido |
| --- | --- | --- |
| v1 (MVP) | Base técnica, es/en, caso de reportería con diagrama interactivo (A), paleta ⌘K (D3), vista imprimible | Lighthouse ≥ 90 en móvil; diagrama usable con teclado; PDF del caso legible |
| v1.1 | Chat de IA sin RAG con respaldo entre proveedores (E1) y límite por IP | 20 preguntas de prueba respondidas con cita al caso y cero datos confidenciales |
| v1.2 | Demo con datos sintéticos del dashboard de reportería (F) | Datos reproducibles con semilla; etiqueta "Datos ficticios" visible |
| v2 | Constelación 3D en portada (C1) y un explicador insignia (B); terminal como *easter egg* (D2) | Sin regresión de rendimiento en las páginas de caso |

**Decisiones que necesito de ti para el Dossier:**

- [ ] ¿Confirmas la Opción A (React Flow) como pieza central?
- [ ] Dirección estética: ¿oscura premium (estilo danielsun) o minimalista tipográfica (estilo perryw / marco.fyi)?
- [ ] ¿La IA entra en v1 o en v1.1?
- [ ] ¿Compras dominio propio? Si sí, ¿cuál?
- [ ] ¿Qué proyectos además de la reportería entrarán después (p. ej. el ecosistema sobre Odoo, anonimizado)? Esto define cuántos tipos de nodo necesita el componente de diagramas.

## Fuentes

- Referencias: [perryw-2023.webflow.io](https://perryw-2023.webflow.io/) · [danielsun.space](https://danielsun.space/) · [marco.fyi](https://www.marco.fyi/)
- [Bruno's Portfolio Case Study (Awwwards)](https://www.awwwards.com/brunos-portfolio-case-study.html)
- [Beyond Static: Architecture-First Interactive Portfolio (DEV)](https://dev.to/ayush-dev/beyond-static-building-an-architecture-first-interactive-portfolio-50n8)
- [React Flow](https://reactflow.dev/) · [elkjs](https://github.com/kieler/elkjs) · [@mermaid-js/layout-elk](https://cdn.jsdelivr.net/npm/@mermaid-js/layout-elk@1.0.1/README.md)
- [samwho.dev](https://samwho.dev/)
- [react-force-graph](https://github.com/vasturiano/react-force-graph)
- [WebGPU is now supported in major browsers (web.dev)](https://web.dev/blog/webgpu-supported-major-browsers)
- [cmdk](https://github.com/dip/cmdk) · [B12: Terminal portfolio template](https://www.b12.io/prompt-gallery/terminal-portfolio-template/) · [Macfolio](https://github.com/nodesagar/macfolio)
- [AI SDK: useChat](https://ai-sdk.dev/v7/docs/reference/ai-sdk-ui) · [Chat de IA sin RAG (DEV)](https://dev.to/williamngeow/i-built-an-ai-portfolio-chatbot-without-rag-heres-how-12in)
- [Gemini API pricing](https://ai.google.dev/pricing) · [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) · [Gemini rate limits 2026 (Activepieces)](https://www.activepieces.com/blog/gemini-api-rate-limits-for-every-tier-in-2026)
- [Groq Free Plan (comunidad Groq)](https://community.groq.com/t/do-i-get-charged-for-anything-on-the-groq-free-plan/832) · [Groq free tier 2026 (Activepieces)](https://www.activepieces.com/blog/groq-free-tier-daily-request-limits-2026-guide)
- [Cloudflare Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Workers AI: estimación de respuestas por día (DEV)](https://dev.to/build996/cloudflare-workers-ai-free-edge-ai-inference-with-47-models-b66)
- [Upstash Vector pricing](https://upstash.com/pricing/vector) · [Upstash free tiers (srvrlss.io)](https://www.srvrlss.io/provider/upstash/)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby) · [Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines) · [Vercel Terms](https://vercel.com/terms)
- [GSAP ahora es 100% gratis (Webflow)](https://webflow.com/blog/gsap-becomes-free) · [Motion](https://unpkg.com/framer-motion@15.0.2/README.md)
- [Next.js versions (Versio.io)](https://www.versio.io/en/product-release-end-of-life-eol-vercel-nextjs.html)
