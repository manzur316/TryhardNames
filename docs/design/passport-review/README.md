# Gaming Passport · revisión del 22 de diciembre de 2026

Prueba de interfaz local con Chrome sin perfil personal y Vite en el puerto 4421. Las respuestas de Supabase se simulan en el navegador, incluidos el propietario, sus permisos y los juegos. La red externa se bloquea. Algunos logotipos remotos muestran su alternativa y se utilizan las fuentes de reserva del sistema. El nombre NovaVale y todas las cifras son ficticios.

## Evidencia de escritorio, tableta y móvil

| Vista | Editor /gaming-passport | Perfil /id/novavale | Inicio del campo Alias, antes → después |
| --- | --- | --- | --- |
| 390 × 844 | [Editor](editor-390.png) | [Perfil](profile-390.png) | 1121 → 738 px |
| 768 × 1024 | [Editor](editor-768.png) | [Perfil](profile-768.png) | 974 → 693 px |
| 1440 × 900 | [Editor](editor-1440.png) | [Perfil](profile-1440.png) | 714 → 707 px |

- **Acceso a la identidad.** En móvil la edición precede a los juegos. Edit abre Identity y centra el foco en Alias. La cámara del retrato abre Avatar URL. Los dos controles de edición quedan fuera del PNG. Al cambiar los campos se ofrece otra acción de guardar debajo del formulario.
- **Apariencia.** [Selector a 390 px](appearance-390.png). Los tres aspectos del borrador local reutilizan fondos y marcos originales de la biblioteca. El propietario puede seguir seleccionando fondo, marco y color por separado. Los cambios requieren guardado.
- **Comparación con [el concepto](../concepts/passport.png).** La cabecera reserva el lado derecho al paisaje. La línea de acento separa la identidad y los juegos. Las cuatro plataformas aparecen en una banda, llevan a su propia sección y conservan el estado de actualización. Se ajustó la rejilla para eliminar huecos entre tarjetas estrechas y paneles de estadísticas. [Detalle de cuentas](accounts-1440.png).
- **Datos y privacidad.** Se eliminaron las señales repetidas de estado del borrador. La etiqueta de confianza solo aparece en cuentas admitidas. El [diálogo de publicación](privacy-390.png) separa los datos del perfil, la inclusión en el directorio y el permiso de indexación. La prueba activa el listado sin activar buscadores.
- **Progresión.** El boceto muestra puntos y premios de ejemplo. La interfaz reserva el espacio de comunidad bajo la cabecera publicada y fuera de la exportación privada. Las capturas iniciales corresponden al estado sin ese panel.
- **Casos límite.** En 320 px se probaron 64 caracteres de alias, 200 de biografía, un avatar fallido y la variante clara del editor. No hubo desplazamiento horizontal. Con textos extremos Alias puede seguir debajo del primer pliegue, pero Edit lleva directamente al campo. La prueba usa movimiento reducido.

## Repetición local

En PowerShell desde la raíz con Chrome instalado y dependencias web disponibles. La prueba actualiza las nueve capturas de esta carpeta. Para conservarlas, revisar los cambios antes de validarlas de nuevo.

```powershell
npm.cmd install --prefix node_modules/passport-review --ignore-scripts --no-audit --no-fund playwright-core@1.57.0
node apps/web/tests/gaming-passport/passport-studio.browser.mjs ([uri](Resolve-Path node_modules/passport-review/node_modules/playwright-core/index.mjs).Path).AbsoluteUri
```

Validar por separado el teclado de un dispositivo físico, la exportación del PNG con recursos externos, las conexiones a proveedores, la sesión real de Supabase, los permisos de publicación y el despliegue. La simulación local no sustituye esas comprobaciones.
