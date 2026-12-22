# Gaming Passport · Plan de comunidad y crecimiento

Revisión del 22 de diciembre de 2026 sobre la copia local basada en `0c3936f`. Las fases de este documento corresponden a la sesión de producto. Los hitos RM del repositorio conservan su numeración.

**Retomar aquí** — Únicamente producción existente por decisión del propietario. Sin bases adicionales, workers de prueba, previews, staging ni datos ficticios. No ejecutar scripts de fixtures en producción. Separar en cada entrega la verificación sin conexión y la observación del servicio publicado. Revisar disparadores automáticos antes de enviar commits.

### Registro de entrega

**Verificado en producción · base de datos** · Se aplicó en TryhardNames la versión gestionada `20261222050558 passport_community_and_privacy` de `58eccb0`. Los ocho archivos de diciembre quedaron en un solo cambio atómico con el identificador de ensayo `e061e013a3df06e208ddae20b9a51274939748a7189b7d56a0ea73fd4ae5924c`. Se verificaron las 14 versiones, cero participantes iniciales, la separación de permisos de actualización para los proveedores y RLS en todas las tablas privadas. Los usuarios no pueden adjudicar Founder. Se preservó la lectura de los cuatro vínculos públicos existentes. La migración de seguimiento `20261222050852 saved_names_owner_sync_and_lookup_keys` de `c8adb45` pasó por el mismo ensayo y llevó el historial a 15 versiones. La instalación original no tenía tabla de favoritos. Las pestañas antiguas no pueden enviar automáticamente los favoritos de invitado al nuevo servicio. Se añadieron claves para las temporadas y los desafíos. Los avisos de protección de contraseñas filtradas y de ejecución de políticas antiguas permanecen en la misma cantidad que antes de las migraciones.

**Activación web** · Se habilitó la configuración de comunidad y se regeneraron las rutas y robots. Pasaron 223 pruebas web, 109 de API, 123 de Passport, 92 de acceso, 181 de SEO, 9 de indexabilidad, lint, build con 5 pruebas y 29 solicitudes integradas simuladas. Los conjuntos se solapan. Las 110 canónicas son alcanzables y se comprobaron 8.446 enlaces. El siguiente paso es verificar la entrega de Vercel, los consentimientos reales y las respuestas HTTP externas.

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

| Mejora | Estado local | Qué falta para cerrarla |
| --- | --- | --- |
| Sitemap dinámico | Implementado | Verificar `/passport-sitemap.xml` en Vercel, exclusiones, paginación y lectura desde Search Console. |
| HTML inicial | Implementado | Inspeccionar la respuesta sin JavaScript para un perfil autorizado, uno solo por enlace y uno privado. |
| Títulos y descripciones | Implementado | Comparar el HTML inicial y el resultado en React, con y sin biografía. |
| Buscador | Implementado | Validar alias, @usuario, filtros combinados, cero coincidencias y paginación con Supabase. |
| Directorio | Implementado | Comprobar altas recientes, bajas, navegación móvil y enlaces a perfiles reales que dieron su consentimiento. |
| ProfilePage y Person | Implementado | Validar el JSON-LD en la URL desplegada y su ausencia al retirar el permiso. |
| Vista previa en Discord | Validado localmente | La tarjeta PNG mide 1200 × 630. Comprobar caché y vista externa tras publicar. |
| Visibilidad individual | Implementado | Verificar las cuatro combinaciones de permisos, sesión ajena, suspensión y retirada del consentimiento. |
| Perfiles vacíos y spam | Implementado localmente | Confirmar límites, deduplicación y moderación en el servicio. |

## Fases 1 a 3 · Primera entrega

### 1. Player Discovery

- [x] Menú Community → Discover Players, enlaces en pie de página y directorio `/players` ordenado por incorporación.
- [x] Búsqueda por alias o identificador de Passport, filtros de osu!, Roblox, Steam y Bungie, 24 resultados por página.
- [ ] Probar con más de 24 perfiles. Comprobar que una cuenta revocada, oculta o privada deja de aportar datos. Verificar que se puede denunciar un perfil y que una suspensión lo retira.
- [x] Se añadieron límites en la base y una consulta que pagina antes de preparar los datos gráficos. Monitorizar latencia durante el uso real.

### 2. Passport SEO

- [x] HTML, canonical, metadatos, datos estructurados y sitemap en [la función de comunidad](../../apps/api/src/services/communityPage.mjs), mediante el punto de entrada existente de la API.
- [x] Dos permisos independientes en Gaming Passport → Public profile → Discovery. Ambos empiezan desactivados, incluso para perfiles ya publicados.
- [ ] Probar esta matriz como propietario y visitante anónimo con un perfil publicado elegible.

| Directorio | Buscadores | Directorio y ranking | URL individual en sitemap e indexación permitida |
| --- | --- | --- | --- |
| Desactivado | Desactivado | Ausente | No |
| Activado | Desactivado | Presente | No |
| Desactivado | Activado | Ausente | Sí |
| Activado | Activado | Presente | Sí |

