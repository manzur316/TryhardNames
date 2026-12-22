# Gaming Passport · Plan de comunidad y crecimiento

Revisión del 22 de diciembre de 2026 sobre la copia local basada en `0c3936f`. Las fases de este documento corresponden a la sesión de producto. Los hitos RM del repositorio conservan su numeración.

**Retomar aquí** — Únicamente producción existente por decisión del propietario. Sin bases adicionales, workers de prueba, previews, staging ni datos ficticios. No ejecutar scripts de fixtures en producción. Separar en cada entrega la verificación sin conexión y la observación del servicio publicado. Revisar disparadores automáticos antes de enviar commits.

### Registro de entrega

- Rama local `feature/passport-community` desde `0c3936f`. Dirección de arte y ocho skills en `ebfed15`. Directorio, SEO y clasificaciones iniciales en `a5edafd`.
- Fases 1 a 3 implementadas localmente. La comprobación SQL previa a la decisión de entorno único cubrió permisos, visibilidad, empate, revocación y sitemap con más de 1000 perfiles en una transacción revertida. Sin datos de prueba en el servicio. Nueva dirección visual en [Discovery](../design/discovery-review/), [Passport](../design/passport-review/) y [rangos](../design/ranks/).
- Se revisaron los cinco motivos de exclusión en Search Console y las consultas y páginas principales a 90 días. Los dos hosts de clan-name-generator terminaban en 404. Se preparó una redirección a gamer-names. El 404 de un archivo JS con línea y columna no corresponde a una página. No publicar aquí consultas privadas ni identificadores de cuenta.
- Fases 4 a 7 en desarrollo. Conector Supabase sin permisos sobre el proyecto correcto. Verificar acceso en la consola de producción, historial y compatibilidad antes de cualquier DDL. Sin migraciones ni despliegues de esta entrega confirmados en producción.

## Inventario de las nueve mejoras

| Mejora | Estado local | Qué falta para cerrarla |
| --- | --- | --- |
| Sitemap dinámico | Implementado | Verificar `/passport-sitemap.xml` en Vercel, exclusiones, paginación y lectura desde Search Console. |
| HTML inicial | Implementado | Inspeccionar la respuesta sin JavaScript para un perfil autorizado, uno solo por enlace y uno privado. |
| Títulos y descripciones | Implementado | Comparar el HTML inicial y el resultado en React, con y sin biografía. |
| Buscador | Implementado | Validar alias, @usuario, filtros combinados, cero coincidencias y paginación con Supabase. |
| Directorio | Implementado | Comprobar altas recientes, bajas, navegación móvil y enlaces a perfiles reales que dieron su consentimiento. |
| ProfilePage y Person | Implementado | Validar el JSON-LD en la URL desplegada y su ausencia al retirar el permiso. |
| Vista previa en Discord | Parcial | Hay metadatos Open Graph de texto. Falta imagen personalizada, alternativa genérica y prueba de vista previa con autorización para compartir. |
| Visibilidad individual | Implementado | Verificar las cuatro combinaciones de permisos, sesión ajena, suspensión y retirada del consentimiento. |
| Perfiles vacíos y spam | Parcial | Se exige una plataforma verificada visible. Faltan controles de abuso del directorio, pruebas de carga y validación del circuito de reportes y moderación. |

## Fases 1 a 3 · Primera entrega

### 1. Player Discovery

- [x] Menú Players, enlaces en pie de página y directorio `/players` ordenado por incorporación.
- [x] Búsqueda por alias o identificador de Passport, filtros de osu!, Roblox, Steam y Bungie, 24 resultados por página.
- [ ] Probar con más de 24 perfiles. Comprobar que una cuenta revocada, oculta o privada deja de aportar datos. Verificar que se puede denunciar un perfil y que una suspensión lo retira.
- [ ] Limitar solicitudes abusivas también en el acceso directo a la función de base de datos. Medir latencia con un volumen representativo. La consulta actual procesa la proyección pública de cada participante antes de paginar.

### 2. Passport SEO

- [x] HTML, canonical, metadatos, datos estructurados y sitemap en [la función de comunidad](../../api/community.mjs).
- [x] Dos permisos independientes en Gaming Passport → Public profile → Discovery. Ambos empiezan desactivados, incluso para perfiles ya publicados.
- [ ] Probar esta matriz como propietario y visitante anónimo con un perfil publicado elegible.

