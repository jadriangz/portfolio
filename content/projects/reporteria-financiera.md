---
slug: reporteria-financiera
titulo: Generador de reportería financiera
tipo: cliente
visibilidad: anonimizado
estado: en-curso
inicio: 2026-09
fin: null
tier: 2
metodologia: propia
rol: Diseño de producto, especificación del motor financiero y desarrollo con Claude Code
stack: [Vite, React 19, TypeScript, Tailwind CSS v4, Zod, SheetJS, PapaParse, Recharts, TanStack Table, Zustand, Vitest, Vercel]
destacado: true
enlaces: { repo: , demo: , caso: }
resumen: Webapp que convierte un Excel de ventas, cobranza y gastos en reportes financieros para una PyME, con todo el cálculo en el navegador y cifras verificables.
revisado: 2026-12-21
---

## Problema

Una PyME distribuidora de equipo especializado necesitaba una radiografía de la empresa para su dirección: rentabilidad, cartera sin cobrar, gastos fijos y desempeño por producto y cliente. Su ERP estaba recién instalado, sin implementador y con poca información confiable, así que no podía responder esas preguntas. Hacía falta una solución de corto plazo mientras se planeaba una implementación limpia del ERP.

## Enfoque (decisiones clave y por qué)

- **Nada sale del navegador.** Sin backend, sin base de datos y sin telemetría: es restricción de arquitectura y argumento de venta a la vez. *Descartado:* un servicio con base de datos, que habría agregado obligaciones de seguridad y de protección de datos antes de validar el producto.
- **El motor de cálculo es intocable.** Funciones puras con pruebas, montos en centavos como enteros y ningún componente de interfaz que calcule. Esa separación permite cambiar el origen de datos (Excel hoy, Google Sheets o el ERP mañana) sin reescribir reglas.
- **Ausencia de dato no es dato en cero.** Si falta información, el reporte lo dice; con datos incompletos se deshabilitan módulos con explicación en lugar de mostrar resultados parciales disfrazados de completos.
- **Reportes reproducibles.** El motor nunca consulta el reloj: la fecha de corte entra por parámetro, así que el mismo archivo con el mismo corte da las mismas cifras hoy y en un año.
- **Invariantes en lugar de confianza.** Identidades como "la suma de los tramos de antigüedad es el saldo total" y "cobrado más saldo es la venta" son pruebas automatizadas. *Descartado:* descartar los sobrecobros del aging, que rompía la primera identidad.
- **Versionado por cifras, no por código.** Un cambio que mueve un número que el cliente ya vio se anuncia con su versión y una nota que explica qué cambió y por qué.

## Solución (qué se construyó; captura/diagrama)

- **Carga de Excel o CSV** con una plantilla canónica, validación en tres niveles de severidad y un panel que dice qué falta y dónde.
- **Seis módulos de reporte:** resumen ejecutivo, estado de resultados, ventas y flujo, cobranza (antigüedad de cartera y escenarios de provisión), rendimiento por producto y clientes.
- **Motor de insights** que convierte hallazgos en recomendaciones accionables.
- **Captura manual** de filas, **exportación a Excel** con la estructura de la plantilla y **exportación a PDF** por impresión.
- **Temas claro y oscuro** con contraste AA verificado por prueba; la impresión siempre sale en claro. Diseño responsivo por contenido.
- **Ventas con varias partidas** (v1.2): un folio agrupa un equipo y sus accesorios, y los pagos se aplican en orden de entrega.

## Cómo se usó Claude Code (flujo, metodología, qué se delegó y qué no)

El proyecto se gobierna con una metodología propia, documentada en el repo: un manual de gobernanza, un roadmap por fases con criterios de entrada y salida, un registro de decisiones con alternativas descartadas y notas de versión escritas para el usuario.

**Especificación primero.** El `CLAUDE.md` es la especificación y el código es su consecuencia: si un cambio altera una regla de negocio o una definición de cálculo, se documenta ahí antes de escribir código. Cada cambio sigue seis pasos que no se saltan: definir el problema (no la solución), clasificar su impacto en el contrato y en las cifras, actualizar la especificación, implementar en rama con pruebas primero donde haya cálculo (motor antes que interfaz), verificar y desplegar.

**Una fase por sesión**, con un prompt de anatomía fija: leer el `CLAUDE.md`, alcance explícito y lo que queda fuera, correcciones pendientes primero, tareas verificables, reglas duras y trampas conocidas, cifras esperadas con la instrucción de no ajustarlas, criterios de aceptación, "si algo contradice la especificación, detente y pregunta" y "no hagas commit".

**Tres comandos de proyecto** convierten el proceso en rutina sin reemplazar la revisión humana:

- `/verificar`: cuatro planos (pruebas, tipos, lint y build; recorrido visual de los seis módulos, hasta una matriz de 48 estados de ancho y tema; y el PDF contra una línea base documentada). Lo que no observó lo reporta como "no verificado", nunca como bien.
- `/terminado`: recorre la definición de terminado casilla por casilla; no declara nada terminado.
- `/preparar`: resume los cambios, confirma que el motor de cálculo quedó intacto, revisa el incremento de versión y propone el mensaje de commit; no hace commit.

**Verificar en producción es comparar lo servido, no leer un estado:** se bajan los archivos de producción y se comparan por SHA-256 contra el build local del commit fusionado.

- **Delegado en Claude Code:** implementación, pruebas, verificación y reporte, incluido el inventario de componentes al cerrar cada sesión para que la siguiente no duplique piezas.
- **Decisión humana:** alcance, ambigüedades de negocio (qué significa un escenario de provisión, si un cliente en mora se marca en rojo), verificación visual y cada commit, que es el único punto de control real. Cuando una cifra no cuadra contra la esperada, el error está en el código; nunca se ajusta la cifra esperada para que pase la prueba.

## Resultados (métricas con evidencia; si no hay datos, decirlo)

- **En producción y en uso real** por el cliente. De la v1.0.0 a la v1.2.0 en un mes (11 sep a 12 oct 2026): 57 commits y 11 pull requests.
- **El uso real corrigió el diseño:** el cliente ya capturaba ventas de varios productos con el mismo folio, y eso reordenó el roadmap y produjo la v1.2.
- **Producción verificada por bytes:** los 8 archivos servidos coinciden por SHA-256 con el build local del commit fusionado.
- No hay métricas de negocio publicables: la aplicación no guarda datos del cliente.

## Aprendizajes

- Lo fusionado llega a producción aunque la versión no haya cerrado: lo que prueba qué se sirve son los bytes, no el estado del despliegue.
- Cuatro defectos tenían la misma causa: el contrato prometía algo que el esquema no verificaba. Desde entonces, toda coerción de datos vive en el esquema.
- Los mejores hallazgos salieron de contradicciones que Claude Code reportó sin que estuvieran en el prompt: una verificación de tipos que no revisaba nada, filas de relleno que parecían llenas y una fecha de corte en UTC. Tomarlas en serio vale más que cualquier lista de tareas.
- En cadenas de comandos, `set -e` no basta: cada paso lleva su comprobación explícita.
- La captura de datos es la parte más difícil y la de menor valor percibido. Por eso la siguiente versión se plantea como capa de BI sobre ERPs, no como un sistema de captura propio.
