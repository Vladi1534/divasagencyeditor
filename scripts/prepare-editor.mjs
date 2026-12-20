// The original editor is also the fixture for its offline unit tests. Package only
// the members' entry point on Cloudflare. Match each integration point exactly
// once so an incompatible editor change stops the build instead of exposing it.
export function prepareEditor(source, access) {
  function insert(anchor, replacement) {
    const first = source.indexOf(anchor);
    if (first < 0 || source.indexOf(anchor, first + anchor.length) !== -1) {
      throw new Error('Revisar la integración de acceso del editor en ' + anchor);
    }
    source = source.replace(anchor, () => replacement);
  }
  insert('<html lang="es">', '<html lang="es" data-locked>');
  const appearance = source.match(/<script id="appearance-script">[\s\S]*?<\/script>/)?.[0];
  if (!appearance) throw new Error('Falta el control de apariencia');
  insert(appearance, '<script src="assets/panel/theme.js?v=55"></script>');
  insert(source.match(/<label class="appearance-option"><input type="radio" name="appearance" value="auto".*?<\/label>/)[0], '');
  insert("signed?accountLabel+' ✓':A.request", "signed?'Mi cuenta':A.request");
  insert("signed?accountLabel+': '+A.member.display_name","signed?'Mi cuenta. '+accountLabel+': '+A.member.display_name");
  insert('Sigue la apariencia de tu navegador.', 'Claro por defecto');
  insert('></svg>Día</span>', '></svg>Claro</span>');
  insert('></svg>Noche</span>', '></svg>Oscuro</span>');
  insert('</head>', `<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="/favicon.png?v=55" type="image/png">
  <link rel="icon" href="/assets/portada/beso.svg?v=55" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="/favicon.png?v=55">
<link rel="stylesheet" href="assets/portada/acceso.css?v=51">
<link rel="stylesheet" href="assets/panel/shell.css?v=56">
<link rel="stylesheet" href="assets/panel/guia.css?v=55">
<link rel="stylesheet" href="assets/panel/estilo.css?v=55">
<script src="assets/panel/guia.js?v=63"></script>
  <link rel="stylesheet" href="assets/panel/ia.css?v=58">
<script src="assets/panel/ia.js?v=58"></script>
<script defer src="assets/panel/bot.js?v=64"></script>
<script src="assets/panel/gifts.js?v=60.1"></script>
<script src="assets/portada/medios.js?v=61"></script>
<script src="assets/panel/portada.js?v=61"></script>
<script src="assets/panel/panel.js?v=64.1"></script>
<style>html[data-locked] body > :not(#accountDialog,#recoveryDialog,#acceso,#toast,#divasGuide,#divasBot){display:none!important}</style>
</head>`);
  insert('<body>', `<body>
<div id="divasPanel" hidden></div>
<div id="acceso" role="status"><img src="assets/portada/divas.webp" width="158" alt="Divas Agency">
  <span id="estadoAcceso">Comprobando tu cuenta…</span>
  <noscript>Activa JavaScript para entrar al editor.</noscript>
  <a href="./">Volver a la agencia</a>
</div>`);
  insert('<h2 id="accountTitle">', '<img class="access-brand" alt="Divas Agency" src="assets/portada/divas.webp" width="132"><h2 id="accountTitle">');
  // The v48 document adapter calls host.show only after checking membership.
  insert('window.DivasDocuments?.init({', 'window.DivasDocuments?.init({\n show:showDialog,');
  insert('function updateAccountUI(){', 'function updateAccountUI(){\n  syncAccess();');
  insert('<div class="projects-inner">','<div class="projects-inner"><button class="panel-return" data-action="backToPanel">‹ Mi panel</button>');
  insert('<div class="menu-content">','<div class="menu-content"><button data-action="backToPanel">‹ Volver al panel</button>');
  insert('case "account":await run(openAccount);break;',`case "backToPanel":
    if (CO.room) { await coOpen(); break; }
    if (S.view === "editor") await showProjects();
    if (S.view === "projects") { closeMenus(); divasPanel.home(); }
    break;
    case "account":await run(openAccount);break;`);
  insert('<head>', `<head><script>if(location.hostname==='www.divas-agency.com'){const u=new URL(location.href);u.hostname='divas-agency.com';location.replace(u.href)}</script>`);
  // Probar el alta desde la cuenta gestora sin reemplazar ni cerrar su sesión.
  // El SDK usa una clave y un canal independientes. Se aplican las mismas políticas de acceso.
  insert('function authStorage(){', `const trialKey='divas-registration-tab';
let trialId='';
try{trialId=sessionStorage.getItem(trialKey)||''}catch{}
const sessionKey=trialId?'divas-tab-'+trialId:'divas-account-session';
function authStorage(){
  if(trialId){A.storageMode='tab';return sessionStorage}`);
  insert("storageKey:'divas-account-session'",'storageKey:sessionKey');
  insert("globalThis.sessionStorage?.removeItem('divas-account-session')","globalThis.sessionStorage?.removeItem(sessionKey)");
  insert('function readRegistrationCallback(){',`$('trialJoin').onclick=()=>run(async()=>{
  if(trialId||!(isAdmin()||A.member?.account_title==='Dueña'))return;
  await ensureProjectSaved();
  sessionStorage.setItem(trialKey,crypto.randomUUID());
  location.replace('./registro');
});
function readRegistrationCallback(){`);
  // El enlace permanente mantiene el registro al recargar. Una sesión abierta requiere una elección explícita.
  insert(source.match(/async function registerAccount\(\)\{[\s\S]*?\n\}/)[0],
    'async function registerAccount(){return requestAccess()}');
  insert("J.view=view==='register'?'register':'login';", "J.view=view==='register'?'register':'login';changeJoinView(J.view==='register');");
  insert(source.match(/  if\(location.hash==='#solicitar'\).*?return;\}/)[0],`  if(!J.confirmation&&!R.token&&!R.invalid&&(location.hash==='#solicitar'||new URLSearchParams(location.search).get('registro')==='1')){
    if(A.member?.active){
      changeJoinView(false);
      $('trialOption').hidden=!!trialId||!(isAdmin()||A.member.account_title==='Dueña');
      showDialog('joinSession');return
    }
    if(!A.request){J.view='register';changeJoinView(true)}
    await openAccount();return;
  }`);
  insert('<dialog id="memberEditDialog"',`<dialog id="joinSession" aria-labelledby="joinTitle">
   <div class="dialog-body">
    <h2 id="joinTitle">Ya tienes una sesión abierta</h2>
    <p>Si el enlace es para otra persona, pídele que lo abra en su celular o en una ventana privada.</p>
    <button type="button" class="primary wide" id="staySigned">Volver a mi panel</button>
    <button type="button" class="wide" id="joinNew">Cerrar sesión y registrarme</button>
    <details id="trialOption" hidden><summary>Probar el registro</summary>
      <p>Solo para tu propia prueba. Se creará una solicitud real. Tu sesión de gestión seguirá abierta en las otras pestañas. No prestes tu dispositivo.</p>
      <button type="button" class="wide" id="trialJoin">Probar en esta pestaña</button>
    </details>
   </div>
  </dialog>
  <dialog id="memberEditDialog"`);
  insert('<form id="registerForm" hidden>',`<form id="registerForm" hidden>
    <div class="joinSteps"><strong>1. Tus datos</strong><span>2. Confirmación</span><span>3. Aprobación</span></div>
    <p id="joinNotice" tabindex="-1" role="alert" hidden></p>`);
  insert('<form id="loginForm">',`<form id="loginForm">
    <div id="joinMail" tabindex="-1" role="status" hidden><strong>Revisa tu correo</strong><p>Busca el mensaje de Divas Agency en tu bandeja o en spam. Pulsa «Confirmar mi correo» o «Confirm email address» y vuelve aquí para entrar con tu contraseña.</p>
    <button id="fixJoinEmail" type="button">Corregir mi correo</button></div>`);
  insert('Confirma tu correo. El administrador revisará tu solicitud antes de darte acceso a la agencia.', 'El equipo de Divas revisará tu solicitud cuando confirmes tu correo.');
  insert('El administrador debe aprobar tu acceso. Esta ventana lo comprueba cada 30 segundos; no necesitas registrarte otra vez ni cambiar la contraseña.', 'La agencia revisará tu solicitud. Comprobamos tu acceso cada 30 segundos. Si cierras esta ventana, vuelve a entrar con el mismo correo y contraseña.');
  insert("if(/Email not confirmed/i.test(error?.message))", "if(error?.code==='email_not_confirmed'||/Email not confirmed/i.test(error?.message))");
  insert('Confirma el correo de tu cuenta antes de entrar.', 'Aún falta confirmar tu correo. Revisa también spam o pulsa Reenviar correo de confirmación.');
  insert("const link=new URL(location.pathname,location.origin);link.hash='solicitar';","const link=new URL('https://divas-agency.com/registro');");
  insert('<details class="property"><summary>¿Olvidaste tu contraseña?',`<button class="quiet wide" type="button" id="resendConfirm">Reenviar correo de confirmación</button><details class="property"><summary>¿Olvidaste tu contraseña?`);
  insert('No se pudo confirmar el correo con este enlace. Revisa si ya lo habías confirmado o pide ayuda al administrador.', 'Este correo de confirmación venció o ya fue utilizado. Ingresa tu correo y elige Reenviar correo de confirmación o inicia sesión si ya lo confirmaste.');
  insert(source.match(/function memberCard\(m\)\{[\s\S]*?\n\}/)[0],'function memberCard(m){return displayAccount(m)}');
  insert("if($('resourceManager').open&&!$('adminMembers').hidden){await loadMembers", "if($('resourceManager').open&&!$('adminMembers').hidden){if($('adminMembers').contains(document.activeElement))return;await loadMembers");
  insert("$('agencyManagerSubtitle').textContent=name===", "$('creatorTitle').textContent=name==='members'?'Cuentas y rangos':'Recursos de la agencia';$('agencyManagerSubtitle').textContent=name===");
  insert('Aprueba accesos y gestiona tu equipo.','Aprueba el ingreso o elige el rango de cada cuenta.');
  insert('>Enlace de registro</button><button data-action="openAccountSettings">Cambiar cupo</button>', '>Copiar enlace de registro</button><button data-action="manualAccount">Crear cuenta</button></div><div class="help">divas-agency.com/registro · Enlace permanente. Los correos de confirmación y recuperación son temporales.');
  insert('case "copyRegistration":', `case "manualAccount":{const d=$("memberForm").closest("details");d.open=true;d.scrollIntoView({block:"center"});$("memberName").focus();break}
    case "gifts":await run(giftPicker);break;
    case "copyRegistration":`);
  insert('<h3 class="section-title">Imágenes de este diseño</h3>', '<h3 class="section-title">Imágenes de este diseño</h3><button class="wide" data-action="gifts">Regalos de BuzzCast</button>');
  insert('<button data-action="addText">Texto</button><button data-action="addImage">Imagen</button>', '<button data-action="addText">Texto</button><button data-action="addImage">Imagen</button><button data-action="gifts" style="grid-column:1/-1">Regalos de BuzzCast</button>');
  // Regalos es una categoría del selector compartido. Los fondos y los estilos de texto
  // mantienen sus filtros exclusivos.
  insert('<p id="assetPickerStatus"', '<section id="assetGiftPane" hidden></section><p id="assetPickerStatus"');
  insert("['fondos','Fondos'],['figuras','Figuras']];","['fondos','Fondos'],['figuras','Figuras'],['regalos','Regalos de BuzzCast']];");
  insert("$('assetPickerCategory').disabled=categories.length===1;", "$('assetPickerCategory').disabled=categories.length===1;if(giftCategory(intent))return;");
  insert("K.query=$('assetPickerSearch').value;renderAssetPicker();","K.query=$('assetPickerSearch').value;if(K.category==='regalos')openGifts.search();else renderAssetPicker();");
  insert("K.category=$('assetPickerCategory').value;renderAssetPicker();","K.category=$('assetPickerCategory').value;renderAssetPicker();$('assetDialog').querySelector('.dialog-body').scrollTop=0;");
  insert("$('assetDialog').addEventListener('close',()=>{K.request++;K.intent=null;});", "$('assetDialog').addEventListener('close',()=>{if($('assetDialog').open)return;openGifts.detach();K.request++;K.intent=null;});");
  insert('case "imageSection":', 'case "giftVariant":await run(()=>switchBuzz(p,v));break;case "buzzCaption":await run(()=>switchBuzz(p,"price",$("buzzCaption").value));break;case "buzzRestore":await run(()=>switchBuzz(p,"price",p.buzzGift.name));break;case "recoverBuzz":await run(()=>recoverBuzz(p));break;case "imageSection":');
  insert("if(section==='imagen')html=`<div class=\"image-primary-tools\">","if(section==='imagen')html=buzzPanel(p)+`<div class=\"image-primary-tools\">");
  insert('$("panelBody").innerHTML=html[S.tab]();uxPanelState();','$("panelBody").innerHTML=html[S.tab]();uxPanelState();if(p?.buzzGift)buzz.previews($("panelBody").querySelector(".buzzLayer"),p.buzzGift);');
  insert("p.recorte=normalizeCrop(r.recorte);","p.recorte=normalizeCrop(r.recorte);if(r.buzzGift&&p.src){const g=window.DivasGiftReader.metadata(r.buzzGift);if(g)p.buzzGift=g;}");
  insert("p.src=asset.src;p.original=asset.original||asset.src;p.recorte=null;","p.src=asset.src;p.original=asset.original||asset.src;p.recorte=null;delete p.buzzGift;if(asset.buzzGift)p.buzzGift=copy(asset.buzzGift);");
  insert("result.push({src:p.src,original:p.original||p.src,nombre:p.nombre});","result.push({src:p.src,original:p.original||p.src,nombre:p.nombre,...(p.buzzGift?{buzzGift:copy(p.buzzGift)}:{})});");
  insert("layer('imagen',{nombre:asset.nombre,src:asset.src,original:asset.original||asset.src,x:s.ancho/2", "layer('imagen',{nombre:asset.nombre,src:asset.src,original:asset.original||asset.src,...(asset.buzzGift?{buzzGift:copy(asset.buzzGift)}:{}),x:s.ancho/2");
  insert('async function setMemberTitle(id,title){requireMember(true);',`async function setMemberTitle(id,title){requireMember(true);
    const who=C.members.find(m=>m.user_id===id&&m.role==='editor');if(!who||who.account_title===title)return;
    if (!confirm(who.display_name+' · '+(title==='Dueña'?'¿Dar permiso para publicar la portada, ver perfiles, atender consultas y decidir solicitudes?':'¿Quitar a esta cuenta los permisos de dueña?'))) return;`);
  insert('Identificación actualizada a ', 'Rango actualizado a ');
  insert('<button id="teamMenuEntry"', '<button data-action="gifts">Regalos de BuzzCast</button><button id="teamMenuEntry"');
  insert('<p id="accountStatus"', `<div id="manualSupport" hidden>¿No te llega el correo? <a id="manualHelp" href="https://wa.me/573143457935?text=Hola%20Divas%2C%20necesito%20ayuda%20para%20activar%20mi%20cuenta." rel="noopener noreferrer" target="_blank">Pide el alta por WhatsApp</a>. Nunca compartas tu contraseña.</div><p id="accountStatus"`);
  insert("$('accountTabs').hidden=signed||pending;", "$('manualSupport').hidden=signed||pending;$('accountTabs').hidden=signed||pending;");
  insert("if(!J.confirmation)return;const callback=J.confirmation;J.confirmation=null;", "if(!J.confirmation)return;const callback=J.confirmation;J.confirmation=null;J.view='login';changeJoinView(false);");
  insert('>Solicitar acceso</button>','>Registrarme</button>');
  insert('Los recursos de la agencia requieren aprobación del administrador.', '¿Es tu primera vez? Elige Registrarme y solicita acceso a la agencia.');
  insert('document.title=S.view==="video"?', 'document.title=document.documentElement.hasAttribute("data-panel")?"Mi panel · Divas Agency":S.view==="video"?');
  insert('<details id="accountSettings"', `<section id="homeVisits" aria-labelledby="homeVisitsTitle" hidden>
        <div><h4 id="homeVisitsTitle"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>Visitas a la portada</h4>
          <p id="homeVisitsNote" role="status"></p></div>
        <dl>
          <div><dt>Hoy</dt><dd id="visitsToday">—</dd></div>
          <div><dt>Últimos 7 días</dt><dd id="visitsWeek">—</dd></div>
          <div><dt>Total</dt><dd id="visitsTotal">—</dd></div>
        </dl>
      </section>
      <details id="accountSettings"`);
  insert('async function loadMembers({quiet=false}={}){', `async function loadMembers({quiet=false}={}){
 if(!quiet && isAdmin()) void loadHomeVisits();`);
  insert('async function initializeProjects(){', `async function initializeProjects(){
  // No leer, migrar ni mostrar los borradores del modo invitada.
  if (!A.member?.active) { P.initialized=true; return; }`);
  insert("notify('Sesión cerrada.');", "returnToCover();");
  insert('if(!document.querySelector("dialog[open]"))await window.DivasVideo?.restoreRoute();',
    `if (!A.member?.active && !$('accountDialog').open && !$('recoveryDialog').open) {
    if (R.token || R.invalid) showRecovery({force:true});
    else showSignIn();
  } else if (A.member?.active && !document.querySelector("dialog[open]")) {
    await window.DivasVideo?.restoreRoute();
  }`);
  insert('boot().catch(error=>notify(error.message));', access);
  // Guías por sección. Las ventanas conservan sus formularios y botones originales.
  const help=(topic,label)=>`<button class="dgTrigger" type="button" data-guide="${topic}" aria-label="Guía rápida de ${label}" title="Guía rápida de ${label}"></button>`;
  for(const [id,key,title] of [
    ['resourceManager','agency','gestión'],['templatesDialog','templates','plantillas'],
    ['removalDialog','photo','recorte'],['exportDialog','export','descarga'],
    ['assetDialog','templates','imágenes'],['catalogDialog','templates','recursos'],
    ['coDialog','shared','ayuda compartida'],['recoveryDialog','recovery','contraseña'],
    ['surpriseDialog','flyer','flyers'],['createFormatDialog','flyer','formatos'],
    ['saveDetailsDialog','export','guardado'],['formatDialog','flyer','formato del lienzo']
  ]){
    const start=source.indexOf('<dialog id="'+id+'"');
    const header=source.slice(start,source.indexOf('<button',start));
    if(start<0||!header.includes('dialog-head'))throw Error('No se encontró el encabezado de '+id);
    insert(header,header+help(key,title));
  }
  insert('<p id="accountStatus"', '<div class="accessGuide"><button class="dgTrigger" type="button" data-guide="membership">Ayuda con mi cuenta</button></div><p id="accountStatus"');
  insert('<div class="projects-inner"><button class="panel-return" data-action="backToPanel">‹ Mi panel</button>', '<div class="projects-inner"><div class="studioLinks"><button class="panel-return" data-action="backToPanel">‹ Mi panel</button><button class="dgTrigger" type="button" data-guide="studio">Guía del editor</button></div>');
  insert('<button id="teamMenuEntry"', '<button data-guide="flyer" type="button">Guías paso a paso</button><button id="teamMenuEntry"');
  insert('event.preventDefault();answerHelp($("helpQuery").value);', 'event.preventDefault();if(window.DivasBot&&$("helpQuery").value.trim()){window.DivasBot.ask($("helpQuery").value);return;}answerHelp($("helpQuery").value);');
  insert('<form id="helpForm" class="help-search">','<button type="button" class="dgTrigger botTutorial" data-guide="flyer">Tutoriales del editor</button><form id="helpForm" class="help-search">');
  insert('<span id="brandFallback" class="brand-fallback">DIVAS<small>AGENCY</small></span>', '<span id="brandFallback"><img class="studioLogo" alt="Divas Agency" src="assets/portada/divas.webp"></span>');
  // Mantén la etiqueta accesible sin adornos y el icono encima del nombre en móvil.
  const botName = '🤖DivasBot💋';
  insert('<span aria-hidden="true">✧</span><span><strong>Divas Bot</strong>', '<span aria-hidden="true">🤖</span><span><strong>DivasBot💋</strong>');
  insert('Divas Bot ↗', botName);
  insert('aria-label="Abrir Ayuda Divas"><span aria-hidden="true">✧</span> Divas Bot', 'aria-label="Abrir Divas Bot">'+botName);
  insert('data-ux-tab="bot"><span class="bot-nav-mark" aria-hidden="true">✧</span>Divas Bot', 'data-ux-tab="bot" aria-label="Divas Bot"><span class="bot-nav-mark" aria-hidden="true">🤖</span>DivasBot💋');
  insert('<h2><span aria-hidden="true">✧</span> Divas Bot</h2>', '<h2>'+botName+'</h2>');
  insert('bot:"Divas Bot"', 'bot:'+JSON.stringify(botName));
  insert('Tu próxima gran idea.', 'Editor de <em>imágenes</em>');
  insert('DIVAS · TU ESTUDIO CREATIVO','DIVAS AGENCY');
  insert('Un poco de ti. Mucho estilo.', 'Crea desde cero, usa tu foto o elige una plantilla.');
  insert('Elige una imagen de la plantilla o sube tu archivo original.', 'Cambia una imagen de tu diseño o añade otra desde tu dispositivo.');
  insert('<p class="help">Toca un texto para cambiar su contenido, tamaño, color y fuente.</p>', '${list.length?\'<p class="help">Selecciona un texto para cambiar su contenido, tamaño o estilo.</p>\':""}');
  insert('if(!q)return null;\n  if(/manual|documento', `if(!q)return null;
  if(/regalos?|diamantes?|buzzcast/.test(q))return 'buzzGifts';
  if(/manual|documento`);
  insert('const HELP_TOPICS={',`const HELP_TOPICS={
  buzzGifts:{label:"Regalos de BuzzCast",icon:"♦",text:"En Imagen elige Regalos de BuzzCast. Selecciona Solo regalo, Regalo y precio o Tarjeta original y pulsa Añadir al flyer. Para cambiar la presentación toca la capa y abre Imagen.",context:"logos",related:["imagenes","capas"]},`);
  insert('const HELP_LABELS={','const HELP_LABELS={buzzGifts:"Regalos de BuzzCast",');
  insert('assets/divas-video-mobile.js?v=47','assets/divas-video-mobile.js?v=63');
  insert('assets/divas-documents.js?v=38','assets/divas-documents.js?v=55');
  // Cada editor vuelve al punto de entrada. Los proyectos de video siguen en su biblioteca local.
  insert('function enterVideoView(){', 'function enterVideoView(fromPanel=false){');
  insert('videoOrigin={view:origin,scroll:window.scrollY};','videoOrigin={view:origin,scroll:window.scrollY,fromPanel};');
  insert("return origin==='editor'?'mi flyer'", "return fromPanel?'Mi panel':origin==='editor'?'mi flyer'");
  insert("if(!gallery)window.scrollTo(0,old?.scroll||0);","if(old?.fromPanel&&!gallery)divasPanel.home();else if(!gallery)window.scrollTo(0,old?.scroll||0);");
  insert('<button data-dv-open data-dv-new>▷ Crear video</button>','');
  insert('p=allProjectSummaries().sort(', "p=allProjectSummaries().filter(item=>PV.kind==='todos'||item.kind===PV.kind).sort(");
  insert('assets/divas-video-model.js?v=47','assets/divas-video-model.js?v=59');
  insert('<script src="assets/divas-video.js?v=47"></script>', '<script src="assets/divas-video-studio.js?v=63"></script><script src="assets/divas-video.js?v=59"></script>');
  insert('</head>', '<link rel="stylesheet" href="assets/divas-video-studio.css?v=59"><link rel="stylesheet" href="assets/panel/gifts.css?v=60"><link rel="stylesheet" href="assets/panel/divas.css?v=64"></head>');
  // Accesos del estudio. Estos cambios son solo de interfaz y mantienen los archivos editables.
  insert("notify('Bienvenida a tu espacio Divas.');", "");
  insert('<button data-action="templates">✧ Plantillas</button><button data-action="open">↥ Abrir archivo</button>',
    '<button data-action="templates">✧ Elegir plantilla</button><button data-action="open" title="Abrir un proyecto guardado en un archivo JSON">Abrir archivo</button>');
  insert('<div class="projects-shortcuts">','<div class="projects-shortcuts" aria-label="Más opciones">');
  insert('<div class="ux-project-heading"><h2>Mis proyectos</h2>','<div class="ux-project-heading"><h2>Mis <em>proyectos</em></h2>');
  insert('<div id="resumeProject" hidden></div>', '');
  insert('<button class="nv-home"', '<div id="resumeProject" hidden></div><div class="specialProjects"><button class="nv-home"');
  insert('<p id="storageNotice"', '</div><p id="storageNotice"');
  insert("const filtered=search||filter!=='todos'||PV.kind!=='todos',", "const filtered=search||filter!=='todos'||(all.length>0&&PV.kind!=='todos'),");
  insert("$('projectCount').textContent=loading?", "$('projects').classList.toggle('firstDesign',!all.length&&!filtered&&!PV.error);$('projectCount').textContent=loading?");
  insert('</svg>Cargar mi imagen</button></div>', '</svg>Usar imagen</button></div>');
  insert('Tu próximo proyecto empieza aquí','Aquí verás tus proyectos');
  insert('Crea un diseño o un vídeo. Ambos aparecerán aquí para retomarlos cuando quieras.', 'Cuando guardes tu primer diseño, podrás volver aquí para seguir editándolo.');
  insert('<p class="layer-dock-hint">De delante hacia atrás</p>',
    '<p class="layer-dock-hint">${S.doc.capas.length?"Lo que está arriba va delante. Arrastra para cambiar el orden.":"Cada foto o texto que añadas aparecerá aquí. Podrás moverlo por separado."}</p>');
  insert('<p class="help">Añade tu primer texto para empezar.</p>', '<div class="startTip"><b>Tu primer texto</b><p>Pulsa <strong>+ Texto</strong>, escribe tu mensaje y arrástralo en el diseño. Para darle brillo, prueba <strong>Dorado 3D</strong>.</p></div>');
  insert(').join("")+\n    `<button class="wide" data-action="addImage">Añadir otra imagen</button>`;', ').join("");');
  insert('<h3 class="section-title">Imágenes de este diseño</h3>', '<button class="wide primary" data-action="addImage">＋ Añadir imagen</button>');
  insert('Cambia una imagen de tu diseño o añade otra desde tu dispositivo.', 'Para reemplazar una foto, elige Cambiar junto a su nombre.');
  insert('Elige qué añadir al lienzo.', '¿Qué quieres añadir?');
  insert('Prueba una composición por temática.', 'Elige un tema y prueba un diseño automático.');
  insert('data-action="home" class="quiet">‹ Proyectos</button>','data-action="home" class="quiet">‹ Mis proyectos</button>');
  return source;
}
