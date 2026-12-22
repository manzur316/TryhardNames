# TryhardNames · Capturas de producción

Comprobación del 22 de diciembre de 2026. El proyecto de Vercel `tryhard-names-web` sirvió el commit [4d0d229](https://github.com/manzur316/TryhardNames/commit/4d0d229eef9559dd33b9c5c48aa001b30d0fa2fe) en el dominio principal y en www. Las imágenes proceden de Chrome con una sesión anónima nueva. El navegador bloqueó el tráfico externo, la analítica y las escrituras. El script [verify-production.mjs](../../../scripts/design/verify-production.mjs) conserva la comprobación reproducible.

| Superficie | Escritorio | Tableta | Móvil |
| --- | --- | --- | --- |
| Generador, Explore y selección | [1586](home-1586.png) | [768](home-768.png) | [390](home-390.png) |
| Gaming Passport sin sesión | [1586](passport-1586.png) | [768](passport-768.png) | [390](passport-390.png) |

El inicio conserva los tres bloques separados de las referencias. El generador tiene botones y opciones interactivas. Explore reúne 19 destinos con dos ilustraciones transparentes, cuatro utilidades, cinco juegos y seis estilos. El módulo de nombres ofrece una selección editorial mientras no haya datos de copias. En móvil las tarjetas se apilan y las utilidades ocupan dos columnas.

En cada ancho se probaron inicio, Gaming Passport, Stylish Text, Nickname Symbols y Fortnite Tryhard con HTTP 200, canónica esperada, sin desbordamiento de página ni errores de ejecución. Se generaron diez nombres y se abrió el editor desde Identity Kit. También se hizo una lectura independiente del perfil público existente, sin guardar datos del jugador en las capturas.

[Comprobación del sitemap](check.json) mediante una solicitud espaciada por URL. Las 110 direcciones sirvieron HTML inicial, la canónica correspondiente, la nueva navegación y un único paquete principal compartido. La ruta de clanes y el dominio raíz redirigieron permanentemente. Las comprobaciones de entrega no determinan qué URL indexa Google.
