# TryhardNames · Instrucciones de proyecto

Responde al propietario en español. Respeta el idioma actual de cada superficie del producto, en inglés por defecto. Revisa el estado de Git y las instrucciones más específicas antes de editar. Conserva trabajo ajeno y separa los cambios por alcance.

## Trabajo visual

En encargos visuales lee [la guía](docs/design/ART_DIRECTION.md) y consulta el [estudio local](docs/design/index.html). Activa las skills pertinentes de [.agents/skills](.agents/skills). Si aún no aparecen en el selector, lee directamente el SKILL.md correspondiente. No cargues las ocho por rutina.

- Para una pantalla nueva o un rediseño sustancial usa `tryhard-art-direction` y `tryhard-design-system`. Fija la tarea primaria, requisitos de privacidad y referencias. Haz un boceto antes de implementar si la composición todavía está abierta.
- Para arte original usa `tryhard-image-generation` con ImageGen. Para una colección de logros o rangos usa `tryhard-badge-designer`. Para previews públicas usa `tryhard-profile-cards`. Inspecciona la [biblioteca](docs/design/library/index.html) y conserva el estilo del conjunto.
- Para pasar del diseño al producto usa `tryhard-gaming-ui` y, cuando haya movimiento, `tryhard-animations`. Conserva tipografía editable, controles nativos y estados reales. Resuelve áreas vacías con jerarquía, arte funcional o un estado vacío útil. Evita incrustar capturas como interfaz, números inventados y adornos que oculten controles.
- Para cerrar cambios visibles usa `tryhard-visual-qa`. Compara el resultado renderizado con el referente, corrige las diferencias relevantes y vuelve a comprobar. Registra los anchos probados y cualquier estado que siga sin comprobarse. Para una auditoría sin cambios, informa los hallazgos.

## Delegación y herramientas

El propietario autoriza delegar trabajo paralelo y generar imágenes para TryhardNames. En tareas complejas con partes independientes, delega según convenga dirección artística, producción de recursos, implementación o revisión. Define entregables y archivos distintos por responsable. El agente principal integra el trabajo, verifica el resultado y comunica pendientes. Para cambios pequeños actúa directamente.

Usa Figma para nodos, bibliotecas o prototipos editables, Canva para material social y Blender para geometría o animación 3D cuando ayuden al encargo y estén disponibles. Consulta las skills correspondientes. Evita enviar datos privados o secretos y no compartas archivos, publiques mensajes o despliegues fuera del alcance autorizado. Un conector instalado puede requerir autenticación.

## Entorno único

El propietario autorizó cambios en la producción existente de TryhardNames y pidió trabajar solo allí. No crees ni uses staging, despliegues de preview, workers de prueba, bases o proyectos adicionales, ni cargues usuarios o datos de ejemplo en producción. Verifica el destino antes de escribir. Revisa los efectos automáticos de GitHub y Vercel antes de publicar. Conserva los recursos existentes. Para las comprobaciones sin conexión usa compilación, análisis y pruebas unitarias. Nunca ejecutes resets, semillas o suites con fixtures contra producción.

## Producto y verificación

- Consulta el plan de comunidad en `docs/product/PASSPORT_COMMUNITY_PLAN.md` cuando esté disponible para seguir las fases. Distingue boceto, implementación local, prueba conectada y producción. Una fase pausada solo se retoma cuando lo pide el propietario.
- En Gaming Passport respeta la proyección pública y los permisos independientes de directorio y buscadores. No infieras consentimiento de un perfil enlazable. No atribuyas verificación, recompensas, proveedores o puntuaciones sin datos válidos. Los ejemplos ficticios se quedan en pruebas y diseños.
- Desde la raíz ejecuta `node scripts/design/check.mjs` al cambiar el estudio. Para web usa las pruebas aplicables, `npm.cmd test`, `npm.cmd run lint --prefix apps/web` y `npm.cmd run build`. Para API usa `npm.cmd run test:api` y pruebas específicas. Distingue las comprobaciones simuladas de las reales.
- Conserva las capturas base. Registra nuevas revisiones en una carpeta diferente. No incluyas datos personales, sesiones o archivos de entorno en evidencias.
