---
slug: plataforma-omnicanal-erp
titulo: Plataforma operativa omnicanal sobre Odoo
tipo: trabajo
empleador: retail-omnicanal
visibilidad: anonimizado
estado: en-curso
inicio: 2025-04
fin: null
tier: 3
metodologia: propia
rol: Líder de transformación digital; implementación del ERP, arquitectura del ecosistema y desarrollo del portal
stack: [Odoo 18, Next.js, React, TypeScript, Turborepo, Supabase, PostgreSQL, Edge Functions, pg_cron, Shopify GraphQL, Vercel]
destacado: true
orden: 1
enlaces: { repo: , demo: , caso: }
resumen: "De WhatsApp y hojas de cálculo a 10 webapps sobre Odoo como núcleo: reabastecimiento de 15–30 min a ~2 min y tesorería en tiempo real."
revisado: 2026-12-21
---

## Problema

Una empresa de retail omnicanal con manufactura propia no tenía ERP. Su operación completa (manufactura, inventarios, reabastecimiento, compras y efectivo de tiendas) se controlaba con WhatsApp, Shopify y hojas de cálculo (Excel y Google Sheets). No había una fuente de verdad única: el inventario de la tienda en línea, lo producido en planta y lo registrado en hojas de cálculo podían contradecirse, y cada proceso dependía de captura manual.

## Enfoque (decisiones clave y por qué)

- **Implementar Odoo como núcleo de la operación.** Manufactura, inventario multiubicación, compras, ventas, contabilidad y CFDI pasan a un solo sistema transaccional. *Descartado:* seguir sumando hojas de cálculo y herramientas sueltas alrededor de Shopify.
- **Construir el ecosistema alrededor del núcleo, no dentro.** Cada área opera con webapps conectadas al ERP, sin entrar a él y con el mínimo de captura manual.
- **Una fuente de verdad por tipo de dato.** El ERP manda en lo que la empresa tiene, debe y vendió; Shopify, en precios, descuentos e inventario visible; la capa de datos, en usuarios, permisos, estado operativo e ingesta de canales. Las apps no guardan contabilidad ni inventario propios. *Descartado:* bases de datos paralelas por app.
- **Un solo gateway por sistema externo**, del lado del servidor. Ninguna credencial llega al navegador.
- **Migración incremental (strangler fig).** Un portal en monorepo absorbe módulo por módulo a las primeras webapps, que conviven hasta su retiro. *Descartado:* reescritura total con fecha de corte única.
- **Idempotencia en todo lo que escribe en el ERP.** Cada operación lleva un id generado en el dispositivo y cada documento una marca; un reintento nunca duplica facturas y una operación cortada se reanuda o se abandona de forma explícita.
- **Autorización en cuatro capas:** rutas declaradas (lo no declarado se bloquea), sesión verificada en servidor, permiso por endpoint y seguridad a nivel de fila en la base de datos.
- **Ambientes con candado.** Fuera de producción, el portal no escribe en sistemas productivos; cada módulo se clasifica por nivel de riesgo (solo lee, escribe en la base de datos, escribe en el ERP).

## Solución (qué se construyó; captura/diagrama)

- **Odoo 18 como núcleo:** manufactura con listas de materiales, inventario multiubicación, compras con puntos de reorden, ventas, contabilidad y localización mexicana (CFDI).
- **Portal operativo** en Next.js dentro de un monorepo: punto de venta para tablets con cola offline, producción, traslados de almacén, compras, BI, CDP, pronóstico de abasto y administración de usuarios y roles.
- **Capa de datos e integración** en Supabase: funciones de integración y un calendario de sincronización (horario, cada seis horas, diario y semanal) con la tienda en línea, social commerce, publicidad, email y un 3PL.
- **Modelo de efectivo en el ERP:** cadena de custodia de la caja de tienda a la caja central y al banco, con diarios contables separados por tipo de movimiento y una frontera clara entre lo que crea la tienda (borradores) y lo que publica administración.
- **Inventario sincronizado con tres patrones:** existencia absoluta empujada por una automatización del ERP, transferencias entre ubicaciones al recibir traslados y espejos periódicos para analítica.
- **CDP con reverse ETL:** registro único por persona, segmentación RFM y de engagement, y etiquetas de vuelta a la tienda en línea para campañas.

El diagrama interactivo muestra las capas, los sistemas y seis recorridos de punta a punta.

## Cómo se usó Claude Code (flujo, metodología, qué se delegó y qué no)

La planeación la desarrollé en conjunto con mi jefe directo. La consolidación en el portal se ejecutó con un **framework propio de migración asistida por IA**, documentado con su proceso, un `CLAUDE.md` versionado, prompts y plantillas. Su principio: cada sistema anterior pasa al monorepo uno a la vez, sin tocar el que sigue en producción hasta que el nuevo demuestre que lo reemplaza.

