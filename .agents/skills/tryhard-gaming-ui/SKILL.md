---
name: tryhard-gaming-ui
description: "Implementa interfaces React de Gaming Passport, directorio y clasificaciones a partir de bocetos o diseños. Aplica al diseño responsive y sus interacciones."
---

# Interfaz de juego

Desde la raíz del proyecto, consulta [la guía de arte](../../../docs/design/ART_DIRECTION.md) y las instrucciones de AGENTS.md.

1. Inspecciona apps/web/src/gaming-passport/components, apps/web/src/pages y la ruta en App.jsx. Parte del componente real y conserva las comprobaciones de autorización.
2. Descompón la referencia en fondo decorativo, contenido HTML, navegación, estados y acciones. Usa imágenes para ilustración, CSS para superficies y componentes accesibles para controles. Si hay enlace de Figma, consulta el nodo concreto con figma:figma-design-to-code.
3. Prueba primero el ancho de 390 px. Coloca la búsqueda antes de la cuadrícula, muestra el puesto con su puntuación y permite editar el alias sin recorrer una colección de juegos. Respeta áreas seguras y botones flotantes.
4. Implementa carga, cero resultados, error, acceso privado, sesión cerrada y alias largo. Solo muestra verificaciones, posiciones y plataformas procedentes de la proyección permitida. No uses datos ficticios fuera de pruebas y bocetos.
5. Ejecuta pruebas y build apropiados, abre la ruta real y pasa la revisión a $tryhard-visual-qa. Entrega evidencia de escritorio y móvil, controles accionables y diferencias deliberadas.
