# Gaming Passport · Progresión, comunidad y temporadas

## Permisos y fuentes

El servidor deja desactivados por defecto el directorio, la indexación, el progreso público y la participación social. Un perfil publicado puede compartirse por enlace. La lista y el sitemap requieren un alias y una cuenta seleccionada, verificada, no revocada, con el vínculo vigente y el normalizador esperado. La búsqueda de juegos se limita a títulos de Steam que el propietario hizo públicos. Ocultar la lista retira el progreso público y la participación social. Los bloqueos persisten. La URL pública sigue visible para visitantes anónimos hasta despublicarla.

El cliente no recibe IDs internos en los rankings ni en los datos de otro usuario. La proyección pública de XP requiere lista y consentimiento de progreso. Solo publica nivel, puntuaciones, premios, cosméticos, fechas UTC de los últimos cinco objetivos de participación y temporadas con puesto. La versión privada incluye hasta 100 eventos de historial, misiones y recompensas. El servidor conserva el registro completo. La revocación de un proveedor retira su visibilidad pública y no permite volver a cobrar el mismo hito.

## Posición global

Cada sincronización del editor de un Passport listado registra el último puesto del día UTC por número de plataformas públicas verificadas. La clave combina Passport y fecha. La sincronización actualiza la fila solo cuando cambia el puesto o la puntuación y recorta las anteriores a los últimos 30 días. No se rellenan días sin observación. El editor compara las dos últimas fechas disponibles. Deslistar o retirar la publicación elimina las observaciones. Los puestos de temporada se archivan por separado.

La tabla privada con RLS no concede acceso a clientes. Solo la respuesta de la acción autenticada del propietario incluye este historial. No se usa la función de proyección pública para leerlo. Ni los filtros de la página ni el XP afectan al puesto. Para 4, 4 y 3 plataformas el podio muestra dos coronas con puesto 1 y una medalla de puesto 3. El orden por slug solo estabiliza la paginación y nunca decide el ganador.

## Economía

| Hito | XP | Elegibilidad |
| --- | ---: | --- |
| Crear | 25 | Un Passport del propietario autenticado |
| Completar | 25 | Alias y biografía no vacíos |
| Publicar | 50 | Al menos una conexión publicada válida |
| Verificar | 50 por plataforma | Una sola vez para Steam, osu!, Roblox y Bungie |
| Registro diario | 10 | Acción explícita y vínculo verificado, una vez por fecha UTC |
| Semanal | 30 | Tres días distintos desde el lunes UTC |
| Temporada | 75 | Ocho días distintos del mes UTC y una insignia de ese mes |

Cada 100 XP se sube un nivel. Los umbrales de rango son Rookie 0, Bronze 100, Silver 250, Gold 500, Platinum 900, Diamond 1500, Master 2400, Grandmaster 3600, Legend 5400 e Immortal 8000. Scout requiere 100, Aurora 250, Eclipse y Collector 500, Veteran 1500. Early adopter reconoce a los primeros cien participantes verificados al sincronizar el editor. Founder requiere confirmación independiente de la identidad, el UUID del propietario y un vínculo verificado inmutable. La función restringida no acepta alias ni tiene RPC de cliente. La primera adjudicación se comprobó desde la cuenta legítima en el editor. La insignia permanece privada mientras el propietario no habilite la publicación del progreso. No hay compras de XP ni puntos por compartir, por seguidores o por desafíos.

## Reglas de clasificación

Cada proveedor visible distinto da un punto de conexiones. Los empates comparten puesto y saltan el siguiente. Filtrar no cambia los puestos salvo al pedir explícitamente la clasificación de una plataforma. XP total, semanal y mensual incluyen hitos. La clasificación de temporada solo suma participación del mes, sin ventaja por antigüedad o número de plataformas. Trending usa 168 horas móviles. Rising Stars limita a 720 horas de XP y a los primeros 30 días desde la primera verificación en este sistema. Following requiere pertenencia social y una ficha elegible en el directorio. Incluye a la cuenta propia y sus seguidos si comparten XP. Popular cuenta seguidores voluntarios con publicación elegible. Ningún puesto es una clasificación oficial de habilidad.

