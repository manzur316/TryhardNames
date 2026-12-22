# Generador de inicio

La primera vista conserva ✨VenomFatal✨ para que el HTML inicial coincida con el cliente. Cada clic genera propuestas locales. Los interruptores cambian la presentación del mismo nombre en todos los resultados. El lote contiene una propuesta principal y nueve adicionales.

Pruebas de modelo con `node --test apps/web/tests/home-generator.test.js`. Los tres casos pasaron.

Chrome sin red, contenido en memoria, fuentes locales y movimiento reducido. El componente real se probó con portapapeles y favoritos simulados, analítica desactivada y fondo plano. Las capturas de esta carpeta muestran solo ese componente. Se verificaron los interruptores, copia exacta, guardar y quitar, lote de diez y vuelta a una sola propuesta. Sin desbordamiento horizontal en 320, 360, 390, 440, 641, 768, 932, 980, 1101, 1280 y 1586 px. No se probó sincronización remota ni el sitio publicado.