Con ambos permisos desactivados el enlace público sigue funcionando. Las páginas del directorio pueden mostrar el alias en buscadores aunque la URL individual tenga noindex. Explicarlo en la interfaz antes del lanzamiento. Al despublicar, comprobar HTTP 404, retirada del sitemap y del directorio, y permisos desactivados al volver a publicar.

- [x] Se comprobó localmente la tarjeta dinámica de Discord y la retirada de sus datos al revocar la autorización. Las copias externas pueden demorar su actualización.
- [x] Revisadas las cinco causas de exclusión de Search Console, los dos sitemaps históricos y las páginas rastreadas. El sitemap estático actual contiene 110 enlaces.
- [ ] Tras publicar, revisar ambos sitemaps e inspeccionar `/players`, `/leaderboards` y `/id/thetryhardnames` si su propietario activa el permiso. Comparar consultas, impresiones, clics y páginas de destino a los 7 y 28 días. La inclusión en Google depende del buscador.

### 3. Leaderboards

- [x] `/leaderboards` muestra la posición global y la personal. Cada plataforma verificada visible cuenta una vez. Con 4, 4 y 3 plataformas los puestos son 1, 1 y 3. El filtro conserva el puesto global.
- [ ] Probar sesión real, empates, duplicados, revocaciones, cuenta fuera de la primera página y usuarios sin participación. Confirmar que solo se muestra información publicada.
- [x] Se documentó el podio compartido y el historial de posición global en [progreso](PASSPORT_PROGRESS.md). El editor solo compara puestos de dos fechas observadas. Sigue pendiente comprobar el registro con sesión real.

### Evidencia y salida a producción

Última ejecución por suite, con pruebas compartidas entre suites. Web 223, API 109, Passport 123, autenticación 89, SEO 181, indexabilidad 9 y renderizado de compilación 5. Pasaron lint web y build. Aún faltan validación semántica y ejecución del paquete SQL completo en el proyecto autorizado.

| Bloque | Commit local | Estado comprobado |
| --- | --- | --- |
| Privacidad, reportes y SEO | `6271026` | Integración local y prueba de proyección previa a la instrucción de entorno único |
| Arte | `2d5dda5` | 96 recursos en biblioteca, diez rangos y versiones pequeñas, dos recompensas y arte de inicio |
| Base | `fc80209` | Archivos revisados y sintaxis analizada. Sin aplicar en producción |
| Progreso, temporadas, comunidad y Share Studio | `1114b3a` | Integrado y verificado con pruebas sin red. Falta sesión con base autorizada |
| Generador, Explore, selección y web | `c8418dc` | 117 rutas en móvil y escritorio, 237 combinaciones sin desbordamientos de página |
| Entrega visual y SEO estático | `4d0d229` | Verificado en producción. Los servicios de comunidad permanecen desactivados |

Los registros anteriores con datos sintéticos son evidencia histórica. No ejecutar suites de fixtures en el destino real.

- [ ] Registrar rama y commit, producción de destino, migración aplicada, versión desplegada, fecha y resultados de la matriz. No guardar secretos ni datos privados.
- [ ] Verificar las rutas de Vercel, los estados 200, 404 y 503, la ausencia de contenido privado en caché y el coste de las consultas. Acordar cómo volver a la versión anterior sin perder preferencias de privacidad.
- [ ] Publicar primero la migración y después la aplicación. Repetir pruebas anónimas y autenticadas. Registrar versión desplegada e incidencias antes de cerrar las tres fases.

## Fases 4 a 7 · Implementadas localmente, pendientes de validación conectada

| Fase | Alcance | Criterio de cierre |
| --- | --- | --- |
| 4. Progresión | Passport XP, niveles, rangos, insignias de fundador y primeros miembros, marcos y fondos. | Definir valores y reglas antes de construir. Registrar eventos únicos en servidor, impedir duplicados por revinculación y probar recompensas sin venta de posiciones. |
| 5. Comunidad | Seguir, dejar de seguir, comparar perfiles, actividad, notificaciones, bloqueo y reportes. | Probar privacidad entre cuentas, bloqueos y bajas. Incorporar rankings de seguidos y popularidad cuando haya datos suficientes. |
| 6. Temporadas | Misiones, recompensas, tablas semanales, mensuales, de temporada, tendencias y nuevos talentos. | Definir ventanas, empates, cierre y archivo. Evaluar filtros por juego, logros autorizados y país declarado voluntariamente. Respetar las reglas de cada proveedor. |
| 7. Difusión | Tarjetas de logros y posición, enlaces compartibles y desafíos. | Comprobar que compartir es voluntario, que se respetan los permisos y que se pueden medir visitas y altas sin revelar datos privados. |

Hay contadores agregados de visitas, resultados vacíos, aperturas del editor por referencia y acciones de difusión. Estos datos todavía no existen en producción. La medalla Founder sigue pendiente de confirmar la cuenta legítima por identificadores inmutables.
