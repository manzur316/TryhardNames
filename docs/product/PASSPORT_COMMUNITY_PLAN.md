# Gaming Passport · Plan de comunidad y crecimiento

Revisión del 22 de diciembre de 2026 sobre la copia local basada en `0c3936f`. Las fases de este documento corresponden a la sesión de producto. Los hitos RM del repositorio conservan su numeración.

**Retomar aquí** — Únicamente producción existente por decisión del propietario. Sin bases adicionales, workers de prueba, previews, staging ni datos ficticios. No ejecutar scripts de fixtures en producción. Separar en cada entrega la verificación sin conexión y la observación del servicio publicado. Revisar disparadores automáticos antes de enviar commits.

### Registro de entrega

**Estado actual · 22 de diciembre de 2026** · Verificado en producción. El [inicio](https://www.tryhardnames.com/) y las demás rutas muestran una pestaña directa a Gaming Passport, abreviada como Passport en pantallas estrechas. Se trazó el logotipo del propietario en SVG para la cabecera, el pie y el favicon. El banner bajo el generador usa la ilustración de comunidad, el retrato Moonlit de 240 px, el marco Cyber y los cuatro emblemas de plataformas compatibles. La indicación de vista previa distingue la ilustración de las verificaciones reales. [Capturas sin sesión](../design/ART_DIRECTION.md#marca-y-acceso-desde-el-inicio).

**Del generador al editor** · El nombre cambia en la tarjeta al regenerar o activar números y símbolos. Open Passport lo lleva al editor en la misma pestaña sin incluirlo en la URL. La sugerencia se consume una vez. Dismiss conserva el alias y Use this alias cambia solo el borrador. Se comprobó el flujo de invitado en producción sin guardar. Las pruebas aisladas cubrieron cambio de cuenta, sesión simulada, entrada no válida, 64 caracteres y el acceso desde Stylish Text. La pestaña directa entra sin sugerencia. Discover players abre el directorio.

**Visibilidad y enlaces** · La lectura del editor del propietario mostró activas las dos preferencias después de la migración. El nuevo cliente solo envía la opción editada, actualiza la lectura al volver y pide confirmación antes de retirar la ficha. Recargar pestañas antiguas. Se conservaron el perfil público, la posición, la decisión de mantener el progreso privado y la ausencia de actividad social. No se probaron bajas con datos de usuarios. El HTML y la imagen de los enlaces se verificaron en producción. El PNG de 1200 × 630 pesó 544 442 bytes, con noindex, private y no-store. Su comparación en RGB reducido a 120 × 63 coincidió con el render local. No se publicó en Discord ni se verificó su caché. Los alias muy largos pueden verse pequeños en miniatura. Se usa el identificador público cuando falta algún carácter en la fuente.

**Control de calidad** · La primera composición móvil situaba los botones después de la tarjeta. Se adelantaron y se redujo espacio vertical en pantallas bajas. Chrome sin red cubrió 26 anchos entre 320 y 1920 px, los dos temas, el foco por teclado y movimiento reducido. Se volvieron a comprobar los dos botones en producción a 320 × 740, 390 × 844, 390 × 973, 768 × 1024, 1280 × 720, 1366 × 768, 1440 × 900 y 1536 × 864. El directorio, el perfil, la clasificación y el archivo de temporadas funcionaron sin desbordamiento a 390, 768 y 1440 px. El HTML del inicio ya contiene el enlace al Passport. Las comprobaciones de las 110 páginas alcanzaron 8558 enlaces internos sin errores. Comprobar la conversión con participación orgánica, separando el efecto de la promoción de la mera disponibilidad técnica.

**Comprobación anterior de los QR · 22 de diciembre de 2026** · Verificado en producción en los dos dominios. En la sesión del propietario se renderizaron tres vistas previas con el enlace de su perfil publicado, sin rango privado ni consentimiento de difusión activo. Se comprobó la resolución natural de las imágenes, el botón de descarga deshabilitado y el regreso a la vista sin código. No se pulsó descargar, copiar ni compartir en la cuenta real. Se conservan los permisos independientes. Los tres PNG de entrega se generaron en memoria sin red con la misma función y solo datos públicos. No se guardan en Git.

**Tarjetas · 22 de diciembre de 2026** · [Share studio con QR opcional](https://github.com/manzur316/TryhardNames/commit/b9e03ab880079cfe51ea35ddd746001f0eb4708c) genera el código en el dispositivo. Solo contiene la dirección del Passport con la referencia de difusión. La dirección se imprime completa. El perfil omite el rango privado por defecto. El propietario puede incluirlo en la exportación sin modificar la visibilidad del perfil. Cambiar la imagen reinicia la confirmación. El código y la opción de rango privado aparecen desmarcados al empezar. La biblioteca de QR se carga al usarla. Se mantiene la comprobación independiente de indexación en la imagen de Discord.

**Pruebas de difusión** · En Chrome sin red pasaron 48 combinaciones de contenido y formato con y sin QR, cuatro anchos de 320 a 1440 px y 19 descargas. Se simuló la cancelación del menú de compartir. Se separó la brújula del título en el PNG cuadrado. Un lector local independiente recuperó el destino de los 12 PNG con código de la prueba, 12 imágenes de límite con alias de 64 caracteres e identificador de 32 y tres exportaciones privadas de la identidad pública autorizada. La comprobación de escaneo se hizo sobre el archivo original. Quedan sin comprobar la compresión y las cachés de plataformas externas. Ninguna imagen se publicó en redes.

**Archivo · 22 de diciembre de 2026** · [Archivo de temporadas en producción](https://github.com/manzur316/TryhardNames/commit/b4698300252b74792ad237ad80a4dd9603f7e8ed) en ambos dominios. En [Season archive](https://www.tryhardnames.com/leaderboards?board=archive) se podrán recorrer los cierres UTC. El servidor y Chrome mostraron el estado sin cierres, una fecha futura y una fecha inválida correctamente a 390, 768 y 1440 px. Se comprobó la navegación a la temporada activa y el regreso al ranking de conexiones. No hubo errores de página ni desbordamiento. Se repitieron la búsqueda por alias y plataforma, ocho peticiones filtradas, las tres vistas públicas y los controles de sitemap, canónicas, PNG, 301 y 404. No se cambió ninguna preferencia.

**Instalación de temporadas** · `9c53d6e` actualizó el cierre y la elegibilidad, `d2855c1` incorporó la navegación y `b469830` actualizó las misiones y el historial de Passport. El ensayo en Supabase con identificador `81d666c20cae70b3aa6a1dfa7377fd00bbad29c4758af90d226e461077e466f2` revirtió el cambio antes de instalar la versión gestionada `20261222053711 community_season_archive`. El historial contiene 16 versiones. Se comprobaron tres disparadores diferidos, RLS en las tablas privadas y la restricción de ejecución de las funciones internas. La consulta de [observación de casos reales](../../scripts/check-passport-observations.sql) devolvió seis comprobaciones de consistencia favorables. Hay un jugador elegible con ambos permisos. No se observó un segundo jugador, empate, denuncia, seguimiento recíproco, reto, historial de dos fechas ni cierre. Las comprobaciones sin casos presentes no validan esos flujos. Los avisos de Supabase incluyen protección de contraseñas filtradas desactivada y 13 evaluaciones de políticas de autenticación. Las tablas privadas sin políticas permanecen cerradas a clientes. No se amplían permisos para silenciar avisos.

**Entrega anterior · 22 de diciembre de 2026** · [Comunidad publicada](https://github.com/manzur316/TryhardNames/commit/23351b743ddd82c7b769d116dfe802f62c4b2c04) y comprobada en `www.tryhardnames.com` y el dominio raíz. Las lecturas anónimas de Players, Leaderboards y del perfil autorizado se comprobaron en 390, 768 y 1440 px sin errores ni desbordamientos. Se corrigió la rotura de la etiqueta de plataformas en móvil y la aparición inicial de resultados sin filtrar. Ocho consultas de filtros y paginación devolvieron el HTML esperado en producción. Se verificaron dos cambios de consentimiento desde el editor autenticado y el primer registro de posición. Google procesó el sitemap de tres páginas y aceptó la solicitud de indexación de cada una. La inspección inicial todavía no las mostraba en el índice.

**Bloqueado por dependencias externas · verificación final** · El último control agregado de las 17 versiones mantuvo las seis comprobaciones de integridad favorables y un único caso de los 18 observables, un perfil con los dos permisos activos. Tras las entregas de comunidad, temporadas y tarjetas sigue faltando actividad de otros participantes y tiempo transcurrido. No hay altas de prueba, envíos externos ni tareas programadas nuevas. Los casos pendientes de cada fase se detallan más abajo.

**Siguiente verificación** · Para el segundo jugador y los flujos sociales hacen falta participantes reales con permisos activos. Las temporadas necesitan actividad en más de un día y un cierre UTC. Repetir la consulta agregada cuando haya participación. Comprobar el primer cierre tras el 1 de enero de 2027 UTC, los puestos de quienes hayan participado y el cambio de mes al existir dos cierres. Comparar los 7 y 28 días de Search Console a partir del 29 de diciembre de 2026 y del 19 de enero de 2027, respectivamente, teniendo en cuenta el retraso de los informes. Mantener intactos los permisos del propietario. La adjudicación de Founder se verificó en el editor y no modificó el XP. Las opciones de difusión y participación social son independientes del directorio. No se enviaron mensajes ni se compartieron tarjetas.

Los registros siguientes describen pasos anteriores y su evidencia. La tabla de entregas identifica las versiones vigentes y el punto de reversión.

**Verificado en producción · base de datos** · Se aplicó en TryhardNames la versión gestionada `20261222050558 passport_community_and_privacy` de `58eccb0`. Los ocho archivos de diciembre quedaron en un solo cambio atómico con el identificador de ensayo `e061e013a3df06e208ddae20b9a51274939748a7189b7d56a0ea73fd4ae5924c`. Se verificaron las 14 versiones, cero participantes iniciales, la separación de permisos de actualización para los proveedores y RLS en todas las tablas privadas. Los usuarios no pueden adjudicar Founder. Se preservó la lectura de los cuatro vínculos públicos existentes. La migración de seguimiento `20261222050852 saved_names_owner_sync_and_lookup_keys` de `c8adb45` pasó por el mismo ensayo y llevó el historial a 15 versiones. La instalación original no tenía tabla de favoritos. Las pestañas antiguas no pueden enviar automáticamente los favoritos de invitado al nuevo servicio. Se añadieron claves para las temporadas y los desafíos. Los avisos de protección de contraseñas filtradas y de ejecución de políticas antiguas permanecen en la misma cantidad que antes de las migraciones.

**Activación web** · Se habilitó la configuración de comunidad y se regeneraron las rutas y robots. Pasaron 223 pruebas web, 109 de API, 123 de Passport, 92 de acceso, 181 de SEO, 9 de indexabilidad, lint, build con 5 pruebas y 29 solicitudes integradas simuladas. Los conjuntos se solapan. Las 110 canónicas son alcanzables y se comprobaron 8.446 enlaces. La comprobación posterior está registrada en la tabla de entregas.

**Validado en entorno conectado** · Tras `3b17c12` se renovó OAuth del servidor MCP limitado a TryhardNames. Se comprobaron las 13 versiones y las tablas. Faltaba la recepción de denuncias y el primer ensayo detectó que la pertenencia de postgres al rol de actualización solo concedía administración. Se corrigieron ambos problemas. El segundo ensayo ejecutó los ocho archivos juntos, verificó permisos y controles de sesión, las 14 consultas de directorio y clasificación sin participantes, misiones, recompensas y el nuevo historial. Terminó con la reversión prevista Z0002. Se verificó que el historial y el esquema permanecieron intactos. Pasaron 5 pruebas del generador y el análisis de 155 sentencias, 18 funciones SQL, 19 PL/pgSQL y tres bloques de control. Este ensayo precedió a las dos migraciones gestionadas.

**Verificado en producción el 22 de diciembre de 2026** · Rediseño y guía de Passport en [4d0d229](https://github.com/manzur316/TryhardNames/commit/4d0d229eef9559dd33b9c5c48aa001b30d0fa2fe), rama `feature/passport-community`. Vercel confirmó el destino `production` de `tryhard-names-web`, versión `dpl_853do7CSWrGvMAHTokFKi9dui699`, tanto para www como para el dominio raíz. La versión visual anterior recuperable es `dpl_ACuPzUu1SZBBjU7HyJzbWe6zhbNr`. No se ha fusionado main. No generar otros despliegues automáticos. [Capturas y comprobaciones](../design/production-4d0d229/).

- Las 110 páginas del sitemap devolvieron 200, navegación nueva, canónica propia y HTML inicial. Chrome validó cinco rutas en 390, 768 y 1586 px. En el perfil público existente la lectura de Supabase respondió 200 y se mostraron las cuatro conexiones sin controles de edición ni desbordamientos en 390, 768 y 1440 px. No se usó una sesión autenticada.
- La versión pública mantiene la lectura original de perfiles. En esa entrega aún faltaban las RPC de las fases 1 a 7. En una compilación sin red se activaron sus rutas, se probaron 29 peticiones de la API con respuestas RPC simuladas, las 110 canónicas, los 8.446 enlaces internos y las suites de build, web e indexabilidad. Después se restauró y recompiló la configuración publicada.
- Tras registrar la evidencia de producción en `b3f8434`, se integraron las cuatro [insignias originales de logros](../design/achievements/README.md). Se validaron localmente 36 combinaciones del catálogo, el panel móvil, 24 combinaciones de tarjetas y siete descargas PNG sin enviar contenido a terceros. La biblioteca contiene ahora 104 archivos. Las insignias se publicarán con las funciones de comunidad, después de validar las reglas en Supabase. No se asignó Founder ni se modificaron perfiles.

- Entrega visual separada de las dependencias de Supabase. La base publicada `a212888` y `0c3936f` difieren solo en documentación. El paquete de esta entrega usa `communityEnabled = false`. Conserva la lectura pública anterior, el flujo de publicación actual, un solo punto de entrada de API, los dos trabajos programados y el centro de nombres en `/leaderboards` sin indexación. Las tarjetas del inicio muestran una selección editorial. No se anuncian tablas, sitemaps ni servicios que necesiten las migraciones.
- Tras `c50c48e` la variante visual pasó 222 pruebas web, 109 de API, 123 de Passport, 89 de acceso, 181 de SEO, 9 de indexabilidad, lint, build y 5 comprobaciones del HTML. El grafo de 8.004 enlaces alcanzó las 110 canónicas. Chrome sin red comprobó 235 combinaciones sin incidencias, incluido el traslado opcional del alias desde Stylish Text. Las suites comparten pruebas.

- Rama local `feature/passport-community` desde `0c3936f`. Dirección de arte y ocho skills en `ebfed15`. Directorio, SEO y clasificaciones iniciales en `a5edafd`.
- Fases 1 a 3 implementadas localmente. La comprobación SQL previa a la decisión de entorno único cubrió permisos, visibilidad, empate, revocación y sitemap con más de 1000 perfiles en una transacción revertida. Sin datos de prueba en el servicio. Nueva dirección visual en [Discovery](../design/discovery-review/), [Passport](../design/passport-review/) y [rangos](../design/ranks/).
- Se revisaron los cinco motivos de exclusión en Search Console y las consultas y páginas principales a 90 días. Los dos hosts de clan-name-generator terminaban en 404. Se preparó una redirección a gamer-names. El 404 de un archivo JS con línea y columna no corresponde a una página. No publicar aquí consultas privadas ni identificadores de cuenta.
- La rama de GitHub [feature/passport-community](https://github.com/manzur316/TryhardNames/tree/feature/passport-community) quedó sincronizada en `d911425` sin activar publicación automática. Se comprobó que main seguía en `0c3936f` y que los identificadores de despliegue de Vercel seguían iguales. Nuevo ajuste de contraste al cambiar tema y verificación de los accesos rápidos, favoritos, cambios de tema y edición de alias en cinco anchos.
- Las fases 4 a 7 están integradas en el código. Ver [reglas y operación](PASSPORT_PROGRESS.md) y [barrido visual](../design/site-review/README.md).
- En `39ebb7a` se verificaron los dos temas y la navegación por teclado. En `8bb4d21` se agregó historial privado por posición. Pasaron las pruebas de interfaz del historial y la revocación visual en 320, 390, 768 y 1440 px. El analizador de PostgreSQL aceptó 145 sentencias, 17 funciones SQL, 18 funciones PL/pgSQL y tres bloques de control. Los análisis no ejecutan la base.
- Se revisaron los enlaces internos sobre el paquete completo con `node scripts/check-site-links.mjs`. Las 110 páginas del sitemap principal tienen HTML inicial, una canónica única y un recorrido desde el inicio. Se corrigieron cinco enlaces indirectos. La guía de Gaming Passport se renderiza sin el editor. Las pruebas del paquete en `node scripts/check-community-build.mjs` interceptan las RPC en memoria y comprueban HTML, metadatos, PNG, privacidad, sitemap dividido, estados HTTP y HEAD. No equivalen a comprobar la red ni las cabeceras finales de Vercel.
- Se verificó el proyecto TryhardNames, rama principal de producción, mediante consultas de lectura en el panel. Hay 13 versiones registradas hasta `20261016071741`. Inicialmente el conector y la CLI no tenían acceso a esa organización. El navegador no permitió abrir el texto local de las migraciones. Esta comprobación no cambió la base.
- Plan previo a la recuperación del acceso a Supabase. Revisar el destino y la validación reversible del esquema, confirmar sus resultados, aplicar las ocho migraciones de diciembre y verificar permisos. Seguir el [procedimiento de activación](PASSPORT_PROGRESS.md), publicar únicamente en `tryhard-names-web` y comprobar el dominio real, las preferencias voluntarias y Search Console. Evitar la tarea de GitHub que levanta una base temporal.

## Inventario de las nueve mejoras

| Mejora | Estado en producción | Seguimiento pendiente |
| --- | --- | --- |
| Sitemap dinámico | Google lo procesó y detectó las tres URL elegibles | Probar partición real cuando existan más de 1.000 perfiles con permiso |
| HTML inicial | Comprobados perfil solo por enlace, perfil autorizado, directorio, ranking y 404 | Confirmar retirada ante la primera baja voluntaria |
| Títulos y descripciones | Canónica y metadatos personalizados comprobados antes y después de cargar la interfaz | Revisar un perfil sin biografía cuando exista |
| Buscador | Alias, @usuario, Steam, con y sin resultados | Validar la segunda página cuando haya suficientes jugadores |
| Directorio | Alta voluntaria y acceso al perfil desde escritorio, tableta y móvil | Comprobar la siguiente baja voluntaria |
| ProfilePage y Person | JSON-LD correcto para el perfil con permiso y ausente inicialmente | Comprobar retirada ante una revocación real |
| Vista previa en Discord | Imagen personalizada de 1.200 × 630 y metadatos Open Graph y Twitter. Antes del permiso la imagen devolvía 404 | Comprobar la caché externa si el usuario decide compartir la URL |
| Visibilidad individual | Comprobados estado inicial y ambos permisos activos. Se guardó también el estado intermedio de solo directorio | Completar la matriz con otra elección voluntaria. No cambiar los permisos de un jugador para probarla |
| Perfiles vacíos y spam | Se comprobaron directorio vacío, autenticación, RLS y roles de moderación | Observar la primera denuncia real sin crear incidencias ficticias |

## Fases 1 a 3 · Primera entrega

### 1. Player Discovery

- [x] Menú Community → Discover Players, enlaces en pie de página y directorio `/players` ordenado por incorporación.
- [x] Búsqueda por alias o identificador de Passport, filtros de osu!, Roblox, Steam y Bungie, 24 resultados por página.
- [ ] Probar con más de 24 perfiles. Comprobar que una cuenta revocada, oculta o privada deja de aportar datos. Verificar que se puede denunciar un perfil y que una suspensión lo retira.
- [x] Se añadieron límites en la base y una consulta que pagina antes de preparar los datos gráficos. Monitorizar latencia durante el uso real.

### 2. Passport SEO

- [x] HTML, canonical, metadatos, datos estructurados y sitemap en [la función de comunidad](../../apps/api/src/services/communityPage.mjs), mediante el punto de entrada existente de la API.
- [x] Dos permisos independientes en Gaming Passport → Public profile → Discovery. Ambos empiezan desactivados, incluso para perfiles ya publicados.
- [ ] Se verificaron el estado inicial y ambos permisos activos. También se guardó el estado de solo directorio. Falta verificar todas las salidas del estado intermedio y el permiso exclusivo de buscadores con elecciones reales.

| Directorio | Buscadores | Directorio y ranking | URL individual en sitemap e indexación permitida |
| --- | --- | --- | --- |
| Desactivado | Desactivado | Ausente | No |
| Activado | Desactivado | Presente | No |
| Desactivado | Activado | Ausente | Sí |
| Activado | Activado | Presente | Sí |

Con ambos permisos desactivados el enlace público sigue funcionando. Las páginas del directorio pueden mostrar el alias en buscadores aunque la URL individual tenga noindex. La interfaz comunica la diferencia antes de aceptar. Al despublicar, comprobar HTTP 404, retirada del sitemap y del directorio, y permisos desactivados al volver a publicar.

- [x] Se comprobó localmente la tarjeta dinámica de Discord y la retirada de sus datos al revocar la autorización. Las copias externas pueden demorar su actualización.
- [x] Revisadas las cinco causas de exclusión de Search Console, los dos sitemaps históricos y las páginas rastreadas. El sitemap estático actual contiene 110 enlaces.
- [ ] Se revisaron los sitemaps y se inspeccionaron `/players`, `/leaderboards` y `/id/thetryhardnames` con permiso explícito. Queda comparar consultas, impresiones, clics y páginas de destino a los 7 y 28 días. La inclusión en Google depende del buscador.

### 3. Leaderboards

- [x] `/leaderboards` muestra la posición global y la personal. Cada plataforma verificada visible cuenta una vez. Con 4, 4 y 3 plataformas los puestos son 1, 1 y 3. El filtro conserva el puesto global.
- [ ] La posición personal funcionó con sesión real. Probar empates, duplicados, revocaciones, cuenta fuera de la primera página y usuarios sin participación. Confirmar que solo se muestra información publicada.
- [x] Se documentó el podio compartido y el historial de posición global en [progreso](PASSPORT_PROGRESS.md). El editor solo compara puestos de dos fechas observadas. Se registró el primer día con sesión real. Queda verificar el cambio entre dos fechas.

- [x] El archivo permite elegir el mes y conserva el puesto de cierre. La consulta de seguidos requiere un perfil listado con participación social. El cambio de fecha UTC actualiza las misiones sin efectuar registros diarios. Se comprobó el selector con dos meses en memoria. Falta la lectura de puestos reales tras el cierre.

### Evidencia y salida a producción

La rama `feature/passport-community` contiene los cambios. No se hizo merge en main ni se activaron los disparadores de entornos temporales. Las versiones corresponden al único proyecto web de producción, con la función de API y los cron existentes.

| Entrega | Commit | Resultado |
| --- | --- | --- |
| Visual y SEO estático | `4d0d229` | Primera publicación visual antes de las RPC |
| Ilustraciones | `3b17c12` | Cuatro insignias, 104 recursos en la biblioteca |
| Migraciones | `58eccb0`, `c8adb45` | Dos paquetes gestionados después del ensayo con reversión. Historial de 15 versiones |
| Comunidad | `3cc644c` | `dpl_67wfX13MuMtAMx2GVuKeGkUCrbWy` · Preferencias reales, directorio, ranking, SEO, XP e insignias comprobados |
| Resultado único | `a62de6c` | `dpl_2Qip2RNefTw3yKBz6NQauzm4yZGH` · Corrección de texto en móvil y comparación disponible solo cuando hay dos jugadores visibles |
| Código y filtros de servidor | `2e20529`, `23351b7` | `dpl_BZRm3HxwRRRcP4Y4L1XwrM73nNFq` · El servidor y el cliente usan los mismos filtros y unidades de puntuación |
| Archivo y elegibilidad | `9c53d6e`, `d2855c1`, `b469830` | `dpl_9ZUhi2XHBiNshB7PsCVZ6zS6gzbf` · Selector de mes, historial enlazado y actualización al cambiar de día |
| Tarjetas con QR opcional | `b9e03ab` | `dpl_AVVPfAdHzRpK7G4Q3bu2VjZdrH5P` · Enlace directo y control de rango privado, sin cambios en Supabase |
| Privacidad del directorio | `af2dd33`, `2a4868c` | Supabase `20261222141716` · 81 combinaciones y seis rechazos, sin cambiar preferencias |
| Tarjeta pública, marca y acceso al Passport | `34a0bc3`, `90a2559`, `506d6f6`, `8ddcc3a`, `db6660b` | `dpl_D558uUekxggxJXhUMNuDcj7uJpDg` · SVG, consentimiento independiente, vista previa para redes y sugerencia de alias |
| Pantallas de poca altura | `c844db2` | `dpl_4x1EqfTd5jFReneD2fsrfV1tYMhD` · Verificado en ambos dominios. Los enlaces caben en el primer pantallazo en las ocho medidas comprobadas |

Últimas pruebas sin conexión, con solapamiento entre conjuntos. Web 232, API 116, Passport 123, autenticación 92, SEO 181, indexabilidad 9, compilación 5, generadores de SQL 12 y solicitudes de integración 35. Pasaron lint de web y API. Chrome validó 237 combinaciones de página y ancho con el portapapeles simulado y otras 28 de directorio, clasificación y archivo en memoria. El panel de progreso pasó en 320, 390, 768 y 1440 px, incluido el acceso por teclado a una temporada con puesto. Los registros sintéticos no se envían al servicio.

En producción se recorrieron las 110 canónicas estáticas y las tres rutas de comunidad. Se verificaron 200, 301, 404, cabeceras privadas sin caché, búsquedas filtradas sin indexación y el PNG. Los estados 429 y 503 se comprobaron sin red. No inducir errores, carga o sanciones en el servicio. Para revertir el ajuste de altura se conserva `db6660b`. Para una incidencia general de la entrega se conserva `b9e03ab`, compatible con la nueva RPC aunque ese cliente puede sobrescribir la segunda preferencia desde otra pestaña. Conservar las cuatro migraciones gestionadas y aplicar correcciones incrementales. Evitar versiones que ignoren el consentimiento.

## Fases 4 a 7 · Desplegadas, con validación conectada parcial

| Fase | Alcance | Criterio de cierre |
| --- | --- | --- |
| 4. Progresión | Passport XP, niveles, rangos, insignias de fundador y primeros miembros, marcos y fondos. | Definir valores y reglas antes de construir. Registrar eventos únicos en servidor, impedir duplicados por revinculación y probar recompensas sin venta de posiciones. |
| 5. Comunidad | Seguir, dejar de seguir, comparar perfiles, actividad, notificaciones, bloqueo y reportes. | Probar privacidad entre cuentas, bloqueos y bajas. Incorporar rankings de seguidos y popularidad cuando haya datos suficientes. |
| 6. Temporadas | Misiones, recompensas, tablas semanales, mensuales, de temporada, tendencias y nuevos talentos. | Definir ventanas, empates, cierre y archivo. Evaluar filtros por juego, logros autorizados y país declarado voluntariamente. Respetar las reglas de cada proveedor. |
| 7. Difusión | Tarjetas de logros y posición, enlaces compartibles y desafíos. | Comprobar que compartir es voluntario, que se respetan los permisos y que se pueden medir visitas y altas sin revelar datos privados. |

Hay contadores agregados de visitas, resultados vacíos, aperturas del editor por referencia y acciones de difusión. La recepción de métricas agregadas se comprobó en producción. Se confirmó la adjudicación restringida de Founder por propietario y vínculo verificados. Los detalles de identidad y las cifras privadas de Search Console quedan fuera del repositorio.
