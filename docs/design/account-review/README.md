# Acceso y cuenta

Las pantallas de acceso y registro reutilizan las ilustraciones Passport e Identity de Explore TryHardNames, con campos de 50 px y mensajes de error junto a los controles. En Cuenta, el único enlace al editor se integra en la tarjeta de Gaming Passport. El panel de sesión y la lista de nombres guardados conservan sus funciones.

| Vista | Escritorio | Móvil |
|---|---|---|
| Acceso | [1440](sign-in-1440.png) | [390](sign-in-390.png) |
| Registro | [1440](sign-up-1440.png) | [390](sign-up-390.png) |
| Cuenta | [1440](account-1440.png) | [390](account-390.png) |

También se verificó el [tema claro a 768 px](sign-up-768.png). La prueba en memoria recorrió los tres componentes a 320, 390, 768, 920 y 1440 px, sin desbordamiento horizontal. Incluyó autoComplete, noindex, apertura de favoritos vacíos, fallos simulados al usar el botón de Google, cerrar sesión y cargar el borrador.

Para repetir la comprobación usar `node docs/design/account-review/offline.mjs` con Chrome y Playwright Core disponibles. El primer argumento opcional admite la URL file: local del módulo Playwright Core. Las capturas se regeneran. La prueba utiliza contextos en memoria sin cuentas ni datos de usuario. La red está deshabilitada y el repositorio y cliente se sustituyen durante la compilación en memoria. No se verificaron sesiones reales ni llamadas externas.
