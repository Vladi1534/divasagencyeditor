# Divas Agency Editor

## v52 · Panel de la agencia

Entra en [Mi panel](https://divas-agency.com/editor) y selecciona **Abrir editor** para ver los proyectos. La opción **Mi panel** permite regresar. El tema inicial es claro. El botón de la luna guarda la preferencia de la cuenta. La portada pública conserva el diseño claro.

| Rango | Acceso |
| --- | --- |
| Emisora | Perfil, editor y consultas a la agencia |
| Dueña | También puede aprobar y rechazar solicitudes, ver fichas de emisoras, responder consultas, pedir soporte técnico y publicar cambios en la portada |
| Administrador | Además gestiona rangos, contraseñas, cuentas, visitas y recursos, y responde consultas técnicas |

Comparte [el registro](https://divas-agency.com/editor#solicitar) desde **Emisoras**. La solicitante confirma su correo y el equipo revisa su solicitud. La aprobación da acceso de emisora. Los registros y aprobaciones se cuentan por separado. Los perfiles se completan después de entrar. Solo el administrador puede asignar el rango de dueña en **Cuentas y rangos → Activas → Rango y otras opciones**. El cupo de producción queda sin límite interno. Siguen vigentes las cuotas del proveedor.

En **Editar portada**, elige un MP4 o WebM de hasta 50 MB para BuzzCast, Salsa o Café. **Vista previa** muestra los archivos locales y el texto en una copia de la portada. **Publicar cambios** sube los videos y guarda la versión. Si otra persona ha publicado, vuelve a abrir el formulario. Al retirar un video el logo vuelve a ser estático. Los videos publicados se pueden ver sin cuenta. El contenido que se está editando se descarta al salir sin publicar.

El buzón **Soporte** permite responder, resolver y reabrir consultas. Usa **Actualizar** para revisar respuestas. Las consultas técnicas de la dueña se comparten con administración y las consultas de las emisoras se comparten con la dueña y administración.

En producción ya están aplicados [15-divas-panel.sql](supabase/15-divas-panel.sql) y [16-divas-altas.sql](supabase/16-divas-altas.sql). En una instalación nueva se aplican una vez después de configurar cuentas y rangos. El bucket privado `divas-guides` solo permite a visitantes solicitar enlaces temporales para videos asociados a la portada publicada. Mantén la dirección del editor en los ajustes de la agencia y en Supabase Auth. La compilación sigue usando `node scripts/build-static.mjs`.

## v51 · Visitas a la portada

La portada publicada registra una visita en Supabase cuando se hace visible. Guarda solo la hora del último intento en el navegador para evitar recargas duplicadas durante 30 minutos por origen. Con almacenamiento de sesión solamente, el intervalo se aplica por pestaña. No hay eventos programados ni rastreo entre dispositivos. Si se bloquean ambos tipos de almacenamiento o falla la red, la portada sigue disponible y la visita puede quedar sin contar.

En **Cuentas y solicitudes → Visitas a la portada**, la administración puede consultar hoy, los últimos siete días (incluido hoy) y el total desde la instalación. **Actualizar** vuelve a consultar. Son visitas aproximadas. Un mismo navegador puede volver a contar después de 30 minutos y la API pública de incremento no proporciona verificación de personas únicas.

En una instalación nueva, aplica una vez [14-divas-visitas.sql](supabase/14-divas-visitas.sql) después de la configuración de cuentas. El proyecto de producción ya lo tiene aplicado. La tabla privada guarda un único total por día de Santiago. La llamada pública solo suma uno y no recibe información personal como parámetros. Los servicios de alojamiento pueden generar sus propios registros técnicos. Los dominios admitidos están en el SQL y en `assets/portada/visitas.js`. El uso real genera actividad en la base, sin garantía de impedir la pausa del plan gratuito.

## v49 · Portada de la agencia y acceso de integrantes

La dirección principal muestra la presentación de Divas, BuzzCast, Salsa y Café, las preguntas frecuentes y los enlaces de contacto. La portada no abre proyectos ni carga el SDK del editor. Los textos y datos públicos están en `portada.html`. Los estilos, la imagen ilustrativa y las fuentes con sus licencias están en `assets/portada/`.

**Iniciar sesión** lleva al acceso del editor. El cliente comprueba la sesión y la membresía activa con Supabase antes de mostrar las herramientas. Las solicitudes pendientes continúan en la vista de cuenta. Al cerrar sesión se vuelve a la portada. Los enlaces anteriores de solicitud, confirmación de correo, contraseña y video siguen funcionando. Los proyectos locales de invitada no se borran ni se mezclan con una cuenta.

La compilación genera `public/index.html` a partir de la portada y `public/editor.html` a partir de la fuente histórica `index.html` y la integración de acceso de `scripts/`. **Sirve únicamente la carpeta generada**. El HTML fuente del editor conserva el entorno sin conexión para las pruebas antiguas. Los datos privados siguen protegidos por los permisos del servidor. No se requieren cambios en Supabase.

Para comprobar la versión publicada en un entorno local, ejecuta `node scripts/build-static.mjs` y sirve `public/`. Para las pruebas de integración, instala las dependencias con `npm ci --prefix tests`, instala Chromium con `node tests/node_modules/playwright/cli.js install chromium` y ejecuta `npm --prefix tests run test:delivery`. Se simulan las respuestas de Supabase y se prueban el inicio de sesión, la aprobación de cuentas, Video y Manuales sin escribir en producción.

## v46 · Plantillas dentro de tu flyer

Clic derecho en PC o pulsación mantenida en móvil → **Guardar diseño completo en la agencia** (administración). **Imágenes → Insertar plantilla** permite añadir todo el contenido visible, solo textos o elementos concretos al proyecto abierto. Conserva el flyer actual, con fondo opcional y deshacer en un paso. Sin SQL. [Guía v46](docs/PLANTILLAS-v46.md).


## v45 · El vídeo primero en móvil

La interfaz móvil usa una sola cabecera, un lienzo grande y cinco acciones con icono y nombre. Seleccionar o arrastrar ya no abre paneles; **Editar**, **Quitar fondo**, **Añadir**, **Capas** y **Más** muestran solo el grupo elegido. **Listo** devuelve el espacio al vídeo. La línea de tiempo muestra una pista y **Ampliar** permite trabajar con todas.

El menú **Divas Video ···** reúne nombre, formato, calidad, fondo, Mis proyectos, Guardar y respaldos. La comparación del recorte queda junto a sus ajustes y **Confirmar / Cancelar** permanecen accesibles. **Ampliar vista previa** oculta las herramientas. Los controles se redistribuyen para móvil vertical, horizontal y teclado abierto; los ajustes de PC siguen disponibles. Los proyectos reabiertos muestran un fotograma visible del primer elemento.

Sin SQL ni cambios en cuentas o formatos de guardado. Se publica **el proyecto completo**, incluidos `assets/divas-video-mobile.js` y `assets/divas-video-mobile.css`; reemplazar solo el index no basta. [Guía v45](docs/VIDEO-MOVIL-v45.md) · [Pruebas](tests/README-video.md).

Editor estático para proyectos, recursos privados de agencia y flyers editables. El acceso y los archivos compartidos utilizan la instalación Supabase existente. Cloudflare Workers publica el paquete estático completo mediante la configuración del repositorio.

## Publicación en Cloudflare

El comando de despliegue es `npx wrangler deploy`, ejecutado desde la raíz del repositorio. `wrangler.jsonc` prepara automáticamente `public/` con `index.html`, `editor.html`, la plantilla y **todos los archivos de assets/**. El empaquetado falla si falta un módulo esencial de Manuales o Video. No se requieren dependencias de compilación ni otro SQL para esta corrección.

No publiques solo el HTML: los botones de Manuales y Video necesitan sus módulos, estilos y bibliotecas locales. Un despliegue verde debe comprobarse abriendo ambos botones en la web publicada. `public/` se genera; no se edita ni se sube a Git.

## v44 · Detalles del logo, herramientas claras y seis familias de flyers

**Quitar fondo → Blanco** prepara ahora **Solo el fondo exterior**, que conserva las zonas blancas encerradas dentro del logo. **Ese color en toda la imagen** sigue disponible para chroma. Los respaldos anteriores mantienen su modo original; vuelve a elegir Blanco para probar los ajustes nuevos. Antes/después, confirmación, deshacer y exportación utilizan el mismo recorte. La vista pausada tiene más resolución que la reproducción para facilitar la revisión de bordes.

Las herramientas de vídeo tienen iconos y nombres en una columna en PC y una barra inferior desplazable con **Más / Volver** en móvil. El panel muestra una herramienta a la vez y se cierra con × para recuperar el lienzo. **Texto → Crear un texto independiente** funciona incluso en un proyecto vacío. **Medios** reúne importación, animar el flyer y respaldos. **Tiempo** ofrece los botones Superponer / En secuencia también en móvil.

Supr y Retroceso eliminan la selección; Ctrl/⌘ D duplica; Ctrl/⌘ Z deshace; Ctrl/⌘ Shift Z o Ctrl Y rehace; Ctrl/⌘ S guarda; las flechas mueven 1 píxel, o 10 con Shift; Espacio reproduce; S divide; Esc cancela el recorte o deselecciona. Mientras escribes, las teclas editan ese campo. Las capas bloqueadas se respetan.

**Crear flyer → Sorpréndeme** recorre seis familias de composición sin repetir las últimas cinco: portada, revista, escenario, invitación, noche y editorial. Reserva áreas de lectura, combina tipografías, añade detalles temáticos y conserva los logos **Salsa, Café y BuzzCast** como tres capas independientes. Prefiere los logos conservados del proyecto o los autorizados del catálogo; los iconos de aplicación que ya incluía la plantilla sirven de respaldo local. Adapta las posiciones a 1:1, 9:16, 16:9 y 1428 × 400. «Conservar mi distribución» sigue respetando el diseño existente.

No requiere SQL ni cambios de cuentas. No es segmentación con IA: un blanco que toca el fondo puede seguir siendo ambiguo, y aumentar la resolución de vista previa no inventa detalle del original. Es una implementación propia de edición web; no incorpora código de CapCut ni funciones de pago ajenas. Ver [pruebas v44](tests/README-video.md).

## v43 · Arrastrar, superponer y adaptar fotos

Una foto o vídeo de la **Secuencia** se puede arrastrar a una capa independiente, al panel **Capas** o de vuelta a la secuencia. Antes de soltar aparece la acción que se realizará. **Superponer**, **En secuencia** y **Usar como fondo** ofrecen el mismo flujo sin arrastrar. Las conversiones se deshacen en un paso; conservan el archivo original y los efectos.

**Completa / Llenar / Adaptar** están junto al lienzo. Adaptar conserva toda la foto y rellena el espacio con una copia desenfocada, sin estirarla; funciona al cambiar entre 1:1, 16:9 y 9:16 y también en la exportación. Las nuevas fotos opacas de la secuencia usan ese encuadre automáticamente; los logos transparentes conservan su transparencia. No requiere SQL. Consulta [el flujo y sus límites](docs/DIVAS-VIDEO.md).

## v42 · Recorte comprobable y capas delante/detrás

**Quitar fondo** identifica siempre el elemento seleccionado y ofrece **Antes / Después / Comparar / Transparencia**. Elegir un color prepara una vista previa; **Confirmar recorte** la aplica y **Cancelar** conserva el estado anterior. El indicador avisa cuando el color casi no aparece. Los botones de colores se ven también en tema oscuro.

**Capas** permite arrastrar el orden o usar **Delante / Detrás**, incluso respecto al vídeo principal. El orden visual se guarda, se exporta y viaja en el respaldo sin modificar los tiempos. Si el elemento seleccionado no aparece en el momento actual, **Ver esta capa** lleva a su fotograma. No requiere SQL. Consulta [la guía de Divas Video](docs/DIVAS-VIDEO.md).

## v41 · Mis proyectos: diseños y vídeos juntos

El inicio reúne diseños y vídeos con filtros visibles **Todos / Diseños / Vídeos**, búsqueda, orden, miniaturas y duración. Cada tarjeta abre su editor. **Mis proyectos** dentro de Video regresa a ese inicio; **Crear video** empieza uno nuevo sin reemplazar el anterior. Los vídeos ya guardados aparecen automáticamente en su cuenta y navegador, sin migración ni SQL. Su menú permite descargar el respaldo y eliminarlos. Los diseños de cuenta siguen en Supabase; los vídeos siguen en el dispositivo y se identifican como tales.

La lista usa solo resúmenes, sin cargar los clips al inicio. Se actualiza al guardar, eliminar, volver a la página o recibir cambios de otra pestaña.

## v40 · Vídeo con capas y recorte de fondo

Botón destacado **Quitar fondo** con cuentagotas, detección de color uniforme, bordes suaves y comparación. Añade capas de vídeo, imagen y texto, línea de tiempo, animación entre dos poses, audio independiente, máscaras y deshacer/rehacer. Los proyectos v39 siguen abriendo. No requiere SQL. Consulta [la guía de Divas Video](docs/DIVAS-VIDEO.md).

## v38 · Del manual al flyer

- Biblioteca privada desde el inicio y desde **☰ → Manuales → flyers**.
- PDF por página; Word `.docx` y texto `.txt` por sección.
- Administración: subir, renombrar, archivar y eliminar. Las cuentas aprobadas pueden consultar documentos disponibles y crear sus propios flyers.
- Tres composiciones Divas, fondos de la agencia, logo oficial y marca de agua como capas separadas.
- Cuatro formatos: 9:16, 1:1, 16:9 y 1428 × 400.
- El texto largo se distribuye en una serie. Se puede guardar un flyer o la serie completa.
- Los proyectos conservan el documento y página de origen; **☰ → Ver documento de origen** vuelve a abrirlos.

### Activación

1. Ejecuta completo [supabase/13-divas-documentos.sql](supabase/13-divas-documentos.sql) en el SQL Editor del proyecto Supabase que ya usa el editor. Es una migración adicional, no una reinstalación. No modifica las cuentas, proyectos ni recursos existentes.
2. Publica el contenido de **public/** generado por la compilación. Esta versión incluye el lector PDF local; reemplazar solo `index.html` no basta.
3. Entra como administrador, abre Manuales → flyers y sube el documento. No hace falta crear otro usuario ni compartir claves privadas.

La configuración crea `divas_documents` y el bucket **privado** `divas-documents`. Requiere las funciones de autorización de la instalación Divas anterior. Si se ejecuta en otro proyecto, muestra un error claro y revierte la migración.

Consulta [la guía de documentos](docs/MANUALES-Y-FLYERS.md) para el uso, los límites y los detalles del guardado.

### Desarrollo local

Sirve la raíz por HTTP, por ejemplo `python3 -m http.server 8080`. Abre `http://localhost:8080`. El lector PDF usa módulos y un worker; abrir el HTML con `file://` no es un modo de ejecución admitido.

### Pruebas

En `tests/` están las comprobaciones de PostgreSQL/RLS y de navegador con Supabase simulado. No escriben en producción. Las dependencias de pruebas se instalan aparte; no intervienen en la publicación estática.

```sh
npm --prefix tests install
npm --prefix tests exec playwright install chromium
npm --prefix tests test
```

Para usar un Chromium ya instalado, define `DIVAS_TEST_BROWSER` con su ruta. Las capturas y los resultados se guardan en `test-output/`.

La prueba de publicación sirve exclusivamente la carpeta generada: ejecuta `node scripts/build-static.mjs` y después `npm --prefix tests run test:delivery`. Comprueba los módulos y sus tipos de contenido, abre Video y Manuales en móvil y escritorio, y verifica que SQL, pruebas y configuración no se incluyan como archivos públicos.

## Divas Video · v39

Incluye la biblioteca Manuales → flyers de v38 y el editor de video de v39. Publica el contenido de `public/` tras compilar. Video guarda sus proyectos en este navegador; Manuales utiliza la migración `supabase/13-divas-documentos.sql`.

Consulta [Divas Video](docs/DIVAS-VIDEO.md) y [pruebas de video](tests/README-video.md).

**Taller de Navidad (v48).** Desde **Mis proyectos → Crear flyer de Navidad** se abre una propuesta en formato historia. **Generar otra** explora seis colecciones; el selector permite volver a una concreta. Puedes editar una frase, desactivar *Estilo Divas* o cambiar el formato en *Formato y recursos*. **Usar esta idea** guarda una copia editable. En un proyecto abierto, **Diseño → Crear flyer de Navidad** parte de sus textos y fotos. En **Añadir → Adornos → Navidad** hay ilustraciones de la colección para colocar por separado.

Cada composición nueva reserva espacio para el logo de Divas y para Salsa, Café y BuzzCast. Una cuenta aprobada que active recursos de agencia también puede incluir las variantes publicadas y vigentes: juntas (hasta tres extras), una firma alternada o solo la principal. Quien administra puede indicar el **Uso del logo en flyers automáticos** al editar un recurso en la categoría Logos. Las tres plantillas guiadas también rellenan los espacios de logo vacíos. El modo *Conservar mi distribución* respeta las capas existentes. No se necesita una migración SQL.
