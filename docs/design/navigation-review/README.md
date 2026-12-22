# Navegación global

La referencia de inicio fija el rayo, la marca blanca y cian, tres herramientas centradas y el marcador. Las pestañas pasan a una segunda línea por debajo de 800 px. Se conservaron los accesos a tema y comunidad junto al marcador. La cabecera y el pie mantienen su superficie oscura en ambos temas para que la marca y los enlaces sean legibles.

Se verificó en Chrome local, sin red ni servidor, con React MemoryRouter, Tailwind y los componentes de producto aislados. El área entre cabecera y pie queda vacía intencionalmente. Las capturas usan la tipografía local de reserva porque la fuente DM Sans remota no se descargó.

- 1440, 1100, 1024, 800, 768, 390, 381 y 320 px. Sin desbordamiento horizontal. En el ancho más pequeño se usaron 480 px de alto.
- Apertura del menú, navegación con Tab, Escape y retorno del foco, cierre al navegar, enlaces de guía, pestaña activa, marcador, cambio de tema y estados de autenticación simulados. Sin conexión a cuentas.
- [Cabecera](bar-1440.png) y [móvil](bar-390.png), [menú](menu-1440.png) y [móvil](menu-390.png), [pie](footer.png).
- Para repetir, ejecutar `node docs/design/navigation-review/offline.mjs` con Chrome y Playwright Core disponibles. Puede pasarse como primer argumento una URL file: local del módulo de Playwright Core. Se regeneran las capturas de esta carpeta.

Quedan fuera de este registro la integración de la página completa, el despliegue, la carga de la fuente remota y las sesiones reales.
