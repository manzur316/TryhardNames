# Share studio · exportaciones del propietario

[Boceto original](studio.png) · [Paisaje original](backdrop.png) · [Móvil](studio-390.png) · [Tableta](studio-768.png) · [Escritorio](studio-1440.png)

La composición del boceto se conserva en una sección desplegable del editor. Los controles de ventana y los logotipos imaginarios del boceto se descartan. El pie muestra el número de plataformas públicas proporcionado por el editor. La rosa de los vientos se dibuja en Canvas y enmarca el rango confirmado en las tarjetas de perfil y nivel. En los demás casos aparece una estrella neutral. El fondo original generado con ImageGen ocupa 142 262 bytes en WebP.

## Muestras locales con datos ficticios

| Archivo | Tamaño PNG | Uso |
| --- | --- | --- |
| [Perfil](sample-Wide.png) | 1200 × 630 | Horizontal |
| [Nivel](sample-Post.png) | 1080 × 1080 | Publicación |
| [Temporada](sample-Story.png) | 1080 × 1920 | Historia |

Las tarjetas manuales del dueño se componen y exportan en el dispositivo. La vista previa contiene la imagen que se descarga. Copiar, descargar y compartir requieren aceptar la divulgación de los detalles visibles y pulsar el botón correspondiente. Se advierte que la copia puede revelar progreso que no aparece en la página pública. Cambiar los datos representados, el formato o la tarjeta reinicia el consentimiento. No se modifican los permisos del perfil. El compositor depende del editor para verificar la publicación y seleccionar el alias guardado.

La vista previa automática de enlaces se gestiona por separado en la función del servidor, que comprueba la indexación y el identificador en cada petición. Los enlaces manuales apuntan a la página pública con el parámetro de atribución `?ref=passport`. El callback recibe solo el tipo de acción. En descargas se mide la solicitud de descarga, dado que la web no puede comprobar que el usuario guarde el archivo.

## Comprobaciones sin conexión

Desde la raíz, con las dependencias instaladas y Chrome local, ejecutar en PowerShell

```powershell
node --test apps/web/tests/gaming-passport/share-studio.test.js apps/api/tests/communityPreview.test.mjs
node apps/web/tests/gaming-passport/share-studio.browser.mjs ([uri](Resolve-Path node_modules/passport-review/node_modules/playwright-core/index.mjs).Path).AbsoluteUri
```

El script acepta como primer argumento la URL local del módulo Playwright Core disponible. Carga el componente directamente en una pestaña vacía sin servidor ni conectividad. Verifica las 15 combinaciones, dimensiones PNG, bloqueo de acciones, navegación de teclado, cambios de permiso, ausencia de progreso, alias largo, descarga real de los tres archivos, copia y envío simulados, cancelación y retirada del perfil. Las capturas de 390, 768 y 1440 px documentan el componente aislado. No comprueba la sesión conectada, el menú de compartir de un dispositivo físico ni la entrega a Discord o redes sociales.