| Directorio | Buscadores | Directorio y ranking | URL individual en sitemap e indexación permitida |
| --- | --- | --- | --- |
| Desactivado | Desactivado | Ausente | No |
| Activado | Desactivado | Presente | No |
| Desactivado | Activado | Ausente | Sí |
| Activado | Activado | Presente | Sí |

Con ambos permisos desactivados el enlace público sigue funcionando. Las páginas del directorio pueden mostrar el alias en buscadores aunque la URL individual tenga noindex. Explicarlo en la interfaz antes del lanzamiento. Al despublicar, comprobar HTTP 404, retirada del sitemap y del directorio, y permisos desactivados al volver a publicar.

- [ ] Completar la tarjeta de Discord solo con datos autorizados. Verificar que la imagen y el HTML dejan de exponerlos al retirar permisos. Documentar posibles demoras de cachés externas.
- [ ] Registrar la línea base de Search Console. La captura histórica muestra 22 indexadas y 16 excluidas. Revisar primero las 5 rastreadas sin indexar y el 404. Confirmar las 7 redirecciones, 2 noindex y 1 canónica alternativa. Contrastar fecha, propiedad y filtros con las 110 URL observadas en el sitemap original.
- [ ] Tras publicar, revisar ambos sitemaps e inspeccionar `/players`, `/leaderboards` y `/id/thetryhardnames` si su propietario activa el permiso. Comparar consultas, impresiones, clics y páginas de destino a los 7 y 28 días. La inclusión en Google depende del buscador.

### 3. Leaderboards

- [x] `/leaderboards` muestra la posición global y la personal. Cada plataforma verificada visible cuenta una vez. Con 4, 4 y 3 plataformas los puestos son 1, 1 y 3. El filtro conserva el puesto global.
- [ ] Probar sesión real, empates, duplicados, revocaciones, cuenta fuera de la primera página y usuarios sin participación. Confirmar que solo se muestra información publicada.
- [ ] Documentar cómo se presentarán varios líderes empatados. Con cuatro proveedores hay pocos puntajes posibles. Mantener esta tabla como clasificación de conexiones verificadas y distinguirla de XP y de la habilidad en un juego.

### Evidencia y salida a producción

En local pasaron 199 pruebas web, 4 de renderizado, compilación y lint web. Se probaron el [SQL aislado](../../scripts/test-discovery.sql) con autenticación y proyección simuladas, y la interfaz con cuatro jugadores ficticios en Chrome.

- [ ] Registrar rama y commit, producción de destino, migración aplicada, versión desplegada, fecha y resultados de la matriz. No guardar secretos ni datos privados.
- [ ] Verificar las rutas de Vercel, los estados 200, 404 y 503, la ausencia de contenido privado en caché y el coste de las consultas. Acordar cómo volver a la versión anterior sin perder preferencias de privacidad.
- [ ] Publicar primero la migración y después la aplicación. Repetir pruebas anónimas y autenticadas. Registrar versión desplegada e incidencias antes de cerrar las tres fases.

## Fases 4 a 7 · En desarrollo

| Fase | Alcance | Criterio de cierre |
| --- | --- | --- |
| 4. Progresión | Passport XP, niveles, rangos, insignias de fundador y primeros miembros, marcos y fondos. | Definir valores y reglas antes de construir. Registrar eventos únicos en servidor, impedir duplicados por revinculación y probar recompensas sin venta de posiciones. |
| 5. Comunidad | Seguir, dejar de seguir, comparar perfiles, actividad, notificaciones, bloqueo y reportes. | Probar privacidad entre cuentas, bloqueos y bajas. Incorporar rankings de seguidos y popularidad cuando haya datos suficientes. |
| 6. Temporadas | Misiones, recompensas, tablas semanales, mensuales, de temporada, tendencias y nuevos talentos. | Definir ventanas, empates, cierre y archivo. Evaluar filtros por juego, logros autorizados y país declarado voluntariamente. Respetar las reglas de cada proveedor. |
| 7. Difusión | Tarjetas de logros y posición, enlaces compartibles y desafíos. | Comprobar que compartir es voluntario, que se respetan los permisos y que se pueden medir visitas y altas sin revelar datos privados. |

Medir el producto desde la primera entrega con cifras agregadas de perfiles elegibles, participación voluntaria, búsquedas sin resultados, visitas desde el directorio al perfil y retorno semanal. No se ha confirmado instrumentación para estas métricas.
