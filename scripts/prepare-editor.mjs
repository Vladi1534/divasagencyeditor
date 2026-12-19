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
  insert(appearance, '<script src="assets/panel/theme.js?v=52"></script>');
  insert(source.match(/<label class="appearance-option"><input type="radio" name="appearance" value="auto".*?<\/label>/)[0], '');
  insert('Sigue la apariencia de tu navegador.', 'Claro por defecto');
  insert('></svg>Día</span>', '></svg>Claro</span>');
  insert('></svg>Noche</span>', '></svg>Oscuro</span>');
  insert('</head>', `<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="assets/portada/brillo.svg">
<link rel="stylesheet" href="assets/portada/acceso.css?v=51">
<link rel="stylesheet" href="assets/panel/shell.css?v=52">
<script src="assets/panel/panel.js?v=52"></script>
<style>html[data-locked] body > :not(#accountDialog,#recoveryDialog,#acceso,#toast){display:none!important}</style>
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
  insert('Mostrar como dueña','Dar rango de dueña');
  insert('Mostrar como emisora','Cambiar a emisora');
  insert('Identificación y otras opciones','Rango y otras opciones');
  insert('async function setMemberTitle(id,title){requireMember(true);',`async function setMemberTitle(id,title){requireMember(true);
    if (!confirm(title==='Dueña'?'¿Dar permiso para publicar la portada, ver perfiles, atender consultas y decidir solicitudes?':'¿Quitar a esta cuenta los permisos de dueña?')) return;`);
  insert('Identificación actualizada a ', 'Rango actualizado a ');
  insert('>Solicitar acceso</button>','>Registrarme</button>');
  insert('El administrador revisará tu solicitud','La agencia revisará tu solicitud');
  insert('El administrador debe aprobar tu acceso.', 'La agencia debe aprobar tu acceso.');
  insert('Los recursos de la agencia requieren aprobación del administrador.', '¿Es tu primera vez? Elige Registrarme y solicita acceso a la agencia.');
  insert('document.title=S.view==="video"?', 'document.title=document.documentElement.hasAttribute("data-panel")?"Mi panel · Divas Agency":S.view==="video"?');
  insert('<div class="member-tools">', `<section id="homeVisits" aria-labelledby="homeVisitsTitle" hidden>
        <div><h4 id="homeVisitsTitle"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>Visitas a la portada</h4>
          <p id="homeVisitsNote" role="status"></p></div>
        <dl>
          <div><dt>Hoy</dt><dd id="visitsToday">—</dd></div>
          <div><dt>Últimos 7 días</dt><dd id="visitsWeek">—</dd></div>
          <div><dt>Total</dt><dd id="visitsTotal">—</dd></div>
        </dl>
      </section>
      <div class="member-tools">`);
  insert('async function loadMembers({quiet=false}={}){', `async function loadMembers({quiet=false}={}){
 if(!quiet && isAdmin()) void loadHomeVisits();`);
  insert('async function initializeProjects(){', `async function initializeProjects(){
  // No leer, migrar ni mostrar los borradores del modo invitada.
  if (!A.member?.active) { P.initialized=true; return; }`);
  insert("notify('Sesión cerrada.');", "location.replace('./');");
  insert('if(!document.querySelector("dialog[open]"))await window.DivasVideo?.restoreRoute();',
    `if (!A.member?.active && !$('accountDialog').open && !$('recoveryDialog').open) {
    if (R.token || R.invalid) showRecovery({force:true});
    else showSignIn();
  } else if (A.member?.active && !document.querySelector("dialog[open]")) {
    await window.DivasVideo?.restoreRoute();
  }`);
  insert('boot().catch(error=>notify(error.message));', access);
  return source;
}
