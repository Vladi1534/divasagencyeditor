// Solo contenido de ayuda. Las acciones de navegación reutilizan los controles de cada rango.
window.DivasGuide=(()=>{
  const topics={
    start:['Primeros pasos','¿Cómo me uno a Divas?','Elige por dónde empezar, aunque nunca hayas transmitido.',[
      ['Conoce las plataformas','Busca BuzzCast, Salsa y Café en la portada. El botón de reproducción sobre un logo indica que tiene una guía en video.'],
      ['Habla con la agencia','Abre WhatsApp y cuéntanos tu país, si ya haces directos y qué horario prefieres. TikTok te permite conocer a la agencia.'],
      ['Pide acceso','En Registrarme en Divas, escribe tu nombre, correo y contraseña. Si el correo no llega, pide ayuda por WhatsApp. Nunca compartas tu clave.']
    ],'access'],
    access:['Acceso','Entrar o registrarme','Cada chica tiene su propia cuenta y la agencia revisa las solicitudes.',[
      ['¿Primera vez?','En Registrarme, completa tus datos y repite tu contraseña de al menos 12 caracteres. Usa el enlace de confirmación más reciente.'],
      ['¿Ya tienes cuenta?','Selecciona Entrar con tu correo y contraseña. Si tu solicitud está en revisión, toca Comprobar acceso. No necesitas registrarte otra vez.'],
      ['¿No llega el correo?','Revisa spam y prueba Reenviar correo de confirmación. Si sigue sin llegar, usa el enlace de WhatsApp para solicitar el alta manual.']
    ],'recovery'],
    recovery:['Acceso','Recuperar mi contraseña','El registro y la recuperación de contraseña usan enlaces diferentes.',[
      ['Solicita tu enlace personal','Pide a administración un enlace para tu cuenta. Confirma el correo con el que te registraste.'],
      ['Abre el último enlace','Elige una contraseña nueva y repítela. Si el enlace venció o ya se usó, solicita otro. No reenvíes el enlace a nadie.'],
      ['Vuelve por la portada','Para entrar otro día, ve a Iniciar sesión. Tu enlace para elegir la contraseña es de un solo uso.']
    ],'access'],
    home:['Mi panel','Conoce tu espacio','Desde aquí puedes seguir tus transmisiones, crear diseños y pedir ayuda.',[
      ['Completa tu ficha','En Mi perfil, indica cómo te conocen en cada plataforma y tu horario habitual.'],
      ['Anota tu actividad','En Mi rendimiento, define tus metas y guarda los totales de cada día. La agencia podrá acompañar tu progreso.'],
      ['Crea o pide ayuda','Abre el editor para crear tu primer flyer. En Soporte puedes escribirle a la dueña y consultar sus respuestas.']
    ],'profile'],
    manager:['Mi panel','Gestiona tu agencia','Usa el panel para acompañar a las emisoras y actualizar la información pública.',[
      ['Invita y aprueba','Pulsa Invitar emisora y pega el enlace en su chat. En Solicitudes puedes aprobarla cuando confirme su correo.'],
      ['Acompaña a cada chica','En Rendimiento del equipo, elige plataforma y mes. Busca a una emisora y toca Ver rendimiento para consultar su historial.'],
      ['Atiende y publica','Responde consultas en Soporte. En Editar portada puedes cambiar la foto, los textos y los videos antes de publicarlos.']
    ],'team'],
    profile:['Mi panel','Completar mi perfil','Ayuda a la agencia a reconocer tu cuenta en cada app.',[
      ['Preséntate','Escribe tu nombre artístico, país y horario. Indica la zona horaria si transmites desde otro país.'],
      ['Vincula tus datos','Copia el ID que aparece en tu perfil de cada app que utilizas. Deja en blanco las demás. No incluyas contraseñas ni datos de pago.'],
      ['Guarda la ficha','Pulsa Guardar perfil. Esto actualiza tu ficha en Divas. Tu cuenta en cada plataforma conserva sus datos originales.']
    ],'account'],
    account:['Mi panel','Cuenta y apariencia','Tu perfil contiene tu presentación. Tu cuenta controla el acceso.',[
      ['Revisa tu cuenta','Pulsa tu inicial en la parte superior del panel para consultar correo, rango y opciones de contraseña.'],
      ['Elige el tema','La luna activa el modo oscuro y el sol vuelve al claro. En el editor también puedes cambiarlo desde Menú → Apariencia.'],
      ['Cierra la sesión','Espera a que terminen los guardados y usa Cerrar sesión si compartes el equipo. Los videos permanecen en el navegador donde los creaste.']
    ],'support'],
    performance:['Mi rendimiento','Registrar una jornada','Los datos se ingresan a mano. Una jornada reúne todas tus transmisiones de una misma fecha y app.',[
      ['Elige la app y el mes','En Mi rendimiento, selecciona la plataforma. Pulsa Registrar jornada y revisa la fecha en horario de Chile.'],
      ['Suma las transmisiones','Escribe las horas y los minutos reales del día y las monedas ganadas. En BuzzCast anota por separado las monedas de Sala PV.'],
      ['Guarda y comprueba','Pulsa Guardar jornada y revisa el historial. Si vuelves a transmitir hoy, edita esa fecha y escribe el nuevo total del día.']
    ],'goals'],
    goals:['Mi rendimiento','Entender mis horas y metas','Las horas reales incluyen todo el tiempo transmitido. Las válidas son las que avanzan tu meta.',[
      ['Fija tu meta del mes','Abre Definir metas y escribe las monedas y las horas válidas que quieres alcanzar. Un cero deja esa meta sin definir.'],
      ['Interpreta el avance','En BuzzCast cuentan hasta 3 horas al día. Las monedas de Sala PV se suman al total sin añadir horas. En Salsa y Café se contabiliza el tiempo registrado.'],
      ['Compara meses','Vuelve al selector de mes para ver el historial anterior. Cada plataforma conserva su propio progreso.']
    ],'performance'],
    report:['Tu agencia','Consultar el rendimiento','Compara los registros de las emisoras para saber a quién ofrecer apoyo.',[
      ['Elige una plataforma y un mes','El resumen muestra cuántas emisoras tienen registros, sus monedas y horas válidas. Sin jornadas indica que aún faltan datos.'],
      ['Encuentra una emisora','Escribe el nombre, alias o ID en el buscador y selecciona Ver rendimiento.'],
      ['Revisa su progreso','Consulta horas reales, horas válidas, mejor día, metas e historial. Solo la emisora puede corregir sus cifras. Vuelve con Todas las emisoras.']
    ],'team'],
    team:['Tu agencia','Invitar y aprobar emisoras','El enlace de registro es permanente y se puede compartir con varias chicas.',[
      ['Comparte el enlace','En Emisoras, toca Copiar enlace de registro. Si el navegador bloquea el copiado, selecciona el enlace que aparece.'],
      ['Verifica la solicitud','En Solicitudes, comprueba el nombre y el correo. Para aprobar, el correo debe estar confirmado. Si el mensaje no llega, solicita el alta manual a administración.'],
      ['Toma una decisión','Aprueba o rechaza tras revisar los datos. La chica aprobada puede entrar con su contraseña. Abre su ficha para ver su perfil y rendimiento.']
    ],'report'],
    accounts:['Administración','Cuentas, rangos y accesos','El estado determina si puede entrar. El rango determina qué puede hacer.',[
      ['Busca antes de crear','Filtra por estado y busca el correo. Si falta una cuenta, usa Crear cuenta. Comparte el enlace personal para elegir contraseña solo con su titular.'],
      ['Elige el rango','Emisora permite diseñar y registrar actividad propia. Dueña también permite ver el equipo, gestionar solicitudes, atender consultas y publicar la portada. Confirma el nombre antes de cambiarlo.'],
      ['Resuelve incidencias','Restablecer contraseña genera un enlace personal de un solo uso. Suspender conserva proyectos y permite reactivar la cuenta. Eliminar es permanente.']
    ],'team'],
    landing:['Tu agencia','Editar la portada y sus videos','Decide qué verán las visitantes antes de iniciar sesión.',[
      ['Cambia la foto','Elige Cambiar foto. Alterna Computador y Celular, arrastra la imagen y ajusta el zoom. Usar foto original recupera la imagen de Divas.'],
      ['Elige un video','Pulsa TikTok y pega la dirección completa de un video de @divass_agency o sube un MP4 o WebM de hasta 50 MB. Usar sugerido recupera la guía de esa plataforma.'],
      ['Revisa la presentación','Actualiza los textos, el contacto y las preguntas frecuentes. Usa Vista previa y prueba los logos que tienen video.'],
      ['Publica cuando esté listo','Publicar cambios actualiza la portada para todas las visitantes. Para retirar una guía, pulsa Quitar y vuelve a publicar.']
    ],'support'],
    support:['Mi panel','Pedir ayuda y dar seguimiento','Conserva cada consulta y sus respuestas en una conversación.',[
      ['Abre una consulta','Como emisora puedes escribir a la dueña. Como dueña puedes responder al equipo o pedir soporte técnico a administración.'],
      ['Explica lo ocurrido','Indica la pantalla, qué tocaste, qué esperabas y qué apareció. Evita compartir contraseñas o enlaces personales.'],
      ['Revisa la conversación','Vuelve a Soporte y abre el asunto para leer y responder. Cuando esté resuelto, cierra la consulta. Si hace falta, puedes reabrirla.']
    ],'profile'],
    resources:['Administración','Organizar recursos y temporadas','Los recursos son imágenes y archivos reutilizables. Una plantilla es un diseño editable.',[
      ['Elige el tipo de material','En Recursos, añade un archivo o selecciona contenido del lienzo. Para un diseño completo abre Plantillas.'],
      ['Ordena el catálogo','Usa nombres fáciles de buscar y la categoría adecuada. En Temporadas, revisa las fechas y el estado de publicación.'],
      ['Comprueba la disponibilidad','Revisa la colección desde el selector del editor. Si falta un elemento, comprueba si quedó en borrador o fuera de fecha.']
    ],'templates'],
    studio:['Editor de imágenes','Empezar un proyecto','Elige la herramienta según el material que ya tienes.',[
      ['Desde cero o con una base','Crear diseño permite elegir un formato y empezar en blanco. En Plantillas puedes adaptar un diseño de la agencia.'],
      ['Si ya tienes archivos','Usar imagen abre una foto o un logo. Abrir archivo recupera un proyecto editable. Para editar clips, elige Editor de videos en Mi panel.'],
      ['Retoma tu trabajo','En Mis proyectos, filtra por diseños o videos y busca por nombre. Los videos quedan en este navegador y dispositivo.']
    ],'flyer'],
    flyer:['Editor de imágenes','Crear mi primer flyer','Prueba un diseño sencillo con una imagen, un título y un regalo.',[
      ['Elige la proporción','En Crear diseño, toca Lienzo en blanco. Elige 1:1 para un post cuadrado o 9:16 para una historia vertical.'],
      ['Añade la imagen y el título','En Añadir, elige Imágenes o Texto. Selecciona cada pieza para cambiar su tamaño, color o posición. En el celular puedes separar dos dedos para acercar el lienzo.'],
      ['Hazlo tuyo','Desde el menú abre Regalos de BuzzCast. Busca un regalo y pulsa Añadir al flyer. Usa Elementos o Capas para colocarlo delante o detrás.'],
      ['Comparte','Revisa el texto y toca Descargar. Elige PNG para conservar la transparencia si el diseño tiene fondo transparente.']
    ],'layers'],
    layers:['Editor de imágenes','Mover, ordenar y bloquear','Cada texto, foto o regalo ocupa una capa. Puedes cambiar una sin mover las demás.',[
      ['Selecciona una pieza','Tócala en el lienzo. Si está detrás de otra, selecciónala en Elementos en el celular o Capas en la computadora.'],
      ['Ajusta el orden','Arrastra la pieza para moverla. Usa Subir para acercarla al frente o Bajar para enviarla detrás. El ojo permite ocultarla sin borrarla.'],
      ['Fija la posición','Pulsa el candado al terminar. Vuelve a pulsarlo para editar. Si algo sale mal, usa Deshacer.']
    ],'photo'],
    photo:['Editor de imágenes','Recortar y quitar el fondo','Recortar ajusta el encuadre. Quitar fondo elimina un color de la imagen.',[
      ['Selecciona la imagen','Entra a los ajustes de la foto. Si no responde, comprueba en Capas o Elementos que esté desbloqueada.'],
      ['Ajusta el recorte','Mueve los bordes del encuadre. Para quitar un fondo liso, abre Quitar fondo y toca el color que quieres retirar.'],
      ['Compara antes de aplicar','Revisa los bordes y las zonas del mismo color que quieres conservar. Aplica cuando te convenza el resultado o cancela para volver.']
    ],'export'],
    templates:['Editor de imágenes','Usar plantillas y recursos','Parte de una propuesta ya diseñada o reutiliza solo algunas piezas.',[
      ['Busca una base','En Plantillas, filtra la colección o escribe el nombre. Revisa la vista previa antes de elegir.'],
      ['Elige cómo usarla','Empieza un diseño nuevo o, desde uno abierto, usa Insertar plantilla para sumar una composición o sus textos al flyer.'],
      ['Personaliza','Cambia nombres, horarios, fotos y colores. En Imágenes encontrarás los recursos de la agencia y los archivos de tu dispositivo.']
    ],'flyer'],
    gifts:['Editor de imágenes','Usar regalos de BuzzCast','Descarga un PNG desde el panel o agrégalo directamente a un diseño abierto.',[
      ['Busca el regalo','En Imagen elige la categoría Regalos de BuzzCast. Busca por nombre o valor en diamantes. Ver sin imagen muestra las fichas que aún no tienen PNG.'],
      ['Compara las versiones','Solo regalo quita el fondo. Regalo y precio añade el nombre y los diamantes en alta resolución. Tarjeta original conserva la ficha completa.'],
      ['Úsalo en tu diseño','Descarga el PNG o pulsa Añadir al flyer. Para cambiar de formato, selecciona la capa y abre Imagen. El giro y la posición se conservan.']
    ],'layers'],
    manuals:['Editor de imágenes','Convertir un manual en flyer','Lleva el contenido de una página de la biblioteca a un diseño editable.',[
      ['Abre un documento','Elige un manual y busca la página o sección que necesitas. Si tienes permiso, también puedes subir un documento.'],
      ['Revisa el texto','Comprueba nombres, cifras y fechas contra el original. Conserva solo el contenido que quieras compartir.'],
      ['Prepara el flyer','Elige el estilo y el formato. Revisa la vista previa y guarda el diseño para terminar de editarlo en el lienzo.']
    ],'flyer'],
    video:['Divas Video','Armar mi primer video','En Multimedia añade fotos y clips. Pon los videos de chat o logos como capas sobre la secuencia.',[
      ['Importa tus archivos','Pulsa Añadir video o foto, o empieza con Elegir plantilla. Elige un formato vertical para historias o cuadrado para una publicación.'],
      ['Edita la secuencia','Ajusta la duración arrastrando los extremos de cada clip. Añade una capa si quieres mostrar dos elementos al mismo tiempo.'],
      ['Reproduce y exporta','Prueba Filtros, Transiciones y Subtítulos. Revisa el encuadre y el volumen. Exportar crea el video para compartir. Los proyectos de video se guardan en este navegador. Descarga un respaldo para trasladarlos.']
    ],'videoLayers'],
    videoLayers:['Divas Video','Combinar clips y audio','Controla qué se ve y qué se escucha en cada momento.',[
      ['Selecciona el elemento','Elige una escena o capa en la línea de tiempo. Mueve el cabezal al punto de corte y usa Dividir aquí si quieres separar un clip.'],
      ['Superpón los elementos','Las escenas se reproducen en orden. Una capa puede coincidir con otras. Ajusta su inicio y duración y comprueba la vista previa.'],
      ['Equilibra el sonido','En Audio revisa el volumen de las pistas. Reproduce el resultado antes de exportar.']
    ],'video'],
    export:['Editor de imágenes','Guardar o descargar','Un proyecto se puede seguir editando. Una imagen exportada queda lista para compartir.',[
      ['Conserva tu diseño','Espera la confirmación de guardado en tu cuenta antes de cerrar el editor. Si aparece un error, guarda un respaldo editable.'],
      ['Elige el formato','Pulsa Descargar. PNG mantiene las transparencias del diseño y JPG sirve para una imagen con fondo. Revisa las medidas y la vista previa.'],
      ['Guarda una copia editable','Desde el menú elige Descargar respaldo editable. Para continuar después usa Abrir archivo en Mis proyectos.']
    ],'studio'],
    shared:['Editor de imágenes','Trabajar con otra persona','Pide apoyo sobre un diseño y decide quién lo edita.',[
      ['Busca a tu compañera','En Mi equipo revisa tus contactos y solicitudes. Confirma que elegiste a la persona correcta antes de invitarla.'],
      ['Coordinen los cambios','Usen el chat para explicar qué necesitan modificar. Quien tiene el control puede editar. Pide el control cuando quieras continuar.'],
      ['Termina la sesión','Revisa los cambios y el guardado antes de salir de la ayuda compartida y volver al proyecto.']
    ],'support']
  };
  const publicKeys=['start','access','recovery'];
  const common=['profile','account','support','studio','flyer','layers','photo','templates','gifts','manuals','video','videoLayers','export','shared'];
  const panelTargets={profile:'profile',account:'account',performance:'performance',goals:'performance',report:'performance',team:'team',accounts:'accounts',landing:'landing',resources:'resources',support:'support',gifts:'gifts',studio:'editor',flyer:'editor',layers:'editor',photo:'editor',templates:'editor',manuals:'editor',video:'video',videoLayers:'video',export:'editor',shared:'editor'};
  let role='',dlg,body,opener,go=null,active,keepFocus;
  const el=id=>document.getElementById(id);
  const normalize=v=>v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function keys(){
    return !role?publicKeys:[...(role==='Emisora'?['home','performance','goals']:['manager','report','team','landing']),...(role==='Administrador'?['accounts','resources']:[]),...common,...publicKeys];
  }
  function init(){
    if(dlg)return;
    dlg=document.createElement('dialog');dlg.id='divasGuide';dlg.setAttribute('aria-labelledby','dgTitle');
    dlg.innerHTML=`<div class="dgBar"><button type="button" id="dgIndex"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h4v4H4zm8 0h8M4 15h4v4H4zm8 0h8"/></svg> Todas las guías</button><button type="button" id="dgClose" aria-label="Cerrar guía">×</button></div><div id="dgBody"></div>`;
    document.body.append(dlg);body=el('dgBody');
    el('dgIndex').onclick=()=>active==='index'?render(keepFocus):index();
    el('dgClose').onclick=()=>dlg.close();
    dlg.onclose=()=>{if(dlg.open)return;go=null;body.replaceChildren();if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true})};
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    dlg.addEventListener('click',e=>e.stopPropagation());
  }
  function position(){
    body.scrollTop=0;el('dgTitle').focus({preventScroll:true});
  }
  function index(){
    active='index';el('dgIndex').lastChild.textContent=' Volver a la guía';
    body.innerHTML=`<div class="dgLabel">Centro de ayuda</div><h2 id="dgTitle" tabindex="-1">¿Qué quieres hacer?</h2>
      <input id="dgSearch" aria-label="Buscar guías" type="search" placeholder="Buscar en las guías" autocomplete="off">
      <div id="dgResults"></div>`;
    function list(){
      const value=normalize(el('dgSearch').value);
      const matches=keys().filter(k=>normalize(topics[k].slice(0,4).flat(2).join(' ')).includes(value));
      el('dgResults').innerHTML=matches.map(k=>`<button type="button" data-topic="${k}"><span><small>${topics[k][0]}</small>${topics[k][1]}</span><span aria-hidden="true">›</span></button>`).join('')||'<p>Prueba otra palabra o borra la búsqueda.</p>';
      el('dgResults').querySelectorAll('button').forEach(b=>b.onclick=()=>render(b.dataset.topic));
    }
    el('dgSearch').oninput=list;list();position();
  }
  function example(){
    const range=el('dgHours');
    const update=()=>{
      const minutes=Number(range.value);
      const duration=m=>Math.floor(m/60)+' h'+(m%60?' 30 min':'');
      el('dgTime').textContent=duration(minutes)+' reales';
      el('dgValid').textContent=duration(Math.min(minutes,180))+' válidas';
      range.setAttribute('aria-valuetext',el('dgTime').textContent);
    };
    range.oninput=update;update();
  }
  function render(id){
    if(!keys().includes(id))id=keys()[0];
    active=keepFocus=id;
    el('dgIndex').lastChild.textContent=' Todas las guías';
    const [section,title,description,steps,next]=topics[id];
    const target=go&&panelTargets[id];
    body.innerHTML=`<div class="dgLabel">${section}</div><h2 tabindex="-1" id="dgTitle">${title}</h2>
      <p>${description}</p><ol>${steps.map(([label,text],i)=>`<li><b aria-hidden="true">${i+1}</b><div><strong>${label}</strong><p>${text}</p></div></li>`).join('')}</ol>
      ${['performance','goals','report'].includes(id)?`<div class="dgDemo"><label for="dgHours">Prueba con horas de BuzzCast</label><input id="dgHours" type="range" min="0" max="360" value="270" step="30"><div aria-live="polite"><span id="dgTime"></span><b id="dgValid"></b></div><small>Ejemplo de un día. No modifica los registros.</small></div>`:''}
      <div class="dgFoot"><button type="button" id="dgNext">${topics[next][1]} <span aria-hidden="true">→</span></button>
        <button type="button" id="dgDone">${target?'Ir a '+go.label(target):'Entendido'}</button></div>`;
    if(el('dgHours'))example();
    el('dgNext').onclick=()=>render(next);
    el('dgDone').onclick=()=>{const action=go;dlg.close();if(target)action.open(target)};
    position();
  }
  function show(id,button,nav){
    init();go=nav||null;opener=button;
    if(!dlg.open)dlg.showModal();
    render(id);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-guide]');
    if(!b)return;
    e.preventDefault();
    const id=b.dataset.guide;
    const topic=id==='membership'?(role?'account':'access'):id==='agency'?(el('adminMembers')?.hidden?'resources':'accounts'):id;
    show(topic,b);
  });
  return {show,available:keys,lookup(id){
    if(!keys().includes(id))return null;
    const [section,title,description,steps]=topics[id];
    return {section,title,description,steps};
  },bind(value){if(role!==value)dlg?.close();role=value||''}};
})();
