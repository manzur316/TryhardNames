---
name: tryhard-animations
description: "Diseña animaciones accesibles de premios, menús, tarjetas y transiciones de TryhardNames. Úsala para movimiento funcional o decorativo, no para ilustración estática."
---

# Movimiento

Desde la raíz del proyecto, consulta [la guía de arte](../../../docs/design/ART_DIRECTION.md) y las instrucciones de AGENTS.md.

1. Nombra el evento y el estado final. Selecciona la duración en docs/design/tokens.css. Usa una transición breve para respuesta a controles y una entrada única para un logro recién obtenido.
2. Anima transform y opacity en CSS si bastan. Para una gema 3D usa geometría, cámara e iluminación reales cuando se requiera rotación volumétrica. Si el encargo incluye un archivo de Blender o prototipo de Figma, trabaja con una copia y usa la integración disponible.
3. Evita bucles distractores, destellos, cambios de layout y bloqueos del foco. Mantén visible la información si falla el efecto. Cancela temporizadores al desmontar y evita reproducir la recompensa en cada actualización.
4. En prefers-reduced-motion elimina desplazamientos, parallax y reproducción automática, y muestra el estado final inmediatamente. Verifica teclado, móvil y reentrada a la ruta.
5. Entrega evidencia del inicio y final, duración y comportamiento reducido. Distingue una animación real de una propuesta estática.
