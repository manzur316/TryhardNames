# TryhardNames · Dirección de arte de Gaming Passport

Guía de producción para bocetos, ilustraciones, componentes y revisión visual. [tokens.css](tokens.css) recoge valores de referencia para prototipos. Estos archivos no modifican el tema de producción.

## Concepto

El jugador abre un pasaporte de competición. Su retrato y su alias encabezan la página. Cada plataforma pública añade un sello con su nombre y su procedencia. Un corte diagonal de 30° en la esquina superior derecha, un borde de metal cepillado y una pequeña faceta de cristal iluminada desde arriba a la izquierda identifican la colección. Reservar esos detalles para el retrato, el premio principal o la tarjeta compartida. Un botón normal solo necesita su etiqueta y una superficie clara.

En una escena oscura, dejar que el cian guíe la lectura desde el alias hasta los juegos. Usar violeta para la acción principal y dorado para una distinción. Conservar el verde con escudo y texto para la verificación que entregue el servidor. Los cosméticos, el XP y la posición en TryhardNames nunca conceden esa marca. Dentro de cada tarjeta mantener el color de su proveedor y un nombre legible sin depender del logotipo.

## Del producto al prototipo

| Referencia del repositorio | Decisión visual |
| --- | --- |
| [Sitio](../../apps/web/src/index.css) | Orbitron para títulos breves de páginas, Rajdhani para navegación y texto general. Evitar mayúsculas sostenidas en párrafos. |
| [Passport](../../apps/web/src/gaming-passport/passport.css) | DM Sans y reserva system-ui para alias, formularios, cifras y títulos del editor. Cuerpo de 16 px con interlineado 1.5, etiquetas de 14 px y secciones de 22 px. Verificar que el tipo de letra esté realmente disponible antes de ajustar saltos de línea. |
| [Escena de identidad](../../apps/web/src/gaming-passport/components/privateIdentityScene.css) | Composición horizontal con retrato, identidad y grupo de juegos. Fondo panorámico con sombras locales tras el texto. No hornear alias ni cifras en la ilustración. |
| [Perfil público](../../apps/web/src/gaming-passport/components/publicPassportProfile.css) | Límite de 1440 px, retrato de 190 px, títulos de identidad de hasta 32 px y fichas de borde superior de 2 px. El editor reserva 224 px para el retrato. |
| [Marcos](../../apps/web/src/gaming-passport/data/avatarFrames.js) y [fondos](../../apps/web/src/gaming-passport/data/profileBackgrounds.js) | Cada marco tiene su propia apertura y desplazamiento. Probar con retratos cuadrados y circulares antes de fijar los valores. Los fondos panorámicos parten del formato 2160 × 720. |
| Tarjeta para compartir (trabajo local en `apps/api/src/services/passportCard.mjs`) | PNG horizontal de 1200 × 630, tipografía Rajdhani, texto generado con datos autorizados, fondo azul oscuro y diagonales violeta. Verificar que el nombre siga siendo legible a 300 px de ancho. |

### Aplicación de los valores de diseño

Cargar la hoja de referencia en el prototipo y añadir `data-th-design="dark"` o `data-th-design="light"` al contenedor. El prefijo `--th-` mantiene los valores aislados de los actuales `--gp-`. Aplicar las variables a los componentes según su función. Conservar la escena panorámica sobre un contenedor oscuro incluso dentro de un editor claro.

| Función | Variables sin el prefijo | Uso |
| --- | --- | --- |
| Lectura | `bg`, `panel`, `raised`, `ink`, `muted` | Fondo, ficha, campo, texto y metadatos. Evitar apilar más de dos superficies sobre el fondo. |
| Acciones | `primary`, `primary-hover`, `on-primary`, `focus` | Texto blanco en botón violeta. Anillo visible de 2 px con separación de 4 px sobre la superficie contigua. |
| Separación | `rule`, `control` | Reservar la línea tenue para decoración. Usar el borde de control cuando sea necesario identificar un campo o una selección. |
| Señales | `cyan`, `violet`, `verified`, `gold`, `danger` | Navegación activa, énfasis, verificación, recompensa y error. Añadir texto o iconos diferenciables. |

En ambas variantes, la comprobación local de luminancia relativa de los colores sólidos dio mínimos de 5.80 a 1 para texto y señales sobre las tres superficies, 5.45 a 1 para texto sobre botones primarios y 3.91 a 1 para bordes y foco. En fondos fotográficos comprobar el contraste sobre el píxel más claro detrás del texto. Añadir un panel opaco si la imagen impide alcanzar 4.5 a 1 en texto corriente o 3 a 1 en elementos gráficos necesarios.

## Componentes y estados

- **Identidad.** Alias, identificador, biografía y acción de compartir en ese orden. Permitir dos líneas y división de palabras largas. Con alias de 64 caracteres y biografía de 200, el marco y los controles conservan su área. En el editor mostrar claramente si se trata de una vista previa privada o de una publicación.
- **Juegos.** Mostrar el nombre de la plataforma, su identificador visible y las estadísticas consentidas. Para datos antiguos indicar fecha de sincronización. Si faltan datos, omitir la cifra o mostrar «Sin datos». Cero es un valor real. Con cero plataformas, ofrecer al dueño la acción de conectar y evitar prometer un puesto.
- **Directorio.** Filtro, búsqueda por alias o @identificador, resultado y paginación. Conservar silueta, alias y plataformas visibles en una tarjeta de una columna. Distinguir «Todavía no hay participantes» de «Sin resultados» con acciones para unirse o borrar los filtros.
- **Clasificación.** Cifras tabulares, puesto, identidad y número de plataformas. Marcar la fila propia con «Tú» y un borde. Los empates conservan el puesto y el tratamiento visual. Evitar un podio de tres posiciones si el número de líderes empatados lo contradice.
- **Controles.** Objetivo táctil de 44 × 44 px, espacio de 8 px entre acciones y radio de 6 px. Activado muestra marca y texto. Durante el guardado conservar el ancho y anunciar el resultado. Al deshabilitar, explicar la condición. Un error conserva los valores y ofrece reintento. Si se alcanza el límite de consultas, indicar la espera y evitar reintentos en bucle.
- **Compartir.** El arte base deja 90 px laterales libres para la composición. Para una URL sin permiso de indexación, usar una imagen genérica sin alias, avatar ni datos de juego. Comprobar también la URL de la imagen tras retirar permisos. No usar perfiles privados como material de ejemplo.

