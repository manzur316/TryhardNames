# Biblioteca de Gaming Passport

Abre [index.html](index.html) directamente desde la copia local del repositorio. Funciona sin red. La página enlaza los originales y no incluye copias de las imágenes. El buscador acepta el nombre, la colección o parte de la ruta.

- Para comprobar siluetas y bordes, alterna los fondos claro y oscuro a 24, 48, 96 y 160 px. El tamaño indica el lado máximo en píxeles CSS. Usa el enlace a la imagen para ver el original.
- El filtro de 1 MiB identifica candidatos a optimización. El canal alfa indica capacidad de transparencia. Verifica visualmente el recorte en ambos fondos.
- La ruta seleccionable es la que usa la aplicación. Una entrada en el catálogo no implica licencia, aprobación artística, recompensa desbloqueada ni verificación de cuenta.

## Incorporar recursos

1. Usa únicamente arte publicable del proyecto. Excluye archivos personales, subidas de usuarios y borradores privados. Guarda originales de producción bajo `apps/web/public/passport/` o `apps/web/public/gaming-passport/`. Se leen PNG, WebP, AVIF, GIF y JPEG.
2. Añade los nuevos recursos al índice de Git antes de regenerar. El catálogo toma los nombres de marcos y fondos del registro de la aplicación cuando existen. Para nuevos grupos de arte, revisa la función `category` del generador.
3. Desde la raíz, con las dependencias del proyecto instaladas, ejecuta `node scripts/design/library.mjs`. Para cambiar el diseño edita `scripts/design/library.template.html` y vuelve a generar.
4. Comprueba el resultado con `node scripts/design/library.mjs --check`. El índice incluye una huella del contenido para detectar sustituciones de igual tamaño. Versiona el HTML actualizado junto con el arte.