El archivo guarda los meses cerrados en la primera lectura pertinente, con clave única de mes y puestos originales. La participación se registra durante el mes. Una baja posterior oculta al jugador sin recalcular puestos ajenos. El propietario ve su historial completo. Solo los meses con puesto enlazan al archivo. La tabla pública muestra el último cierre por defecto y acepta `/leaderboards?board=archive&season=YYYY-MM`. Se conservan los filtros al elegir otra temporada y la página vuelve a la primera. El valor explícito de un mes aún no cerrado da una vista sin resultados. Fechas fuera de formato o repetidas se descartan. Las vistas filtradas llevan noindex. No hay procesos periódicos adicionales.

Un bloqueo compartido por mes UTC permite escrituras simultáneas de progreso. El cierre espera su fin con un bloqueo exclusivo del mismo mes. Una acción en espera que cruzó medianoche debe reintentarse con una fecha nueva. Tanto la clave diaria como la fecha de obtención se basan en el mismo instante del servidor. El panel vuelve a sincronizar al cambiar de día y al regresar a una pestaña que quedó inactiva. Esa sincronización no hace check-in ni cuenta como apertura del editor. Los objetivos diarios acumulados se muestran hasta 3/3 y 8/8.

El cambio de selección pública se evalúa al final de la transacción, después de sustituir los vínculos. Al quitar la última prueba pública se sale de la competición en curso. Una lista restaurada solo permite regresar si aún hay consentimiento de progreso y actividad del mes. El cierre conserva los puestos originales. Las preferencias actuales deciden a quién se puede ver.

País y logros por juego quedan fuera de las puntuaciones al no existir un dato comparable voluntario y autorizado entre proveedores.

## Comunidad y medición

Los desafíos tienen siete días, requieren seguimiento mutuo, preferencias compatibles y confirmación bilateral. No se envían mensajes externos. Se pueden bloquear usuarios y denunciar perfiles. El procedimiento de revisión de denuncias es de operador. Ninguna cantidad de denuncias suspende automáticamente un perfil.

Los contadores son por día y acción. No guardan términos de búsqueda ni alias. La conversión `editor_open` es una apertura de editor de cuenta tras una visita con `?ref=passport` en la misma pestaña dentro de 30 minutos. No mide registros únicos. Las preferencias de privacidad del navegador pueden reducir la medición. Para las tendencias de nombres del inicio, la acción de copiar solo envía identificadores numéricos del catálogo. El recuento por minuto se limita a las 24 horas anteriores. El navegador reduce repeticiones del mismo nombre a una por hora dentro de su sesión. Es una señal orientativa independiente de XP.

### Cómo medir el acceso desde el inicio

Ejecutar [el informe de crecimiento](../../scripts/check-passport-growth.sql) con acceso administrativo de lectura. La tabla privada agrupa por día UTC y acción. El cuerpo de la llamada contiene únicamente el nombre del evento. El cliente respeta Do Not Track y Global Privacy Control. No se necesitan un identificador de visitante, el alias ni parámetros en el enlace.

- `home_passport_seen` cuenta una vista cuando al menos la mitad del área de botones lleva 750 ms seguidos visible en una pestaña activa o se usa antes uno de los dos enlaces. Regenerar el nombre no vuelve a contar. Volver al inicio puede generar otra vista.
- `home_passport_open` y `nav_passport_open` se cuentan en el editor al consumir el origen del acceso en la misma pestaña. `home_players_open` cuenta el clic normal en Discover players.
- `home_alias_used` cuenta aceptar la sugerencia del inicio. La acción modifica el borrador y no implica que se haya guardado, publicado o creado una cuenta.

Leer por separado las aperturas por 100 vistas y las aceptaciones por 100 aperturas. El valor queda vacío cuando falta el denominador. Son cocientes entre totales, sin deduplicación por persona ni atribución individual. Pueden influir el cambio de día, los bloqueos del navegador y los límites de solicitudes. El día de lanzamiento fue parcial. A partir del 23 de diciembre se incluyen los días UTC completos en las ventanas, que alcanzan 7 y 28 días el 30 de diciembre de 2026 y el 20 de enero de 2027. Comprobar `days_covered` antes de comparar.

