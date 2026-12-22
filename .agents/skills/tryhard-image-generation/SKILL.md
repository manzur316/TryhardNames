---
name: tryhard-image-generation
description: "Produce imágenes originales de TryhardNames con ImageGen para portadas, marcos, avatares e ilustraciones. Evita usarla para texto dinámico, controles o iconos básicos."
---

# Arte original

Desde la raíz del proyecto, consulta [la guía de arte](../../../docs/design/ART_DIRECTION.md) y las instrucciones de AGENTS.md.

1. Busca primero en docs/design/library/index.html. Elige un recurso existente cuando encaje. Para un diseño nuevo define proporción, destino, silueta, material, foco y zonas libres.
2. Usa la skill imagegen con la herramienta de imágenes disponible. En un encargo múltiple separa cada archivo. Para ediciones inspecciona el original y úsalo como referencia. Solicita transparencia real para marcos y emblemas. No incluyas texto de usuario ni datos privados en prompts.
3. Ejemplo de portada — «Panorámica de una ciudadela orbital al anochecer, aurora violeta, luces de navegación cian. Concentra las torres en el tercio derecho. Deja la izquierda oscura y despejada para el alias. Sin interfaz ni tipografía».
4. Guarda conceptos en docs/design/concepts y recursos listos para uso en apps/web/public/passport según la carpeta existente. Conserva el original. Verifica dimensiones, transparencia y peso con sharp, y comprueba el recorte real. Describe el origen y la licencia cuando reutilices material externo.
5. Actualiza el catálogo con node scripts/design/library.mjs después de incorporar al índice los recursos destinados a publicación. Comprueba que no recoja archivos privados.