**Fase 0 (una sola vez):** inventario de repos, funciones serverless y tareas programadas; cimientos del monorepo (candado de producción, autenticación obligatoria con registro único de rutas, un mapa de dónde puede vivir cada tipo de código y ambientes por nivel de riesgo); y una cola de proyectos priorizada por riesgo de seguridad y criticidad, empezando por un piloto de baja complejidad.

**Ciclo por proyecto, siete pasos y tres puertas:**

1. **Levantamiento:** Claude Code lee el repo original en solo lectura y documenta funciones, integraciones, escrituras a cada sistema y reglas de negocio con evidencia `archivo:línea`; lo que no puede probar queda marcado para confirmación.
2. **Criterios y plan** por etapas, cada etapa un PR pequeño: primero paridad, mejoras solo si se aprueban.
3. **Puerta A:** negocio aprueba los criterios y el responsable técnico, el plan.
4. **Implementación** en ramas por etapa, con pruebas sobre fixtures sintéticos contra ambientes de staging.
5. **Validación hasta la puerta B:** pruebas automatizadas, tipos y build, pruebas de mutación, paridad contra producción en solo lectura, definición de terminado de seguridad, UAT en preview y excepciones firmadas.
6. **Salida a producción** con aprobación humana de cada migración y punto de retorno al despliegue anterior.
7. **Puerta C y cierre:** ventana de estabilidad con uso real (o rollback); luego se apaga el sistema anterior, se rotan sus credenciales, se archiva el repo y una retrospectiva alimenta el framework.

**Qué se delegó y qué no:** Claude Code analiza, propone, implementa y verifica. Yo, como responsable técnico, decido, apruebo y ejecuto todo comando de git que modifica y todo despliegue; la configuración de la herramienta lo bloquea. Los hallazgos de los sistemas viejos no se corrigen sobre la marcha: se registran en un backlog diferido y nunca se replican. Las credenciales nunca entran a repos ni documentos, y el acceso del agente a las bases de datos va separado por permiso (producción en lectura, staging en escritura). El estado de cada proyecto vive en el `CLAUDE.md` con su historial, para que cualquier sesión retome el trabajo con decisiones, evidencias y pendientes a la vista.

## Resultados (métricas con evidencia; si no hay datos, decirlo)

El resultado principal es estructural: la operación pasó de WhatsApp y hojas de cálculo a un ecosistema de 10 webapps (compras, tesorería, producción, dirección, tiendas y punto de venta, y marketing) sobre un sistema de registro único. Las mejoras medidas en el uso real:

- **Reabastecimiento semanal de 15–30 min a ~2 min (≈ −90%)**, con reglas de compra automatizadas ligadas a una clasificación de productos por rotación, que además evita sobrecompra y ordena el espacio de bodega.
- **Corte de inventario semanal ~30% más ágil:** el consumo de insumos de producción se registra en tiempo real y desaparece la captura y depuración periódica de hojas de producción.
- **Tesorería en tiempo real:** saldo de todas las cajas físicas para la dirección, en lugar de hojas impresas por cada movimiento.
- **Presupuesto de marketing ajustable en tiempo real**, con un dashboard de retorno y gasto contra rendimiento por red.

No se publican cifras financieras ni de volumen.

| | Antes | Después |
| --- | --- | --- |
| Sistema de registro | WhatsApp, Shopify y hojas de cálculo | Odoo 18 como núcleo transaccional |
| Manufactura y reabastecimiento | Hojas de cálculo | Órdenes de fabricación, listas de materiales y puntos de reorden en el ERP, con pronóstico de abasto |
| Inventario | Shopify y conteos en hojas, sin conciliar | Inventario multiubicación en el ERP, reflejado en la tienda en línea de forma automática |
| Tiendas físicas | Hojas impresas por cada movimiento de efectivo | Punto de venta conectado al ERP: venta, factura, pago y custodia del efectivo como asientos contables |
| Compras y proveedores | Seguimiento manual | Órdenes de compra, CFDI de proveedores por API y conciliación bancaria en el ERP |
| Analítica | Reportes armados a mano | Ingesta automática de canales, dashboards de BI y CDP |

Mi aportación: la implementación de Odoo como núcleo y el diseño y desarrollo de todo el ecosistema a su alrededor.

## Aprendizajes

- Decidir la fuente de verdad de cada dato antes de integrar evita la mayoría de los conflictos posteriores.
- En un punto de venta con red inestable, la idempotencia tiene que diseñarse desde el primer día.
- Las automatizaciones del ERP viajan con cada copia del sistema: los ambientes de prueba necesitan candados explícitos.
- Con IA, el cuello de botella deja de ser escribir código y pasa a ser decidir y verificar: por eso el framework separa roles y pone puertas de aprobación humanas.
