# Estabilidad de TryHardNames · 22 de diciembre de 2026

El objetivo de esta revisión fue que un visitante pueda elegir un nombre, copiarlo, guardarlo y decidir qué comparte desde Gaming Passport. Se comparó la versión pública `1a00426` con la rama de producción `feature/passport-community`. La rama `main` seguía en `0c3936f` y tenía una implementación anterior. Se conservó la rama de producción con el despliegue automático desactivado. El cambio no crea rutas, entornos ni datos de ejemplo y no requiere migraciones.

## Registro de incidencias

| Ruta y pasos | Impacto observado | Resultado esperado y corrección | Verificación |
| --- | --- | --- | --- |
| Abrir `/roblox-names` y comparar los seis destacados con los ocho ejemplos | ShadowNinja y NeonGhost aparecían dos veces. Había 12 nombres distintos de 14. Entre las diez páginas de Roblox y Gamer había 97 de 140 | Cada tarjeta debe aportar un nombre distinto. Se eligieron 140 bases diferentes del catálogo central, sin solapamiento con las 85 colecciones ni con LoL coreano | Prueba en `home-generator.test.js` y comparación del HTML con React |
| Abrir cualquiera de las diez rutas con JavaScript pendiente, tocar Generate again y cambiar de estilo | El HTML pedía generar. Había una espera artificial y se podían repetir ejemplos en los resultados | El HTML entrega 12 sugerencias. React puede renovar el lote al arrancar. Cada nuevo lote excluye las propuestas editoriales y el lote inmediato anterior | `name-hubs.offline.mjs` en cuatro anchos, 26 nombres distintos por página con los ejemplos |
| Bloquear el portapapeles y probar Copy y Copy All | El fallo no daba una señal útil y se podía confundir el estado de un lote con otro | Se ofrece Retry al fallar y se borra el estado al renovar el lote | Denegación y reintento simulados, copia de una sugerencia y de las doce en orden |
| Guardar como invitado con el almacenamiento lleno y volver a leer la lista | Se podían perder selecciones o indicar que el guardado había persistido | Se conserva la lista en memoria y se avisa al usuario para que la exporte antes de salir. Un bloqueo de almacenamiento tampoco impide copiar por un fallo de analítica | Pruebas sin conexión con errores de almacenamiento |
| En favoritos, quitar durante el guardado, rechazar una eliminación, recargar la lista o cambiar de cuenta | Podían reaparecer nombres retirados, desaparecer elementos tras un rechazo o perderse cambios pendientes | Se ordenan las escrituras de cada nombre. Los rechazos restauran los elementos afectados y se ignoran respuestas de sesiones anteriores | Ocho casos en `favorites-provider.browser.mjs` con cuentas y respuestas simuladas |
| En `/gaming-passport`, volver a la pestaña después de retirar permisos en otra | La tarjeta y la vista previa podían conservar el rango previo | Se comprueban la publicación y los permisos actuales. La vista previa utiliza datos públicos. La tarjeta bloquea la exportación mientras comprueba y ante un error. Una publicación solo por enlace conserva la opción de compartir sin incluir automáticamente rango ni posición | Pruebas aisladas en `sharing-return.offline.mjs` y `public-preview.offline.mjs`, incluidas respuestas atrasadas y cancelación |

## Evidencia sin conexión

