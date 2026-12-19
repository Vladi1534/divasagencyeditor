// Runs in the editor closure. Supabase verifies the user and divas_members
// before updateAccountUI receives an active membership. Nothing here handles
// passwords, stores its own session or grants permissions.
const divasPanel = window.createDivasPanel($('divasPanel'), {
  esc, notify,
  session: () => A,
  open: async page => {
    requireMember();
    if(page==='editor') {
      divasPanel.hide();
      if(S.view==='editor') { updateShell(); requestAnimationFrame(fitCanvas); }
      else await showProjects();
    }
    if(page==='accounts') await run(openMembers);
    if(page==='resources') await run(openResourceManager);
    if(page==='account') await run(openAccount);
    if(page==='logout') await run(logoutAccount);
  }
});
function syncAccess() {
  const locked = !(A.user && A.member?.active);
  if (locked || !isAdmin()) {
    homeVisitRequest++;
    $('homeVisits').hidden = true;
    clearVisitNumbers();
  }
  document.documentElement.toggleAttribute('data-locked', locked);
  window.DivasTheme.bind(locked?null:A.user.id,A.client);
  divasPanel.bind(locked?null:A.user.id,A.member);
  $('acceso').hidden = !locked;
  $('estadoAcceso').textContent = A.switching ? 'Preparando tu cuenta…' : 'Acceso al editor';
  if (locked) document.title = 'Divas Agency · Iniciar sesión';
  else if (!$('divasPanel').hidden) document.title = 'Mi panel · Divas Agency';
  else if (S.view === 'projects') document.title = 'Divas Agency · Mis proyectos';
}
let homeVisitRequest = 0;
function clearVisitNumbers() {
  for (const id of ['visitsToday', 'visitsWeek', 'visitsTotal']) $(id).textContent = '—';
}
async function loadHomeVisits() {
  const request = ++homeVisitRequest;
  const epoch = A.epoch;
  const current = () => request === homeVisitRequest && A.epoch === epoch && isAdmin();
  const note = $('homeVisitsNote');
  $('homeVisits').hidden = false;
  clearVisitNumbers();
  note.textContent = 'Consultando visitas…';
  try {
    const stats = await accountRPC('divas_home_stats');
    if (!current()) return;
    const values = [stats?.today, stats?.last7, stats?.total];
    if (!values.every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error('Totales inválidos');
    ['visitsToday', 'visitsWeek', 'visitsTotal'].forEach((id, i) => {
      $(id).textContent = values[i].toLocaleString('es-CL');
    });
    note.textContent = 'Una por navegador cada 30 min · Hora de Chile';
  } catch {
    if (current()) note.textContent = 'Visitas no disponibles. Pulsa Actualizar para volver a consultar.';
  }
}
function showSignIn() {
  updateAccountUI();
  showDialog('accountDialog');
  if (!A.request) $('loginEmail').focus();
}
for (const dialog of [$('accountDialog'), $('recoveryDialog')]) {
  dialog.addEventListener('close', () => {
    if (A.member?.active || A.switching || A.ownAuth || R.busy ||
        $('recoveryDialog').open || $('accountDialog').open) return;
    location.replace('./');
  });
}
window.addEventListener('pageshow', event => {
  if (event.persisted) initializeAuth();
});
boot().catch(error => {
  if (A.member?.active) return notify(error.message);
  A.error = 'No pudimos abrir tu cuenta. Vuelve a intentarlo.';
  showSignIn();
});
