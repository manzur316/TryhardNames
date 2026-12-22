# Progreso y carga inicial · 22 de diciembre de 2026

## Lectura de misiones y nivel

En la cuadrícula de comunidad la contención del tamaño en línea y los márgenes automáticos reducían a cero el ancho del panel de progreso. Las pruebas aisladas del panel no incluían ese contenedor. Ahora el panel ocupa el ancho de la columna hasta su máximo de 1440 px. La insignia y los botones conservan su tamaño.

- A 390 px, comparar [antes](before-390.png) con el [editor corregido](level-390.png) y el [perfil con progreso compartido](public-390.png).
- Comprobar el [editor a 768 px](level-768.png) y a [1440 px](level-1440.png). Los anchos medidos en el editor fueron 288, 358, 720 y 1392 px para ventanas de 320, 390, 768 y 1440. En la vista pública se ocuparon 320, 390, 768 y 1440 px.
- La subida de nivel se perdió al recargar el progreso después de un guardado o de vincular una cuenta. El editor conserva en memoria el nivel confirmado del mismo Passport. Se descarta al cambiar de propietario o Passport. La insignia se anima 480 ms, con estado final inmediato al solicitar movimiento reducido. El aviso dura cinco segundos. No se conserva la tarjeta anterior.

Las capturas corresponden a Chrome aislado, datos de prueba y CSS compilada. La comprobación recorre la actualización del editor, la pérdida de consentimiento y el cambio de cuenta sin contactar a proveedores. El escenario de 75 a 100 XP solo existe en memoria.

## Medición reproducible del cliente

Desde la raíz, con Chrome y un módulo de Playwright Core disponible, ejecutar `npm.cmd run build`. Usar una etiqueta nueva y sustituir la ruta de ejemplo por la URL local de ese módulo.

```powershell
$pw = ([uri](Resolve-Path node_modules/passport-review/node_modules/playwright-core/index.mjs).Path).AbsoluteUri
node apps/web/tests/gaming-passport/progress-workspace.offline.mjs $pw node_modules/tn-level-review --built-css
node scripts/design/passport-performance-offline.mjs $pw review 3
```

Se comparó la compilación de `b3f4dba` con la de `86304b0`. El segundo comando escribe el informe en `node_modules/tn-performance-review/report.json`. Cada versión tuvo tres cargas por ruta y ancho con un contexto nuevo para cada muestra. Se usaron Chrome 159 en Windows, DPR 1, movimiento reducido, archivos locales, sin red, usuario invitado y sin ralentización de CPU. El tamaño suma los cuerpos de los archivos locales solicitados durante la carga. La cifra gzip es una estimación por archivo y excluye cabeceras.

| Ruta y ventana | Bytes iniciales antes → después | Bytes con gzip local | LCP mediano (ms) | CLS mediano | Clic hasta el temporizador tras el siguiente frame (ms) |
| --- | --- | --- | --- | --- | --- |
| Inicio 390 × 844 | 1 785 430 → 1 568 919 | 764 859 → 708 750 | 268 → 272 | 0 → 0 | 7,5 → 13,9 |
| Inicio 1440 × 900 | 1 785 430 → 1 568 919 | 764 859 → 708 750 | 324 → 288 | 0 → 0 | 13,4 → 9,5 |
| Passport 390 × 844 | 1 921 263 → 1 749 768 | 933 456 → 765 952 | 160 → 160 | 0 → 0,00017 | 4,9 → 4,9 |
| Passport 1440 × 900 | 1 921 263 → 1 749 768 | 933 456 → 765 952 | 216 → 220 | 0,00044 → 0,00044 | 4,9 → 4,5 |

La portada dejó de cargar 144 296 bytes de JS y 72 215 de CSS del editor. En Passport se conservó el original del retrato para exportación y pantallas de alta densidad y se usó el recurso de 240 px en el selector y a DPR 1. La primera prueba de carga diferida desplazaba los desplegables de la guía y alcanzó un CLS mediano de 0,03453 en móvil. Se corrigió la transición antes de publicar.

El resultado demuestra reducción de bytes. Las diferencias pequeñas en tiempos varían en ambas direcciones. El clic mide Generate again o Preview. Esta prueba no mide el INP de campo ni permite extrapolar los percentiles de usuarios reales. La compilación aislada carecía de conexión a Supabase. Mantener separada la comprobación de producción y contrastar el rendimiento de campo cuando haya datos.
