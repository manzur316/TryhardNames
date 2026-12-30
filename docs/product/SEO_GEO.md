# TryhardNames: descubrimiento y referencias de IA

## Comprobaciones sin red

Desde la raíz, con las dependencias instaladas:

```powershell
npm.cmd test
npm.cmd run lint --prefix apps/web
npm.cmd run test:seo
npm.cmd run test:indexability --prefix apps/web
npm.cmd run build
npm.cmd run indexnow --prefix apps/web -- / /duo-name-generator /clan-name-generator
```

El último comando es una simulación. El build genera `apps/web/dist/llms.txt` a partir del HTML público prerenderizado, no de nombres de archivos ni perfiles. Verificar coincidencia con sitemap.xml y HTML, secciones de idiomas, rutas, JSON-LD y etiquetas robots mediante las pruebas de build. La entrada de Gaming Passport describe la guía anónima. No agregar el directorio, perfiles ni el sitemap dinámico de Passport al índice estático.

`llms.txt` es una ayuda opcional para el descubrimiento, no un permiso, una garantía de cita ni un sustituto de robots.txt. Las reglas generales permiten el rastreo. No se han modificado las preferencias de entrenamiento. Las pruebas sin red no observan el cortafuegos ni las visitas reales de proveedores.

## Cuando se autorice publicar

1. Revisar que el commit procede de la versión activa de www.tryhardnames.com y desplegar solo en el proyecto existente de producción. El idioma sigue dependiendo de la URL elegida por el usuario.
2. Si se va a usar IndexNow, configurar previamente `INDEXNOW_KEY` en el build de producción (sin prefijo VITE) y en el entorno de envío. Reutilizar la existente si la hay. Es una prueba de propiedad pública, no una clave de Bing Webmaster Tools. No guardarla en Git. El build sirve el archivo de prueba en la raíz y nunca notifica automáticamente.
3. Verificar en producción /robots.txt, /llms.txt, /sitemap.xml y las canónicas de las páginas modificadas. Revisar en Vercel si hay 403, 429 o desafíos para rastreadores auténticos. No omitir protecciones por el mero nombre del agente.
4. Solo tras comprobar la publicación y autorizar el envío, añadir `--send` antes de las rutas del comando de simulación. Indicar solo rutas públicas actualizadas, no archivos ni URL con parámetros. Se valida el archivo de prueba y se comprueba cada página antes de enviar el lote. La aceptación de la notificación no implica indexación. Ver [protocolo IndexNow](https://www.indexnow.org/documentation).

## Medición sin eventos adicionales

En GA4, filtrar **Fuente de la sesión** (no primera fuente del usuario) con esta expresión y desglosar **Sesiones** por **Página de destino** sin cadena de consulta. Excluir rutas privadas, perfiles y el espacio de trabajo de Passport.

```text
(?i)^(chatgpt(\.com)?|chat\.openai\.com|claude(\.ai)?|gemini(\.google\.com)?|copilot(\.microsoft\.com)?|perplexity|(www\.)?perplexity\.ai)$
```

Opcional: `npm.cmd run report:ai --prefix apps/web -- "RUTA_ABSOLUTA_AL_JSON"` resume un único informe agregado fuera del repositorio. No lee credenciales, no consulta GA4 ni procesa un CSV nativo. Entrada: arreglo JSON con `landingPage` (ruta sin parámetros), `sessionSource` (fuente exacta), `sessions` (entero positivo) y `analyticsStorage` (solo se admiten filas con `granted` acreditado para el agregado). Este último es un requisito adicional del importador, no un campo que deba inferirse de la exportación estándar. Sin esa evidencia usar únicamente el informe agregado en GA4. No incluir identificadores, búsquedas ni enlaces completos.

Comparar periodos equivalentes antes y después. Las fuentes pueden faltar o estar etiquetadas manualmente. No atribuir Google o Bing genéricos a una IA ni sumar citas de Bing AI Performance como si fueran sesiones. Comparar también clics, impresiones y CTR por página e idioma en Search Console.
