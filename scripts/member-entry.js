// Runs in the editor closure. Supabase verifies the user and divas_members
// before updateAccountUI receives an active membership. Nothing here handles
// passwords, stores its own session or grants permissions.
function syncAccess() {
  const locked = !(A.user && A.member?.active);
  if (locked || !isAdmin()) {
    homeVisitRequest++;
    $('homeVisits').hidden = true;
    clearVisitNumbers();
  }
  document.documentElement.toggleAttribute('data-locked', locked);
  $('acceso').hidden = !locked;
  $('estadoAcceso').textContent = A.switching ? 'Preparando tu cuenta…' : 'Acceso al editor';
  if (locked) document.title = 'Divas Agency · Iniciar sesión';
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
