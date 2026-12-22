---
name: tryhard-design-system
description: "Mantiene el sistema de diseño de TryhardNames, sus tokens, tipografías, contrastes, temas y estados compartidos. Úsala al cambiar patrones comunes o componentes reutilizables."
---

# Sistema visual

Desde la raíz del proyecto, consulta [la guía de arte](../../../docs/design/ART_DIRECTION.md) y las instrucciones de AGENTS.md.

1. Compara docs/design/tokens.css con apps/web/src/index.css y apps/web/src/gaming-passport/passport.css. Traza el valor computado del componente y reutiliza el token semántico más cercano.
2. Aplica data-th-design al contenedor de prototipos. Para migrar producto, limita el alcance y preserva estilos de los generadores. Mantén los temas oscuro y claro y los estados normal, foco, activo, desactivado, error y verificado.
3. Comprueba contraste de texto normal de al menos 4.5 a 1 y de controles relevantes de 3 a 1. Mide sobre la zona más clara de una portada oscura. Añade respaldo sólido si el recorte puede comprometerlo. Evita depender solo de color.
4. Comprueba la fuente realmente cargada, jerarquía de alias, cifras tabulares y comportamiento de reserva. Conserva un objetivo táctil cómodo y foco visible.
5. Actualiza juntos tokens, muestra en docs/design/index.html y justificación de ART_DIRECTION.md. Revisa las rutas afectadas con $tryhard-visual-qa.