En el mismo informe, `new_confirmed_accounts` cuenta las cuentas creadas en el intervalo que están confirmadas, sin eliminar y sin acceso anónimo. `new_passports` cuenta los Passports creados en ese intervalo que aún existen, incluidos borradores generados al abrir el editor. `new_passports_now_published` cuenta el subconjunto con publicación consentida vigente. Las ventanas usan la fecha de creación UTC, desde medianoche inclusive y hasta la siguiente medianoche excluida al finalizar el periodo. Las cifras pueden variar por confirmación, baja o retirada de la publicación.

Estos tres totales administrativos proceden del estado actual del sitio. Se calculan sin cruzar identidades entre tablas ni incorporar trazas al cliente. No indican qué enlace originó cada alta. El día de estreno incluye actividad del sitio anterior a la activación del banner. Se contrastaron los totales con un segundo cálculo por fecha UTC y se comprobaron los cocientes vacíos para denominadores cero. Quedan por observar los periodos completos y las primeras altas desde el lanzamiento de la medición.

## Tarjetas para compartir

El propietario de un Passport publicado puede abrir Share studio en el editor. Hay tarjeta de perfil, de posición cuando se dispone de puesto, de nivel, de cada insignia concedida y de cada mes archivado. El perfil omite el rango privado salvo que el propietario lo incluya en esa imagen. La tarjeta específica de nivel muestra el progreso elegido. Antes de descargar, copiar o invocar el menú de compartir hay que revisar la imagen y marcar la casilla. El permiso se reinicia al cambiar la tarjeta, su contenido o el formato. No se guardan estas decisiones en las preferencias de Directorio, XP o Comunidad.

Los PNG se generan en el dispositivo en formatos horizontal de 1200 × 630, publicación de 1080 × 1080 e historia de 1080 × 1920. Al activar «Add profile QR code», el navegador carga `uqr` y dibuja módulos enteros con un margen blanco de cuatro módulos. El enlace equivale a copiar la dirección pública del perfil con `?ref=passport`. El código nunca contiene la sesión, un identificador interno, el alias editable o un destino indicado por terceros. Se conserva el enlace legible completo aun con un identificador público de 32 caracteres. El recuento de referencias no distingue escaneos de enlaces compartidos.

El código sigue apuntando a la URL escrita en el PNG. Al despublicar el perfil deja de abrirlo. Si cambia el identificador público, generar una tarjeta nueva. Las imágenes ya descargadas pueden seguir circulando. El PNG que usan los robots de redes sociales sigue comprobando el permiso de indexación en cada solicitud y no reutiliza la exportación privada del usuario.

Para repetir las pruebas aisladas, ejecutar `node apps/web/tests/gaming-passport/share-studio.browser.mjs` con Playwright Core disponible o con la URL del módulo como argumento. El navegador simula el portapapeles y el menú de compartir, sin red. Las descargas de prueba se conservan en `node_modules/tn-share-qr-review`. Verificar con un lector local que cada archivo con sufijo `-qr.png` devuelve la misma URL que el botón de copiar de ese jugador.

## Operación y retorno

**Historial de producción** · El conector de Supabase registró `20261222050558` para los archivos 00000 a 00800 de comunidad y `20261222050852` para los dos archivos de favoritos y claves. El cambio de archivo de temporadas `20261223000200_community_season_archive.sql` se registró como `20261222053711`. El archivo local `20261222140905_independent_discovery_preferences.sql` se registró como `20261222141716`. Los archivos `20261222143501_passport_entry_metrics.sql` y `20261222143506_directory_moonlit_portrait.sql` forman la versión gestionada `20261222144151 passport_entry_metrics_and_directory_portrait`. El archivo `20261222145814_optimize_passport_owner_checks.sql` quedó registrado como `20261222150327`. Son 19 versiones totales. No repetir los archivos ni ejecutar db push sobre el historial divergente. El cambio de favoritos se ensayó con `scripts/prepare-saved-names-sql.mjs` y comprobó las cuatro políticas, los permisos por columna y la ausencia de registros. Un invitado conserva los favoritos del navegador. Una cuenta lee sus propios nombres y guarda solo los que elige de forma explícita. La pestaña conserva los intentos fallidos por propietario mientras siga abierta.

