// Runs in the editor closure. Supabase verifies the user and divas_members
// before updateAccountUI receives an active membership. Nothing here handles
// passwords, stores its own session or grants permissions.
let giftDocument;
const openGifts=window.createDivasGifts({
  session:()=>A, admin:isAdmin,esc,
  insert:async file=>{
    requireMember();
    if(!S.opened||S.view!=='editor'||S.doc!==giftDocument)throw Error('Abre el diseño de nuevo.');
    S.imageIntent={kind:'add',doc:S.doc,epoch:A.epoch};
    await importImages([file]);
  }
});
function giftPicker(){
  requireMember();closeMenus();
  if(!S.opened||S.view!=='editor')return openGifts();
  giftDocument=S.doc;
  $('assetDialog').close();
  return openGifts(true);
}
function displayAccount(m){
  const label=esc(m.display_name), id=esc(m.user_id);
  if(m.role!=='editor')return `<article class="account-card"><strong>${label}</strong><p>Administrador · permisos protegidos</p><divas-permission member="${id}"></divas-permission></article>`;
  const owner=m.account_title==='Dueña', role=owner?'Dueña':'Emisora';
  const last=m.last_sign_in_at?'Último acceso · '+new Date(m.last_sign_in_at).toLocaleDateString('es-CL'):'Aún no ha iniciado sesión';
  const roleOption=name=>name===role?`<span aria-current="true">✓ ${name}</span>`:`<button data-action="memberTitle" data-id="${id}" data-value="${name}" aria-label="Cambiar a ${label} a ${name}">${name}</button>`;
  return `<article class="account-card" data-member="${id}">
    <div class="account-card-heading"><strong>${label}</strong><span class="account-state ${m.active?'':'paused'}">${m.active?'Activa':'Suspendida'}</span></div>
    <p class="account-card-email">${esc(m.email||'')}</p><p class="help">${last}</p>
    <div class="roleSwitch" role="group" aria-label="Rango de ${label}">${roleOption('Emisora')}${roleOption('Dueña')}</div>
    <p class="help">${owner?'Gestiona solicitudes, rendimiento del equipo, portada y soporte.':'Usa el editor, registra su actividad y consulta sus metas.'}</p>
    <divas-permission member="${id}"></divas-permission>
    <div class="account-card-actions"><button data-action="memberEdit" data-id="${id}">Editar datos</button>
    ${m.active?`<button data-action="memberRecovery" data-id="${id}">Restablecer contraseña</button>`:''}
    <button data-action="memberActive" data-id="${id}" data-value="${!m.active}" class="${m.active?'quiet':'primary'}">${m.active?'Suspender':'Reactivar'}</button>
    ${m.active?'':`<button class="danger" data-action="memberDelete" data-id="${id}">Eliminar cuenta…</button>`}</div></article>`;
}
$('accountDialog').addEventListener('toggle',async()=>{
  if(!$('accountDialog').open||A.member||!A.client)return;
  try{
    const {data}=await A.client.from('divas_landing').select('whatsapp').single();
    if(/^[1-9]\d{6,14}$/.test(data?.whatsapp)){
      const url=new URL($('manualHelp').href);url.pathname='/'+data.whatsapp;
      $('manualHelp').href=url.href;
    }
  }catch{/* Mantener el contacto publicado en la portada inicial. */}
});
let nextConfirmation=0;
$('resendConfirm').onclick=async()=>{
  const input=$('loginEmail'),email=input.value.trim(),button=$('resendConfirm'),status=$('accountStatus');
  if(!input.reportValidity())return;
  if(Date.now()<nextConfirmation){status.textContent='Espera un minuto antes de pedir otro correo.';return}
  button.disabled=true;nextConfirmation=Date.now()+60000;
  try{
    const {error}=await A.client.auth.resend({type:'signup',email,options:{emailRedirectTo:location.origin+'/editor'}});
    if(error)throw error;
    status.textContent='Si tu correo sigue pendiente, revisa la carpeta de entrada y spam. Usa el mensaje más reciente.';
  }catch{status.textContent='No pudimos reenviar el correo. Espera unos minutos o contacta a la agencia para revisar tu acceso.'}
  finally{button.disabled=false}
};
const divasPanel = window.createDivasPanel($('divasPanel'), {
  esc, notify,
  session: () => A,
  open: async page => {
    requireMember();
    if(page==='video'){
      divasPanel.hide();
      try{await window.DivasVideo.open({fromPanel:true})}
      catch(e){divasPanel.home();notify(e.message)}
      return;
    }
    if(page==='editor') {
      PV.kind='design';
      divasPanel.hide();
      if(S.view==='editor') { updateShell(); requestAnimationFrame(fitCanvas); }
      else await showProjects();
    }
    if(page==='gifts') await openGifts();
    if(page==='accounts') await run(openMembers);
    if(page==='resources') await run(openResourceManager);
    if(page==='account') await run(openAccount);
    if(page==='logout') await run(logoutAccount);
  }
});
// La mascota utiliza el mismo buscador que el editor. No ejecuta acciones de edición.
window.DivasBotBridge = {
  panel:divasPanel,
  get canvas(){return S.opened&&S.view==='editor'&&$('divasPanel').hidden},
  async point(query){
    if(!this.canvas||S.busy||CR.session||CO.room||!A.member?.active)return;
    const key=matchHelpQuery(query);
    const item=HELP_TOPICS[key];
    if(!item)return;
    let target;
    if(['texto','imagen','acciones','pieza','tabla','estilo','textos','logos','figuras','fondo','capas'].includes(item.context)){
      await revealHelp(key);
      await new Promise(requestAnimationFrame);
      const shown=H.active||key;
      target=H.target||helpTarget(shown);
      dismissHint();
      return {target,title:HELP_TOPICS[shown]?.label||item.label,text:helpTopicText(shown),key:shown};
    }
    if(key==='encuadre')target=document.querySelector('[data-action="cropStart"]');
    else target=helpTarget(key);
    return {target,title:item.label,text:helpTopicText(key),key};
  }
};
function aiCanvasReady(){
  return window.DivasBotBridge.canvas&&A.member?.active&&!S.busy&&!CO.room&&!CR.session&&!$('workspace').hidden&&document.body.dataset.studio!=='video';
}
function aiSelectedPhoto(){
  const p=selectedLayer();
  return aiCanvasReady()&&p?.tipo==='imagen'&&!p.bloqueado&&selectedLayers().length===1;
}
window.DivasAI=window.createDivasAI({
  session:()=>A,notify,panel:divasPanel,canvas:aiCanvasReady,photo:aiSelectedPhoto,
  preview(include){
    requireMember();
    if(!aiCanvasReady())throw Error();
    const s=sizeOf();
    return {doc:S.doc,epoch:A.epoch,image:include?outputCanvas('jpg',Math.min(1,1410/s.ancho,1410/s.alto)).toDataURL('image/jpeg',.89):undefined};
  },
  async applyImage(base64,source){
    requireMember();
    if(!aiCanvasReady()||source.epoch!==A.epoch||source.doc!==S.doc)throw Error();
    const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    S.imageIntent={kind:'add',doc:S.doc,epoch:A.epoch};
    await importImages([new File([bytes],'Propuesta de 🤖DivasBot💋.png',{type:'image/png'})]);
  },
  applyTool(changes){
    requireMember();if(!aiSelectedPhoto())throw Error();
    const p=selectedLayer(),values={};
    for(const [key,v] of Object.entries(changes)){
      if(Object.hasOwn(PHOTO_LIMITS,key)&&Number.isFinite(v)){
        const [lo,hi]=PHOTO_LIMITS[key];values[key]=Math.max(lo,Math.min(hi,v));
      }
    }
    if(!Object.keys(values).length)throw Error();
    photoStopCompare();commit(()=>Object.assign(p,values));photoStatus();
  },
  async call(body){
    requireMember();const epoch=A.epoch;
    const {data,error}=await A.client.auth.getSession();
    if(error||!data.session?.access_token||epoch!==A.epoch||data.session.user?.id!==A.user?.id)throw Error('session');
    const response=await fetch(CLOUD.url+'/functions/v1/divas-ai',{method:'POST',headers:{apikey:CLOUD.key,Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer'});
    const json=await response.json();
    if(epoch!==A.epoch)throw Error('session');
    if(!response.ok)throw Error(json?.error||'provider');
    return json;
  }
});
function syncAccess() {
  const locked = !(A.user && A.member?.active);
  if (locked) document.getElementById('giftGallery')?.close();
  if (locked || !isAdmin()) {
    homeVisitRequest++;
    $('homeVisits').hidden = true;
    clearVisitNumbers();
  }
  document.documentElement.toggleAttribute('data-locked', locked);
  window.DivasTheme.bind(locked?null:A.user.id,A.client);
  window.DivasAI.bind(locked?null:A.user.id);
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
