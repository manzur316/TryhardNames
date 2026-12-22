# Favoritos y biografías

Las dos páginas comparten el encabezado angular, las tarjetas de resultados y las fuentes locales de la web. Los ejemplos de biografías conservan su texto y ya no muestran contadores aleatorios. El historial se guarda en el navegador. Favoritos distingue las cuentas del almacenamiento local, sin mostrar fechas de alta reconstruidas en este último caso. El desglose por categoría y origen está disponible en un desplegable.

## Revisión local

Chrome sin conexión, aplicación en memoria, contexto de favoritos y almacenamiento simulados. Las capturas muestran contenido de prueba, sin cabecera ni servicios. Se comprobaron anchos de 320, 390, 640, 720, 1024 y 1410 px. No se encontraron elementos fuera del borde derecho.

- Se verificaron la copia exacta, eliminación individual, búsqueda sin coincidencias, reinicio, categoría, confirmación de borrado y estado vacío de favoritos con seis registros ficticios.
- Se generaron cinco biografías y luego una con un alias ficticio. Se comprobaron la selección de estilo, la copia del resultado y seis elementos recientes.
- Las pruebas locales del modelo de inicio, SEO dinámico, tarjetas, panel de cuenta y repositorio de nombres guardados sumaron 39 casos aprobados. ESLint pasó en los componentes editados.

La revisión no incluye autenticación, sincronización remota, compartir en aplicaciones externas, importación o exportación de archivos ni comprobación en producción.
