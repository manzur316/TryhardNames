---
name: tryhard-profile-cards
description: "Diseña tarjetas de identidad y vistas previas compartibles de Discord para TryhardNames, con PNG dinámico, Open Graph y consentimiento. Para fichas internas usa la skill de interfaz."
---

# Tarjetas de perfil

Desde la raíz del proyecto, consulta [la guía de arte](../../../docs/design/ART_DIRECTION.md) y las instrucciones de AGENTS.md.

1. Lee api/index.mjs, apps/api/src/services/communityPage.mjs, apps/api/src/services/passportCard.mjs y apps/web/src/seo/community.js. Traza la consulta de permisos hasta el PNG, con una comprobación nueva en cada petición. Para personalizar exige indexable=true y coincidencia del slug solicitado. La opción listed solo controla el directorio.
2. Limita la composición de 1200 × 630 a la identidad autorizada, el identificador y las plataformas públicas. Deja texto variable en el renderizador. Evita cargar avatares de URL arbitraria o interpolar texto de usuario como marcado.
3. Comprueba la imagen reducida a 300 px, nombres largos, glifos no soportados, caracteres especiales y extremos del contador. Valida jerarquía y legibilidad antes de añadir decoración.
4. Verifica HTML sin JS, URL absoluta, MIME, proporciones, OG y caché. Prueba permiso retirado con la misma URL, suspensión, 404, 429 y error temporal. Una tarjeta genérica nunca debe incorporar identidad privada.
5. Ejecuta node --test apps/api/tests/communityPreview.test.mjs y comprueba el PNG real. Registra por separado si se probó en Discord. No publiques en canales externos sin autorización.