## Marca y acceso desde el inicio

Usar en cabecera y pie el trazado SVG del logotipo TH aportado por el propietario. Conservar la diagonal violeta y la separación entre la T y la H al reducirlo. El icono de pestaña usa la variante oscura. Mantener el cian sobre azul noche y el trazo oscuro en superficies claras.

En la referencia de Explore, el Passport compartía jerarquía con Identity Kit. La navegación anterior requería abrir el menú y la ilustración genérica del documento no mostraba el resultado de elegir un nombre. La nueva pestaña queda siempre visible. Tras el generador, una tarjeta inclinada sobre el horizonte muestra el nombre actual. Los cuatro emblemas ilustran plataformas compatibles sin indicar vínculos comprobados. La acción se sitúa antes de la tarjeta en móvil para que sea visible a 390 × 844. Los controles y el nombre son HTML. El foco o el puntero acerca la tarjeta durante 200 ms si el dispositivo acepta movimiento.

El retrato de 240 px es una versión optimizada del avatar Moonlit de la biblioteca. Se reutilizan el marco Cyber, los emblemas de Discovery y el paisaje de comunidad. La vista conserva texto y enlaces cuando falta una imagen. Las capturas de [escritorio](passport-entry/home-1440.webp), [tableta](passport-entry/home-768.webp) y [móvil](passport-entry/home-390.webp) proceden del paquete compilado sin sesión.

## Familia de insignias

Propuesta visual para la progresión futura. Las siluetas permiten distinguir niveles en escala de grises. Las reglas de desbloqueo corresponden al producto.

| Pieza | Silueta | Material y rasgo distintivo |
| --- | --- | --- |
| Rookie | Placa recortada | Acero mate con una muesca |
| Bronze | Pentágono | Bronce martillado y dos remaches |
| Silver | Escudo alado | Plata satinada y alas cortas |
| Gold | Sol de ocho puntas | Oro cálido y núcleo ámbar |
| Platinum | Hexágono abierto | Titanio y cristal turquesa |
| Diamond | Rombo doble | Cristal azul de facetas grandes |
| Master | Tridente | Amatista y tres puntas verticales |
| Grandmaster | Escudo bifurcado | Obsidiana y dos filos carmesí |
| Legend | Corona alada | Oro pálido y alas ascendentes |
| Immortal | Órbita inclinada | Cristal violeta, anillo y centro luminoso |

Founder y Early Adopter son sellos de pertenencia horizontales con borde dentado y fecha autorizada. Distinguirlos de los niveles y de los logotipos oficiales. Evitar texto generado dentro del arte.

El [prototipo Diamond](concepts/diamond.png) tiene alas anchas para la franja horizontal del perfil. Usar la vista a escala de [Estudio visual](index.html) para revisar el contorno. Preparar una pieza compacta aparte para la cuadrícula de premios. No comprimir las alas para encajarlas en un cuadrado.

Para insignias de colección, preparar un original transparente cuadrado de 1024 px con 10 % de margen por lado. Probar el contorno sin resplandor sobre blanco, negro y el fondo del perfil. A 24 px usar una silueta simplificada, a 48 px conservar solo los planos principales y a 96 px mostrar el acabado detallado. Exportar variantes a 1× y 2× cuando el tamaño lo justifique. Usar el nombre del nivel como texto accesible, con imagen decorativa si ya aparece junto a ella.

## Composición adaptable y movimiento

- **Escritorio.** Probar a 1440 y 1280 px. Márgenes internos de 32 px, separación de 24 px entre retrato e identidad y módulos alineados. Mantener una sola zona de alta intensidad luminosa en la cabecera.
- **Tableta.** Probar a 1024 y 768 px. Al bajar de 1000 px, pasar los juegos debajo de la identidad. Conservar el orden del teclado y el espacio de los controles.
- **Móvil.** Probar a 390 y 320 px. Hasta 640 px usar retrato de 160 px, una columna, márgenes de 16 px y recorte del fondo alrededor de 36 % horizontal. Verificar zoom al 200 %, navegación por teclado y que ningún control dependa de pasar el puntero.
- **Movimiento.** Respuesta de botón en 120 ms, panel en 200 ms, brillo de recompensa una vez en 480 ms. Desplazar como máximo 4 px y animar opacidad o transformación. Con movimiento reducido mostrar el estado final inmediatamente, sin partículas, paralaje ni brillo automático. Mantener el aviso textual del logro.

Para cerrar una revisión, superponer boceto y captura a igual tamaño. Comprobar primero el orden visual y los recortes, después tipografía, contraste y controles. Registrar cualquier divergencia aceptada con su motivo y separar siempre los datos de muestra de la evidencia sobre perfiles reales.
