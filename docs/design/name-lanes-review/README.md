# Gamer Names y Roblox Names

Las dos portadas y las ocho categorías comparten una cabecera con selector de estilos. El generador aparece primero, con el nombre destacado, el favorito y la copia individual. El botón «Copy All» incluye el nombre destacado y los otros once resultados. Los colores siguen la categoría del catálogo. En ejemplos sin categoría identificada se muestra la familia del generador. Las listas editoriales de tendencias muestran las seis sugerencias de cada página, sin asignar cifras de popularidad.

Se conservaron las rutas, textos de las guías, títulos y descripciones SEO, enlaces canónicos, preguntas frecuentes y JSON-LD. La copia y los favoritos siguen usando los controles compartidos. Los cambios visuales del generador están acotados a estas rutas.

## Revisión local

[Escritorio](GamerNamesPage-1440.png) · [Tryhard](RobloxNamesTryhardPage-1440.png) · [Tableta clara](RobloxNamesFunnyPage-768.png) · [Móvil oscuro](RobloxNamesFunnyPage-390.png)

La comprobación sin conexión usa Chrome, React MemoryRouter y el catálogo local. Los estilos de la aplicación, DM Sans, Orbitron y el SVG de fondo se cargan en memoria. Las capturas aíslan la navegación y el contenido de cada ruta. No incluyen anuncios, breadcrumbs, widgets flotantes, sesión real ni servicios externos. El portapapeles y el almacenamiento se simulan en memoria.

- Se revisaron 1440, 1230, 1024, 768, 390 y 320 px en las diez rutas. Se comprobaron los títulos de resultados, el ancho del documento, la pestaña activa, el enlace canónico y las FAQ.
- Se comprobó la copia de los doce nombres en orden, marcar favorito, volver a generar y abrir respuestas en Gamer Names.
- Para repetir la comprobación, ejecutar `node docs/design/name-lanes-review/offline.mjs` desde la raíz con Chrome y Playwright Core disponibles. El script acepta como primer argumento una URL file: local del módulo Playwright Core. Las capturas se regeneran con resultados aleatorios.
- Pruebas unitarias aplicables en `apps/web` mediante `node --test tests/seo/feature-generator-card-alignment.test.js tests/auth/account-dashboard-v2.test.js`.

No se realizó despliegue ni comprobación de sesiones de producción.