- Pasaron 247 pruebas de `npm.cmd test`, el lint de web y la compilación. `node scripts/check-site-links.mjs` comprobó 8.637 enlaces internos y 110 rutas alcanzables, sin errores. El estudio pasó `node scripts/design/check.mjs`.
- Se probaron diez rutas en Chrome a 320, 390, 768 y 1440 px, con navegación por categoría, teclado y persistencia de invitado al recargar. A 320 × 740 px se redujo la altura de la introducción para mantener visibles los botones del generador. Las capturas corresponden a la compilación local sin sesión.
- [320 px](roblox-320.png) · [390 px](roblox-390.png) · [768 px](roblox-768.png) · [1440 px](roblox-1440.png)
- La portada se revisó en 26 anchos y ambos temas. Pasaron los filtros, los lotes, los nombres de longitud extrema, las colecciones y la selección coreana. El [mismo cálculo con semilla fija](../generator-collections/README.md) dio 5.595 bases distintas en 10.000 generaciones sin contar adornos. La cifra mide el motor con esa semilla.
- Se ensayaron el alias voluntario, el regreso tras autenticación, la configuración de descubrimiento, la comparación pública, el progreso y la actualización de conexiones con respuestas aisladas. La prueba de eventos incluyó DNT y GPC. Las pruebas no usaron cuentas reales para provocar errores ni revocaron permisos.

## Verificación en producción

[Versión `3d4a7d1`](https://github.com/manzur316/TryhardNames/commit/3d4a7d1d02c0c4ff9d6de731051bcf88db06539a) · Vercel `tryhard-names-web` · `dpl_5MxyBHwzst59yRVeeFfY1c85gbPu`. Los dos dominios apuntaron a esta versión. Se comprobaron nueve rutas públicas, incluida la portada. El dominio sin www devolvió 308 hacia la misma ruta en www y la URL de destino respondió 200.

- El HTML y React coincidieron en las 140 tarjetas editoriales. [Roblox Names](https://www.tryhardnames.com/roblox-names) mostró 14 de 14 distintas y el generador ya venía poblado. Al denegar la copia en el navegador se vio el aviso.
- En Chrome con entrada táctil emulada a 320 y 390 px se probó copiar con portapapeles simulado, generar de nuevo, cambiar de categoría, guardar como invitado, recargar y quitar el favorito. El almacenamiento del navegador fue temporal.
- Las 85 colecciones conservaron las 1.870 bases en su HTML. Se cotejaron también las 22 de cada una de cinco colecciones con React, en Valorant, Fortnite, CS2, League of Legends y GTA RP.
- Se comprobaron en portada los filtros, los lotes de diez y la identidad de Passport a 390, 768 y 1440 px. Se abrió el editor sin sesión a 320, 390, 768 y 1440 px. Se descartó la sugerencia sin modificar el alias ni incluirlo en la URL.
- El perfil público autorizado apareció en la búsqueda por alias, el filtro Steam y el primer enlace de la clasificación. El directorio, el ranking y el perfil cargaron sin desbordamiento en los cuatro anchos. Se verificaron la URL canónica y la directiva de indexación, los datos ProfilePage y Person, robots.txt y los dos sitemaps. Esto comprueba que el perfil puede indexarse. Su aparición efectiva en Google requiere datos de Search Console.
- Las pruebas de navegador interceptaron los eventos de producto. La [consulta de métricas](../../scripts/check-passport-growth.sql) funcionó en la base existente. Distingue totales de acciones, recorrido ordenado y altas del sitio. Una apertura de Passport por sí sola no prueba una alta ni su atribución al generador.

## Seguimiento que requiere datos reales

| Momento o condición | Comprobación |
| --- | --- |
| Tras una autenticación o un cambio de permisos voluntario del propietario | Confirmar el regreso con sesión, la sincronización entre dispositivos y el cambio de visibilidad con la cuenta real. Si falla todo almacenamiento, exportar antes de recargar o cerrar la pestaña. |
| Cuando participe un segundo jugador real con permisos y cuando haya una subida de nivel natural | Corroborar posiciones relativas y cambios de nivel con actividad real. |
| Desde el 1 de enero de 2027 UTC | Revisar el primer cierre con actividad real y el archivo cuando haya dos meses cerrados. |
| 29 de diciembre de 2026 y 19 de enero de 2027 | Revisar Search Console a 7 y 28 días desde la petición de indexación, según disponibilidad de los informes. |
| 30 de diciembre de 2026 y 20 de enero de 2027 | Consultar los primeros 7 y 28 días UTC completos de métricas. Mantener como indeterminadas las tasas sin denominador. |
