# Checklist de anonimización

Aplica a toda entrada con `visibilidad: anonimizado` (`<slug>.md`, `<slug>.en.md` y, si existe, `content/diagrams/<slug>.yaml`). Lo revisa Adrián punto por punto antes de poner o actualizar `revisado`. Ningún goldfish ni el blocklist sustituyen esta revisión (Dossier, ADR-3 y sección 8).

## Los 7 puntos

1. **Sin nombres de empresa ni de cliente.** Tampoco marcas propias, dominios, nombres de sucursales o tiendas, nombres internos de repos o apps, ni proveedores locales que identifiquen a la empresa (bancos, almacenes externos, proveedores de timbrado). Plataformas comunes del stack (Odoo, Shopify, Supabase, Vercel) sí se nombran.
2. **Sin cifras internas.** Ni montos, volúmenes, márgenes, conteos de clientes, ventas o inventario, ni cifras de archivos de demostración que un lector no pueda distinguir de las reales. Sí se permiten métricas de ingeniería respaldadas (commits, pruebas, tiempos de build).
3. **Sin capturas con datos reales.** Toda imagen en `content/assets/<slug>/` usa datos ficticios, y sus nombres de archivo tampoco identifican a nadie.
4. **Sin nombres de personas.** Roles genéricos ("mi jefe directo", "el socio", "el contador"), nunca nombres.
5. **Sector descrito de forma genérica.** Que no se pueda deducir la empresa combinando sector, producto, región y tamaño (por ejemplo, "PyME distribuidora de equipo especializado", no el producto exacto ni la ciudad). En entradas `tipo: trabajo` aplica el riesgo aceptado del Dossier §9; el nombre del empleador sigue sin escribirse en el repo.
6. **Sin detalles de seguridad de los sistemas descritos.** (Ni debilidades conocidas o pasadas de los sistemas descritos, ni nombres de tablas, funciones internas, variables de entorno u horarios exactos de procesos.) Las buenas prácticas sí se describen.
7. **Visto bueno del empleador o cliente** cuando la entrada es `tipo: trabajo` o describe un sistema que sigue en operación. Registrar fecha y medio (correo, mensaje) fuera del repo.

## Procedimiento antes de poner `revisado`

1. Leer la entrada completa en español y en inglés, y su diagrama, contra los 7 puntos. Buscar a ojo lo que el blocklist no detecta: nombres repartidos entre dos párrafos o dos celdas de una tabla, y texto dentro de imágenes.
2. Agregar a `ANON_BLOCKLIST` (en `.env.local`, Vercel y el secret de GitHub Actions) los nombres reales que esta entrada podría filtrar: empresa, marcas, sucursales, proveedores locales y nombres internos. La comparación es por subcadena, sin mayúsculas ni acentos, y trata guiones, guiones bajos y espacios como iguales; ante un falso positivo se cambia la redacción, no se quita el término.
   - Límites conocidos con Markdown: si un bloque tiene un término escrito entero y otro partido por marcado, solo se informa el primero (el build falla igual; el segundo aparece al corregirlo). Para un término partido por marcado, la línea informada es la del inicio del bloque, no la del término.
   - Los términos de 3 caracteres o menos solo coinciden como palabra completa (`abc` no se detecta en `abcdario` ni en `abc2`): si una forma compuesta identifica a alguien, agregarla como término aparte.
3. Correr `npm run build` (desde H1; `npm run check` solo prueba las reglas con fixtures, no el contenido real): una coincidencia del blocklist rompe el build y nombra archivo y línea, nunca el término.
4. Poner en `revisado` la fecha del día de la revisión (`YYYY-MM-DD`).
5. Antes de cada push a `main` con cambios en `content/` o `docs/`: releerlos y correr `npm run scan:blocklist`, con `ANON_BLOCKLIST` en el entorno de la terminal. Sin opciones revisa los archivos actuales (`--tree`); el hook `pre-push` suma los commits del push (`--range`) y usa la lista de `.env.local`; `--history` revisa todo, y es el modo del repo público.
   - Los binarios solo los lista, para revisarlos a ojo. No interpreta los escapes de YAML o JSON: eso lo hace el build, con el contenido actual.
6. Volver a revisar si la entrada se edita después de esa fecha: el build no detecta ediciones posteriores a `revisado`.

## Registro de revisiones

| Entrada | Revisado | Visto bueno | Notas |
| --- | --- | --- | --- |
| `plataforma-omnicanal-erp` | 2026-12-21 | Empleador, dic 2026 | Incluye diagrama y la entrada de `trayectoria.yaml` |
| `reporteria-financiera` | 2026-12-21 | Cliente, confirmado por Adrián el 2026-12-21 | Sin cifras del cliente ni del archivo de demostración; sin enlace a la app de producción |
