# Inicio y barrido visual · 22 de diciembre de 2026

[Inicio en escritorio](home-sections-1586.png) · [Inicio en móvil](home-sections-390.png) · [Rutas renderizadas](routes.json)

El propietario entregó tres referencias para distintas secciones del inicio. El nuevo generador utiliza DM Sans, el nombre en Orbitron y guardado de favoritos. Explore sustituye los paneles de herramientas y juegos. Gaming Passport y el acceso directo al campo de alias utilizan dos ilustraciones de cristal originales de ImageGen. Las versiones WebP con canal alfa pesan 58 986 y 50 386 bytes. Las curvas, recortes, resplandores y fondos se dibujan con SVG y CSS. Los originales se conservan fuera del paquete web.

Los ocho nombres de la selección ya existían en el producto. La etiqueta de tendencia aparece al recibir al menos un nombre con tres copias registradas en la ventana de 24 horas. Un fallo o falta de datos deja la selección editorial disponible. Las tarjetas mantienen texto seleccionable y botones reales.

Se comprobó la compilación en Chrome con todas las solicitudes interceptadas en memoria. No hay un servidor ni cuentas de ensayo. Los datos públicos de los 110 enlaces del sitemap y las rutas adicionales se recorrieron a 390 y 1440 px. El inicio se revisó también a 320, 768 y 1586 px. El registro de 237 combinaciones incluye encabezados, desbordamiento horizontal y errores de JavaScript. Las acciones cubren copiar, cambiar números, generar diez nombres y comprobar el menú de Stylish Text. Los carruseles horizontales se evalúan por su contenedor desplazable.

Se corrigió una clase compartida entre la cabecera y Stylish Text y se evitó que el marcador flotante cubriera el inicio. Se conservó el acceso por la barra de navegación. También se comprobó el flujo desde el inicio hasta el campo de alias, el cierre del menú con Escape, la creación y eliminación de un favorito y el cambio de tema en cinco anchos. Se retiró la transición de fondo que dejaba el texto oscuro sobre el fondo anterior durante el cambio. [Tema claro de escritorio](light-1440.png) · [Tema claro de móvil](light-390.png). Para repetir estos pasos se usa la opción `--interactions`.

La revisión offline no acredita sesiones reales, rendimiento en campo ni publicación.

Para reproducir después de compilar, ejecutar `node scripts/design/site-offline.mjs <URL-del-módulo-playwright-core> --all` con Chrome instalado. El repositorio no requiere Playwright para la compilación normal.