### Consultas del propietario · 22 de diciembre de 2026

Se actualizaron 13 políticas en cinco tablas de Passport para evaluar el propietario de sesión [una vez por sentencia](https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select). Se usó únicamente ALTER POLICY con el mismo filtro por propietario y las mismas restricciones para borradores. El bloque exige la función estable, RLS activo y adquisición inmediata de los bloqueos necesarios. Si alguna tabla está ocupada o el catálogo muestra otra diferencia, se aborta la operación.

El ensayo de `scripts/prepare-passport-owner-sql.mjs` revirtió con Z0002. Se verificaron sin cambios las 35 políticas y las 18 versiones previas antes de instalar el cuerpo SHA-256 `082b6e09f9a49a92a97e27a248194fe9fd0d358b42c6f912bb2508e5c5aecbf2`. La comprobación posterior volvió a comparar las 35 políticas y únicamente encontró el cambio esperado en la evaluación de `auth.uid()`. Los 22 controles de proveedores y actualización permanecieron idénticos. Los cinco planes con rol authenticated y RLS activo incorporan InitPlan. Se usó EXPLAIN sin ejecutar las consultas ni suplantar cuentas. La lectura del editor desde la sesión existente de producción funcionó tras la migración.

El asesor dejó de mostrar los 13 avisos de inicialización. Permanecen las observaciones informativas de índices y tablas con RLS sin políticas de cliente. No se eliminaron índices ni se abrieron accesos. El único aviso de autenticación corresponde a [la protección de contraseñas filtradas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection), disponible a partir del plan Pro. Se verificó que la organización usa el plan gratuito y se mantuvo sin cambios.

Para revertir la optimización, preparar una migración incremental que reponga únicamente los 13 predicados originales de `20260623190000_gaming_passport_core.sql` con ALTER POLICY. Volver a comparar roles y filtros antes de instalarla. No repetir la migración base, ni desactivar RLS, ni cambiar permisos.

### Accesos y retrato · 22 de diciembre de 2026

`scripts/prepare-passport-entry-sql.mjs` comprobó las 17 versiones anteriores y el contenido inicial de las dos funciones. El ensayo con reversión Z0002 y la instalación usaron el mismo paquete SHA-256 `e6c78ba402726461e5e6cbff43437045a77270f47ed4d03f1174c375c0784a54`. Los cuatro eventos no válidos y las cuatro acciones de propietario sin sesión se rechazaron. Se comprobaron RLS, permisos y la proyección booleana de Moonlit. No se cargaron eventos de ejemplo. El cambio es compatible con la web `c844db2`. Para revertir la interfaz, volver a esa versión y conservar los datos y las migraciones. Si hay que corregir una función, aplicar una revisión incremental.

### Permisos independientes · 22 de diciembre de 2026

El editor llama a `discovery_preferences` con el identificador y únicamente la opción modificada. Una llamada con solo el identificador lee las preferencias. La función bloquea la fila del Passport antes de consultar la otra preferencia y conserva el último valor cuando falta una clave. Una edición exclusiva de buscadores no escribe en la columna del directorio. Siguen siendo compatibles las llamadas que envían ambos campos. Recargar las pestañas abiertas antes del despliegue para que usen el nuevo formato.

El ensayo de `scripts/prepare-discovery-privacy-sql.mjs` exigió las 16 versiones anteriores y se revirtió de forma deliberada con Z0002. Se comprobó el resumen SHA-256 `95050dad3fcc3ee51ee7d122d21c8429c92334016dc593ab45af875f3f4958c1` antes de publicar el mismo cuerpo. Pasaron las 81 combinaciones de la función de selección, seis rechazos sin sesión, RLS y permisos de ejecución. No se cambiaron preferencias de usuarios. Conservar la función pública y los datos al corregir mediante migraciones incrementales.

