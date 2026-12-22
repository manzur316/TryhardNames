# Auditoría visual inicial de Gaming Passport

**Fase 0 · 22 de diciembre de 2026**. Capturas del código local en `feature/passport-community` antes del rediseño. Sirven para comparar la interfaz implementada con los siguientes bocetos. La prioridad es facilitar el primer cambio de identidad y la lectura del ranking en móvil.

## Evidencia

| Ruta | Móvil 390 × 844 | Tableta 768 × 1024 | Escritorio 1440 × 900 |
| --- | --- | --- | --- |
| `/gaming-passport` | [Borrador](audit/gaming-passport-390.png) | [Borrador](audit/gaming-passport-768.png) | [Borrador](audit/gaming-passport-1440.png) |
| `/players` | [Directorio](audit/players-390.png) | [Directorio](audit/players-768.png) | [Directorio](audit/players-1440.png) |
| `/leaderboards` | [Clasificación](audit/leaderboards-390.png) | [Clasificación](audit/leaderboards-768.png) | [Clasificación](audit/leaderboards-1440.png) |

Se usó Chrome local sin sesión, con un perfil temporal, tema oscuro y el protocolo DevTools para fijar cada ventana a escala 1. Las imágenes muestran la primera pantalla sin desplazamiento. Se esperó a que las fuentes estuvieran listas. En las nueve vistas, el ancho del documento coincidió con el de la ventana. El directorio pasó de una a dos y tres columnas. Se conservaron los botones de guardado y la navegación.

Los seis jugadores son ficticios. La respuesta local simulada de `discover_players` produjo Aster, Luna, Orion, Vega, Zephyr y Skye con 4, 4, 3, 2, 2 y 1 plataformas. El empate de Aster y Luna conserva el tercer puesto de Orion. Los datos del editor corresponden a un borrador local vacío.

## Hallazgos y criterios de aceptación

| Prioridad | Evidencia y efecto | Cambio propuesto y comprobación |
| --- | --- | --- |
| Alta | En el editor móvil, el campo Alias comienza a 1.121 px del inicio. Queda 277 px por debajo de la primera pantalla aunque Edit está activo. En tableta empieza a 974 px y en escritorio a 714 px. | Al activar Edit, llevar el foco a Alias o colocar la edición de identidad antes del bloque de juegos en pantallas estrechas. Comprobar que se puede escribir con el teclado móvil abierto y que Save draft sigue accesible. |
| Alta | En el ranking de tableta, el botón flotante de favoritos cubre el extremo de la fila de Zephyr. En móvil ocupa parte de la segunda fila y en el directorio invade la tercera tarjeta. | Mover favoritos a la navegación en estas rutas o reservar su espacio. Desplazar cada fila hasta la zona inferior y comprobar que se alcanzan el perfil y sus controles sin tocar favoritos. |
| Alta | El primer puesto comienza a 712 px en móvil. Solo cabe una fila completa. Se ocultan los proveedores y la cifra de la derecha queda sin una unidad próxima. | Acortar la introducción, plegar las reglas y rotular la cifra como «4 platforms». Conservar el empate y mostrar dos filas completas en 390 × 844. |
| Media | El borrador comunica el estado privado en la barra, la ilustración y el aviso inferior. El avatar vacío tiene más peso que la acción de personalizar. | Conservar siempre un indicador privado junto al alias y una explicación junto a publicar. Convertir el avatar vacío en una entrada al editor. Mantener la ilustración de fondo y una zona oscura para el texto. |
| Media | En el directorio, las seis fichas tienen la misma insignia circular de una letra y todos los proveedores aparecen como texto pequeño. Falta continuidad con el arte del Passport. | Diseñar un emblema de respaldo diferenciado y usar solo imágenes autorizadas por la proyección pública. Verificar el estado sin avatar y los nombres largos. Mantener alias, identificador y plataformas en texto seleccionable. |
| Media | En la clasificación, los puestos 1 y 3 usan el mismo dorado y las filas difieren poco. | Diseñar distintivos de puesto con número legible y silueta diferenciada. Dar el mismo tratamiento a los dos primeros empatados. Evitar que la decoración sugiera habilidad competitiva o un rango oficial del proveedor. |

## Controles definidos en la auditoría inicial

Repetir las nueve vistas con el mismo conjunto de jugadores y comparar posición de la primera acción, filas completas, recortes, densidad y legibilidad. Añadir pruebas con tema claro, zoom al 200 %, movimiento reducido, navegación por teclado, nombres extensos, imágenes ausentes, lista vacía, límite de consultas y error de red. Revisar por separado el propietario autenticado, el perfil público y el modo privado. Estas capturas no validan publicación, permisos, dispositivos físicos ni producción.

## Revisión del directorio y el editor

La [revisión del editor y del perfil](passport-review/README.md) y la [revisión del directorio y de la clasificación](discovery-review/README.md) recogen la comparación posterior con las capturas base. El 22 de diciembre se añadieron cuatro comprobaciones en Chrome sin conexión. Se usaron datos ficticios en memoria a 320, 390, 768 y 1440 px. Las siguientes imágenes de 390 px muestran los componentes aislados.

- [Retirada del perfil](passport-entry-review/confirm-390.png). La confirmación explica qué datos se eliminan y cuáles se conservan. El foco inicial está en Keep public. Escape permite volver sin realizar la baja.
- [Retrato y marco automático](passport-entry-review/portrait-390.png). La misma elección Moonlit aparece en el directorio aunque el propietario no haya especificado otra imagen. Un avatar autorizado tiene prioridad.
- [Segunda página](passport-entry-review/page-390.png) y [empate al filtrar](passport-entry-review/tie-390.png). La posición personal permanece disponible y se puede comparar incluso con un único resultado ajeno. La selección desaparece al retirar la participación.
- En una búsqueda con un único resultado, un puesto fuera del podio se veía dorado. Ahora usa cian y un borde redondeado. Los tres primeros conservan el número, un emblema diferente y el color de cada metal. Se revisaron [oro](passport-entry-review/podium-1-390.png), [plata](passport-entry-review/podium-2-390.png) y [bronce](passport-entry-review/podium-3-390.png).

Para reproducir las pruebas, usar `withdrawal.offline.mjs`, `discovery-compare.offline.mjs` y `connection-refresh.offline.mjs` de `apps/web/tests/gaming-passport` con la URL del módulo playwright-core. Los dos primeros admiten un directorio nuevo de capturas como segundo argumento. Las pruebas de conexión usan Chrome aislado y respuestas en memoria para Steam, osu!, Roblox y Bungie. No acreditan una baja real, una revocación OAuth o la presencia de un segundo participante en producción.

## Progreso en el editor y el perfil

La [revisión de las misiones, nivel y carga del editor](passport-progress-review/README.md) incluye capturas, los cambios de tamaño, la primera medición de carga y el procedimiento para repetirla. Se corrigió el panel de ancho nulo dentro de la cuadrícula. En la sesión autorizada de producción se midió el ancho de la sección sin capturar información del jugador. Chrome reservó 15 px para su barra de desplazamiento. En ventanas de 320, 390, 768 y 1440 px el panel ocupó los 273, 343, 705 y 1377 px de la columna respectivamente. En la ventana original la columna y el panel midieron 1440 px. No hubo desbordamiento en ninguna de las cinco medidas. El progreso público permaneció desactivado.
