# v46 · Guardar e insertar plantillas

## Guardar el diseño completo en la agencia

Con una cuenta administradora, haz clic derecho sobre el lienzo o una imagen. En móvil, mantén el dedo quieto durante un instante. Elige **Guardar diseño completo en la agencia**, pon un nombre y una colección y pulsa **Guardar en plantillas**.

Se guardan todas las capas, también las ocultas, el fondo, los recortes y las fuentes incrustadas. No depende de lo que estuviera seleccionado. **Agregar contenido a la agencia** conserva sus opciones para guardar solo una imagen, una selección o un estilo.

Mover el dedo cancela la pulsación mantenida. Las opciones también siguen accesibles desde **•••** en la selección.

## Reutilizar contenido sin empezar de nuevo

Abre **Imágenes → Insertar plantilla** o **Añadir → Insertar plantilla**. El mismo acceso aparece en el menú contextual del lienzo.

1. Selecciona una plantilla publicada de la agencia.
2. Elige **Toda la plantilla** (sus capas visibles), **Solo textos** o **Elegir elementos**. Esta última opción permite seleccionar un título concreto y recuperar elementos ocultos en la original.
3. Pulsa **Añadir al flyer actual**.

El proyecto conserva su nombre, identificador, dimensiones, fondo y capas anteriores. Los nuevos elementos mantienen su proporción y su distribución, centrados en el formato actual. Se añaden por encima del contenido anterior y permanecen seleccionados para moverlos. **Deshacer** retira toda la inserción en un paso.

El fondo de la plantilla es opcional. **También añadir el fondo como imagen** crea una imagen independiente, de hasta 2048 px por lado, con el aspecto de ese fondo. Puede tapar el diseño anterior, pero no lo elimina. Los demás elementos siguen siendo capas editables. Las letras integradas en una fotografía no se convierten en texto editable.

Ejemplo: para reutilizar un título navideño, usa **Elegir elementos** y marca únicamente ese título. Tu texto anterior se conserva hasta que decidas eliminarlo.

## Publicación y compatibilidad

No requiere SQL. Mantiene los permisos y el almacenamiento privados existentes: solo administradores publican; las cuentas aprobadas insertan las plantillas disponibles. Se vuelve a comprobar la publicación al añadir contenido. Cambiar de sesión o proyecto invalida una revisión pendiente.

Las inserciones crean identificadores y grupos independientes; reutilizan fuentes idénticas y separan fuentes de nombre coincidente con datos distintos. Los límites existentes de 200 capas, 25 fuentes incrustadas y 23,9 MB se comprueban antes de modificar el proyecto. No se inserta contenido durante una sesión de ayuda compartida.

**Plantillas** desde Inicio/Diseño conserva su función de crear un proyecto nuevo. La nueva ruta **Insertar plantilla** añade al proyecto abierto.

## Verificación

`npm --prefix tests run test:templates:v46` ejecuta pruebas de navegador sobre el código real, con Supabase simulado. No escribe en cuentas ni almacenamiento de producción. Incluye publicación completa, inserción por selección, fuentes con nombres iguales, recortes/opacidad, deshacer/rehacer, acceso aprobado, revocación, límites y gestos móviles. Las capturas se generan en `test-output/templates-v46/`.

Usa `DIVAS_TEST_BROWSER` para indicar un Chromium instalado. Para comprobar el paquete servido: `node scripts/build-static.mjs` y `npm --prefix tests run test:delivery`.
