# Generador y colecciones · 22 de diciembre de 2026

Revisión de la compilación de [1a00426](https://github.com/manzur316/TryhardNames/commit/1a004263449e311f7f2a74634fffbe4728b279c9). Las capturas se hicieron en Chrome sin conexión, sin sesión, a escala 1. No contienen datos de usuarios.

## Portada

El nombre sigue siendo el elemento más grande. El control Filters queda al lado del marcador, con el número de filtros elegidos. El panel se abre dentro de la tarjeta y mantiene los controles de generar y copiar. Se conserva el acceso a Passport justo después del generador. Un solo explorador reúne juegos, estilos y herramientas.

| Estado | Evidencia |
| --- | --- |
| Entrada y Passport | [390 × 844](home-390.png) |
| Filtros abiertos | [390 × 844](filters-390.png) · [768 × 1024](filters-768.png) · [1440 × 900](filters-1440.png) |
| Tema claro | [390 × 844](filters-light-390.png) |
| Valorant Sweaty | [Selección](collection-390.png) · [Sugerencias adicionales](extras-390.png) |

A 320 × 740, un nombre corto en mayúsculas con dos símbolos podía ocupar dos líneas y desplazar el acceso a Passport. La corrección reserva espacio para letras anchas y limita el tamaño máximo en móviles pequeños. Se probó con ARC, WWW y MoonlightFox89. El panel cerrado deja visible la acción de Passport. Los selectores nativos funcionan con teclado. Se probaron cambios de juego y estilo, reinicio de filtros, grupos de diez, guardado de invitado y navegación entre colecciones.

## Cómo reproducir la medición

La comparación usa 10.000 llamadas consecutivas a `drawPicks(false, anterior)` con la misma semilla 12345, multiplicador 1664525 e incremento 1013904223 módulo 2³². El recuento ignora adornos, cifras y mayúsculas. La prueba de regresión vive en `apps/web/tests/home-generator.test.js`. La selección ponderada por el uso real de los filtros puede dar resultados diferentes.

| Comprobación | Antes, 51aff0f | Después, 1a00426 |
| --- | ---: | ---: |
| Bases distintas en 10.000 tiradas | 3.243 | 5.595 |
| Bases formadas por dos mitades idénticas | 59 | 0 |
| Bases distintas en los bloques principales de 85 rutas | 345 de 1.234 | 1.360 de 1.360 |
| Nombres idénticos en Valorant Sweaty y Fortnite Sweaty | 8 | 0 |

Las seis sugerencias adicionales por ruta aportan 510 nombres originales. El HTML de las 85 rutas incluye las 1.870 bases distintas. La colección coreana de League of Legends conserva su motor independiente. El muestreo mide variedad de texto. La disponibilidad de cada alias depende del juego.

Se ejecutaron `home-filters.offline.mjs`, `home-passport.offline.mjs`, `collection-remix.offline.mjs` y `passport-entry-metrics.offline.mjs` de `apps/web/tests` contra el paquete compilado. La prueba de métricas usa respuestas simuladas y comprueba GPC y DNT. Las cuentas y los perfiles creados se consultan por separado en `scripts/check-passport-growth.sql`. La secuencia de acciones se mide por pestaña durante un máximo de 30 minutos, con corte a medianoche UTC. Los eventos no identifican a personas ni determinan si se utilizó el mismo nombre en cada paso.
