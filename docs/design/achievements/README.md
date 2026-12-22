# Insignias de logros · Gaming Passport

[Catálogo interactivo](../ranks/index.html?series=achievements) · [Vista a 160 px](check-160.png) · [Siluetas](check-48.png) · [Detalle a 24 px](check-24.png) · [Panel del propietario](panel-390.png)

Arte original de TryhardNames generado con ImageGen el 22 de diciembre de 2026. Los cuatro PNG transparentes de 1254 × 1254 se conservan en [source](source/). Se integra la versión compacta de 96 px en las vistas de jugador y la versión de 384 px en la exportación voluntaria de logros. El conjunto de cuatro iconos compactos pesa 18,2 KiB.

| Logro y ejemplo de tarjeta | Material y forma | Regla de entrega |
| --- | --- | --- |
| [Founder](badge-founder-Wide.png) | Corona de oro con gota turquesa | Confirmación independiente de la cuenta y el vínculo inmutable. Sin asignar |
| [Early adopter](badge-early_adopter-Wide.png) | Cometa de topacio y dos estelas de esmalte | Primeros cien participantes con verificación aceptada al sincronizar |
| [Collector](badge-collector-Wide.png) | Cofre de metal y amatistas | 500 XP de Passport acumulados |
| [Season](badge-season_2026-11-Wide.png) | Copa azul y asas de oro | Ocho registros diarios distintos en el mes UTC. La fecha identifica la edición |

Las tarjetas de ejemplo y la captura móvil usan datos exclusivos de las pruebas sin red. El servidor concede los logros. El cliente muestra solo las claves reconocidas, exige consentimiento para cada exportación y mantiene separadas las recompensas de la verificación de identidad. Un resumen de temporada o un puesto en el podio no conceden la copa. En el directorio solo aparecen los tres logros permanentes cuando el propietario comparte su progreso.

## Reproducción

Desde la raíz, ejecutar `node docs/design/ranks/build.mjs --achievements --check` para comprobar los originales y las dos escalas, la transparencia y los bordes. El mismo comando sin `--check` genera los WebP. Actualizar la biblioteca después de añadir los archivos al índice de Git.

`node docs/design/achievements/check.mjs` recibe como primer argumento la URL de archivo del módulo Playwright Core. En Chrome sin red comprueba 390, 768 y 1260 px sobre blanco y negro a 24, 32, 48, 96, 160 y 192 px. Las siluetas se distinguen sin color y no se cortan las puntas. El panel real del editor se revisa por separado con `progress-panel.offline.mjs`, y las imágenes compartibles se comprueban en [Share Studio](../share-review/README.md).
