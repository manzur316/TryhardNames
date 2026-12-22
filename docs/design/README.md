# TryhardNames · Fase 0

Abrir [Estudio visual](index.html) en el navegador desde la copia local. Funciona sin servidor. El selector cambia entre las nueve capturas de la [auditoría inicial](VISUAL_AUDIT.md). El botón de tema cambia el marco de revisión y la superficie detrás de la insignia. Las capturas conservan su tema original.

## Material de referencia

- [Dirección artística](ART_DIRECTION.md) y [tokens para prototipos](tokens.css). El producto conserva su CSS actual.
- [Biblioteca de recursos](library/index.html) e [instrucciones del catálogo](library/README.md).
- [Diez rangos](ranks/index.html) y [cuatro insignias de logros](achievements/README.md). El catálogo permite comparar siluetas y tamaños.
- [Passport](concepts/passport.png), [directorio](concepts/discovery.png) e [insignia Diamond](concepts/diamond.png). Originales generados con ImageGen el 22 de diciembre de 2026 para explorar una identidad de metal y cristal. La insignia deriva del boceto del Passport. El archivo transparente es un estudio horizontal para la zona de progreso.
- Los rangos, el nivel, el historial y las marcas de los bocetos son ficticios. Conservar el logotipo real. Ofrecer solo los proveedores realmente admitidos y mostrar verificación únicamente si corresponde a una cuenta con evidencia. No reutilizar el boceto entero como interfaz.

## Flujo de trabajo

Las [instrucciones del proyecto](../../AGENTS.md) asignan tareas a ocho skills locales. Para invocarlas explícitamente, ejemplos de solicitudes independientes son «Usa $tryhard-badge-designer para hacer una versión compacta de Diamond» y «Usa $tryhard-visual-qa para comprobar el directorio en móvil». En una sesión sin descubrimiento automático, señalar el archivo SKILL.md dentro de .agents/skills.

Desde la raíz, ejecutar `node scripts/design/check.mjs` tras instalar las dependencias del proyecto. La comprobación revisa metadatos de las skills y recursos, dimensiones de capturas, transparencia y sincronía del catálogo. Completar con revisión en navegador. Para comparar una nueva implementación conservar las capturas base y registrar fecha, ruta, estado, datos ficticios, ancho y resultado.

## Al retomar el producto

1. Corregir las prioridades móviles descritas en la auditoría. Mantener en pantalla la acción principal de edición y dos filas legibles de clasificación sin controles superpuestos.
2. Probar la composición de las fichas con las imágenes que admita la proyección pública y una alternativa sin avatar. La captura del borrador y el concepto de perfil público corresponden a modos distintos.
3. Completar la validación de privacidad, abuso y vistas previas con el plan de comunidad antes de presentar los bocetos como funciones activas. Para los rangos, prototipar la versión pequeña y definir el desbloqueo antes de mostrar la recompensa a jugadores.
