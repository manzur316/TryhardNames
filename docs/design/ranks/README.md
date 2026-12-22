# Gaming Passport · Insignias de rango

[Abrir catálogo local](index.html) · [Detalle](check-160.png) · [Lectura mínima](check-24.png) · [Siluetas](check-48.png)

Las diez ilustraciones se produjeron individualmente con ImageGen a partir del [Diamond de fase 0](../concepts/diamond.png). Se conservan los PNG transparentes originales de 1254 × 1254 en `source/`. El rombo de Diamond conserva el cristal azul y los biseles cepillados del estudio, con alas nuevas de menor envergadura. Así la gema ocupa el centro de una celda cuadrada sin comprimir el original horizontal. El bronce tiene el pentágono en el núcleo y dos remaches en el marco.

## Uso

El catálogo identifica cada recurso con su nombre y enlaza las dos versiones públicas. Son recursos gráficos listos para integrar. La asignación de rangos requiere datos de progresión válidos del servidor. Estos emblemas no acreditan la verificación de una cuenta. Acompañar las insignias con el nombre del rango y usar `alt=""` si la etiqueta ya está presente. Cuando falte el archivo, mantener visible el texto.

| Tamaño de uso | Ruta desde la raíz web | Tratamiento |
| --- | --- | --- |
| 24 a 48 px | `/passport/ranks/{id}.small.webp` | 96 × 96, menos margen y filtro de mediana para reducir el grano y las facetas finas. |
| 49 a 192 px | `/passport/ranks/{id}.webp` | 384 × 384, desde una composición de 1024 px con margen del 10 % y acabado detallado. |

IDs en orden de progresión — rookie, bronze, silver, gold, platinum, diamond, master, grandmaster, legend, immortal. Los pesos exactos por archivo están en [inventory.js](inventory.js). Los originales quedan fuera de la carpeta pública.

## Validación local

Desde la raíz con las dependencias instaladas, `node docs/design/ranks/build.mjs` regenera las variantes WebP y el inventario. `node docs/design/ranks/build.mjs --check` verifica dimensiones, cobertura, transparencia de todo el perímetro y coincidencia con los archivos calculados. Se utilizó Sharp 0.34.5.

Chrome local, catálogo abierto desde disco, sin sesión. Se probaron las diez piezas a 24, 32, 48, 96, 160 y 192 px en los fondos Passport, blanco, negro y paisaje. Se comprobó la carga de los recursos y la selección del tamaño nativo en cada combinación.

| Ventana CSS | Ancho del contenido del body | Combinaciones |
| --- | --- | --- |
| 390 × 844 | 375 | 24 |
| 768 × 1024 | 753 | 24 |
| 1440 × 900 | 1340 | 24 |

Capturas de página completa a 1440 × 900 con área útil de 1425 × 986. En blanco a 24 px se mantienen el núcleo azul de Diamond y el tridente de Master, aunque los remaches de Bronze dejan de ser una señal fiable. En negro a 48 px, Silver y Diamond se distinguen por la punta superior y el ángulo de las alas. Para mostrar el grabado metálico, usar la versión detallada. La comparación corresponde al catálogo, no a una sesión del producto conectado.