### Comprobación posterior

Con la conexión limitada al proyecto, `scripts/check-passport-observations.sql` ejecuta una sola consulta agregada. Las claves de `consistency` deben ser verdaderas. Una clave verdadera en `examples` indica que ya existe un caso para observar. La verificación funcional sigue siendo necesaria y depende de la voluntad de los participantes. El archivo no consume cupos de navegación, no cierra meses y no expone identidades. No ejecutar los archivos de datos de prueba en el servicio.

El generador `scripts/prepare-season-archive-sql.mjs` solo era aplicable al historial de 15 versiones. Su ensayo comprobó las funciones de partida, permisos, calendario, restricciones de sesión y 15 consultas de tablas. Revirtió las consultas internas y luego el bloque completo con Z0002. La publicación usó el cuerpo idéntico y conservó los parámetros públicos y los permisos de ejecución. Ante un fallo de la web, el despliegue anterior `23351b7` sigue siendo compatible. Para problemas de datos, corregir mediante una migración incremental sin recalcular puestos cerrados.

### Procedimiento de la primera publicación (histórico)

La entrega visual previa a la migración se publica con `communityEnabled = false` en `apps/web/src/config/communityRelease.js`. Para activar las rutas después de verificar la transacción definitiva en TryhardNames, ajustar el valor a `true` y ejecutar `node apps/web/scripts/generate-seo-routing.js`. Revisar en conjunto las reglas de Vercel, el sitemap anunciado en robots y la inclusión de la fuente y el shell en la función existente. Ejecutar build, pruebas, `node scripts/check-site-links.mjs` y `node scripts/check-community-build.mjs` antes de publicar el commit verificado en el mismo destino. Una vez habilitados los controles de consentimiento, mantenerlos en cualquier reversión. No volver a los metadatos históricos si ello supone ignorar revocaciones.

Usar únicamente los servicios de producción existentes de TryhardNames. No ejecutar reset, datos de ejemplo ni variables de otros negocios. Antes de la primera publicación el historial del panel terminaba en `20261016071741` y contenía 13 filas. No reproducir migraciones históricas. Las ocho migraciones de diciembre se ordenan por versión, sin inventar la 00400.

Para Supabase MCP, usar `prepareManagedMigration()` de `scripts/prepare-community-sql.mjs` y `apply_migration` sobre la conexión limitada al proyecto. Los ocho archivos se aplican juntos en un solo bloque de PostgreSQL y el servicio registra una única versión. El ensayo exige que la última excepción sea Z0002 con TN_ROLLBACK y el identificador exacto del paquete. Comprobar después que permanezcan las mismas 13 versiones y el esquema inicial. Solo después pasar ese identificador a `prepareManagedMigration(id)`. Se repiten las mismas comprobaciones de permisos, acceso sin sesión, economía, moderación y rankings. La corrección de permisos de actualización comprueba que la pertenencia original de postgres quede intacta. Nunca repetir el lote si ya consta la migración gestionada.

El generador alternativo para el editor SQL, `node scripts/prepare-community-sql.mjs`, es local. Deshabilita la copia de publicación anterior y prepara una validación con ROLLBACK. Solo sería aplicable antes de la migración gestionada. En este modo, verificar REVERTED, 13 versiones hasta 20261016071741 y progress false en el proyecto correcto. `--commit <validation_id>` exige que tanto el identificador como el archivo validado correspondan al cuerpo actual. Este modo registra ocho versiones manualmente. Nunca combinar ambos modos.

Una validación fallida revierte toda la transacción. Si falla la web después del cambio, restaurar la versión de producción anterior en el mismo proyecto. Conservar datos y preferencias y limitar las nuevas RPC si es necesario. Corregir hacia delante en una migración revisada. No eliminar las tablas ni restaurar permisos generales de actualización.
