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
  insert('</head>', `<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="assets/portada/brillo.svg">
<link rel="stylesheet" href="assets/portada/acceso.css?v=49">
<style>html[data-locked] body > :not(#accountDialog,#recoveryDialog,#acceso,#toast){display:none!important}</style>
</head>`);
  insert('<body>', `<body>
<div id="acceso" role="status"><img src="assets/portada/divas.webp" width="158" alt="Divas Agency">
  <span id="estadoAcceso">Comprobando tu cuenta…</span>
  <noscript>Activa JavaScript para entrar al editor.</noscript>
  <a href="./">Volver a la agencia</a>
</div>`);
  insert('<h2 id="accountTitle">', '<img class="access-brand" alt="Divas Agency" src="assets/portada/divas.webp" width="132"><h2 id="accountTitle">');
  // The v48 document adapter calls host.show only after checking membership.
  insert('window.DivasDocuments?.init({', 'window.DivasDocuments?.init({\n show:showDialog,');
  insert('function updateAccountUI(){', 'function updateAccountUI(){\n  syncAccess();');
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
