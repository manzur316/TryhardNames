---
name: tryhard-visual-qa
description: "Audita visualmente rutas de TryhardNames en navegador y compara capturas reales con bocetos. Úsala tras cambios visuales, para regresiones o criterios de aceptación."
---

# Revisión visual

Desde la raíz del proyecto, consulta [la guía de arte](../../../docs/design/ART_DIRECTION.md) y las instrucciones de AGENTS.md.

1. Lee docs/design/VISUAL_AUDIT.md. Fija ruta, tema, datos ficticios, sesión y estado. Evita datos de usuarios reales en capturas. Para comparar usa la misma vista, escala y scroll.
2. Con Chrome DevTools espera contenido y fuentes. Captura 390 × 844, 768 × 1024 y 1440 × 900. Comprueba innerWidth, scrollWidth y el tamaño del archivo. Si no puedes emular un ancho, registra el real.
3. Compara la tarea principal, primer contenido útil, contorno de foco, texto cortado, solapamientos, contraste sobre arte y coste visual. Recorre con teclado y prueba al menos una interacción de cada control cambiado.
4. Prueba alias de 64 caracteres, vacíos, error, privacidad y movimiento reducido cuando apliquen. En el ranking comprueba empates, primera fila y botón flotante. En el editor comprueba el acceso al alias.
5. Conserva la línea base y guarda capturas nuevas en una carpeta separada. Registra ruta, ancho, pasos, observación, severidad y criterio verificable. Si se pidió implementar, corrige y repite. Si solo se pidió auditar, entrega hallazgos sin tocar el producto.
