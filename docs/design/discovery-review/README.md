# Discovery y clasificación · Revisión de interfaz

Comparación con [la auditoría inicial](../VISUAL_AUDIT.md) y [el boceto](../concepts/discovery.png). El directorio conservaba iniciales y superficies idénticas. La búsqueda empezaba a 396 px y la primera fila del ranking a 712 px en móvil. El botón flotante de favoritos cubría filas y controles.

## Decisiones visuales

- La brújula violeta y el paisaje son una ilustración original de ImageGen exportada en WebP de 1304 × 435, 76.696 bytes. El título, la navegación y los controles siguen siendo HTML. El menú horizontal aprovecha la navegación existente del sitio y deja más ancho a las tarjetas que la barra lateral del boceto.
- La escena elegida por el propietario, su marco y su avatar proceden de la proyección de descubrimiento. La miniatura local sustituye al fondo de tamaño completo. Si falta una imagen de confianza se muestra una inicial sobre un color derivado del identificador. Los nombres de proveedores acompañan a sus emblemas. Las imágenes de muestra pertenecen al catálogo de Passport.
- La clasificación conserva el orden que devuelve el servidor. Hay una insignia de podio para cada puesto 1, 2 o 3 con el número explícito. Dos primeros puestos reciben el mismo tratamiento y el tercero conserva el bronce. La comparación también admite la posición propia devuelta por el servidor cuando está en otra página o queda fuera de la búsqueda. [Revisión de los resultados individuales y los empates](../VISUAL_AUDIT.md#revisión-del-directorio-y-el-editor).
- Los controles siguen el tema del sistema. La cabecera conserva un fondo oscuro. Las tarjetas se elevan 3 px en 200 ms con puntero de escritorio. Con movimiento reducido quedan estáticas.

## Capturas

| Ruta | 390 × 844 | 768 × 1024 | 1440 × 900 |
| --- | --- | --- | --- |
| /players | [Móvil](players-390.png) | [Tableta](players-768.png) | [Escritorio](players-1440.png) |
| /leaderboards | [Móvil](leaderboards-390.png) | [Tableta](leaderboards-768.png) | [Escritorio](leaderboards-1440.png) |

[Prueba con alias de 64 caracteres](long-light.png). El nombre completo permanece en el enlace y se recorta visualmente con puntos suspensivos. En los seis anchos de prueba se comprueba que el documento no tenga desplazamiento horizontal y que se vean al menos dos filas completas de clasificación.

## Reproducir

- Desde la raíz, ejecutar `node --test apps/web/tests/gaming-passport/discovery.test.js`.
- Con Chrome y Playwright Core disponibles, ejecutar `node apps/web/tests/gaming-passport/discovery.browser.mjs`. Si Playwright está aislado, pasar como primer argumento la URL local de su módulo index.mjs. El script inicia Vite en localhost, intercepta las respuestas de Supabase y sobrescribe solo las imágenes de esta carpeta.
- Las miniaturas se regeneran con `node apps/web/scripts/generate-discovery-thumbnails.mjs`. La ilustración de la brújula se conserva aparte en `apps/web/public/passport/discovery-compass.webp`.

Los datos de prueba reproducen los seis jugadores ficticios de la auditoría inicial con distintas elecciones cosméticas. Las capturas prueban la interfaz local. La autenticación, el cálculo de posiciones, la privacidad del servidor, la carga de producción y las pruebas físicas requieren evidencia independiente.
