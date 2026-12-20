// Runs in the editor closure. Supabase verifies the user and divas_members
// before updateAccountUI receives an active membership. Nothing here handles
// passwords, stores its own session or grants permissions.

const buzz=window.DivasGiftReader;
const openGifts=window.createDivasGifts({session:()=>A,admin:isAdmin,esc,insert:placeBuzzGift});
function giftPicker(){
  requireMember();closeMenus();
  if(!S.opened||S.view!=='editor')return openGifts();
  $('assetDialog').close();
  return openGifts(true,{intent:assetContext(null,'add','regalos')});
}
// El mismo catálogo sirve para añadir y para reemplazar desde el selector de recursos.
function giftCategory(intent){
  const host=$('assetGiftPane'),input=$('assetPickerSearch'),active=K.category==='regalos'&&intent.category!=='textos'&&intent.kind!=='background';
  $('assetDialog').classList.toggle('buzz-active',active);
  host.hidden=!active;
  input.placeholder=active?'Buscar regalo o precio en diamantes':'Buscar en tu agencia…';
  input.setAttribute('aria-label',active?'Buscar regalo':'Buscar recurso');
  $('assetPickerSeason').hidden=active;
  const guide=$('assetDialog').querySelector('[data-guide]');
  if(guide)guide.dataset.guide=active?'gifts':'templates';
  if(!active){openGifts.detach();return false}
  openGifts.mount({host,search:input,intent});
  return true;
}
function fitBuzz(p,g,src,im,extent){
  const {w,h}=imageSize(im),factor=Math.min(8192,extent)/Math.max(w,h);
  Object.assign(p,{src,original:src,w:w*factor,h:h*factor,recorte:null,buzzGift:g});
}
async function placeBuzzGift(g,src,intent,ok){
  requireMember();assertAssetContext(intent);
  const im=await loadImage(src);
  if(!ok())return;
  assertAssetContext(intent);
  if(!S.opened||S.view!=='editor')throw Error('Vuelve a abrir tu diseño.');
  const replacing=intent.kind==='replace',s=sizeOf();
  if(!replacing&&S.doc.capas.length>=200)throw Error('El proyecto admite hasta 200 capas.');
  const p=replacing?S.doc.capas.find(x=>x.id===intent.id):layer('imagen',{x:s.ancho/2,y:s.alto/2});
  if(!p||p.tipo!=='imagen'||p.rol==='fondo')throw Error('Elige una capa de imagen.');
  const extent=replacing?Math.max(p.w,p.h):Math.min(360,Math.min(s.ancho,s.alto)*.32);
  CR.imageSection='imagen';
  commit(()=>{
    fitBuzz(p,g,src,im,extent);p.nombre=buzz.fileLabel(g);
    if(!replacing)S.doc.capas.push(p);
    S.multiIds=[];S.multiAnchor=null;S.isolation=p.grupo?p.id:null;S.selected=p.id;
  });
  setTab('ajustes');
}
function buzzPanel(p){
  const g=p.buzzGift;
  if(!g){
    if(!p.src||!/^.+ - \d+(?: · copia)*$/.test(p.nombre))return '';
    return '<button class="wide" data-action="recoverBuzz">Buscar versiones de este regalo</button>';
  }
  return `<section class="buzzLayer" aria-label="Regalo de BuzzCast">
    <div><strong>${esc(g.mode==='price'&&g.label||g.name)}</strong><span>💎 ${buzz.fmt(g.diamonds)}</span></div>
    <div class="giftChoice" role="group" aria-label="Presentación en esta capa">${buzz.modeButtons(g.mode,true)}</div>
    <small>Cambia la presentación sin mover la capa.</small>
    ${g.mode==='price'?`<details class="buzzName" ${!g.label&&/(?:\.{3,}|…)$/.test(g.name)?'open':''}>
      <summary>Editar nombre en este flyer</summary>
      <input type="text" id="buzzCaption" aria-label="Nombre en este flyer" maxlength="80" value="${esc(g.label||g.name)}">
      <div><button data-action="buzzCaption" type="button">Aplicar nombre</button>${g.label?'<button type="button" data-action="buzzRestore">Restaurar</button>':''}</div>
      <small>El precio y el catálogo se mantienen.</small>
    </details>`:''}
  </section>`;
}
async function switchBuzz(p,mode,caption){
  requireMember();
  if(!p||!p.buzzGift||p.bloqueado||p.buzzGift.mode===mode&&caption===undefined)return;
  const intent=assetContext(p.id),g={...p.buzzGift,mode};
  if(caption!==undefined){
    const value=caption.trim().replace(/\s+/g,' ').slice(0,80);
    if(!value)throw Error('Escribe un nombre para el regalo.');
    if(value===(g.label||g.name))return;
    if(value===g.name)delete g.label;else g.label=value;
  }
  assertAssetContext(intent);
  finishBrush();
  if((p.recorte||p.src!==p.original)&&!confirm('La nueva presentación usa el regalo completo y reemplaza el recorte o borrado manual de esta capa. Podrás deshacer el cambio. ¿Continuar?'))return;
  const src=await buzz.variant(g),im=await loadImage(src);
  assertAssetContext(intent);
  if(selectedLayer()!==p||p.bloqueado||selectedLayers().length!==1)throw Error('Selecciona de nuevo el regalo.');
  commit(()=>fitBuzz(p,g,src,im,Math.max(p.w,p.h)));
}
// Las versiones anteriores solo guardaban el PNG y el nombre de archivo.
// El dibujo debe coincidir con la tarjeta o su recorte antes de vincular un regalo.
async function recoverBuzz(p){
  requireMember();
  if(!p||p.buzzGift||p.bloqueado)return;
  const intent=assetContext(p.id),base=p.nombre.replace(/(?: · copia)+$/,''),diamonds=Number(base.split(' - ').at(-1));
  assertAssetContext(intent);
  const rows=await cloudResult(A.client.from('divas_gifts').select('code,name,diamonds,has_image').eq('diamonds',diamonds));
  for(const row of rows.filter(x=>x.has_image!==false&&buzz.fileLabel(x)===base)){
    const item=await cloudResult(A.client.from('divas_gifts').select('code,png').eq('code',row.code).maybeSingle());
    const g=buzz.metadata({...row,mode:'original',card:item?.png});if(!g)continue;
    if(g.card!==p.original){
      if(await buzz.variant(g,'icon')!==p.original&&await buzz.icon(g.card,true)!==p.original)continue;
      g.mode='icon';
    }
    assertAssetContext(intent);
    if(selectedLayer()!==p||p.bloqueado)return;
    commit(()=>p.buzzGift=g);
    notify('Regalo reconocido. Ahora puedes cambiar su presentación.');return;
  }
  notify('No se reconoció el PNG. Usa Reemplazar imagen y elige Regalos de BuzzCast.');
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
// Alta pública. El enlace de registro nunca lleva una contraseña ni un código de sesión.
let nextConfirmation=0,joinAfterLogout=false;
const confirmationURL=()=>location.origin+'/editor';
// Cuando el enlace vuelve a la misma pestaña, solo cambia el fragmento y boot no se repite.
window.addEventListener('hashchange',async()=>{
  const args=new URLSearchParams(location.hash.slice(1));
  if(location.hash!=='#solicitar'&&args.get('type')!=='signup'&&!args.has('error_code'))return;
  readRegistrationCallback();
  if(J.confirmation){
    if(J.confirmation.error==='otp_expired')nextConfirmation=0;
    J.view='login';changeJoinView(false);
  }
  try{await showRegistrationCallback()}
  catch{$('accountStatus').textContent='No pudimos verificar este enlace. Intenta entrar o pide otro correo.'}
});
$('accountTabs').after($('accountStatus'));
function changeJoinView(register){
  const url=new URL(location.href);
  if(url.hash==='#solicitar')url.hash='';
  if(register)url.searchParams.set('registro','1');else url.searchParams.delete('registro');
  globalThis.history.replaceState(globalThis.history.state,'',url.pathname+url.search+url.hash);
  $('joinNotice').hidden=$('joinMail').hidden=true;
}
$('staySigned').onclick=()=>$('joinSession').close();
$('joinNew').onclick=()=>run(async()=>{
  if(!confirm('Se cerrará tu sesión de Divas en este navegador. ¿Continuar con el registro?'))return;
  joinAfterLogout=true;
  try{await logoutAccount()}finally{joinAfterLogout=false}
});
function joinProblem(text,help=false){
  const note=$('joinNotice');note.textContent=text;note.hidden=false;
  if(help){
    const link=$('manualHelp').cloneNode(true);link.removeAttribute('id');
    note.append(' ',link);
  }
  note.scrollIntoView({block:'nearest'});
}
function joinSent(email){
  changeJoinView(false);
  J.view='login';A.error='';updateAccountUI();
  $('loginEmail').value=email;$('joinMail').hidden=false;
  $('joinMail').scrollIntoView({block:'nearest'});
}
$('fixJoinEmail').onclick=()=>{setAccountView('register');$('registerEmail').focus();$('registerEmail').select()};
$('registerForm').addEventListener('input',()=>{$('joinNotice').hidden=true});
$('loginEmail').addEventListener('input',()=>{$('joinMail').hidden=true});
function deliveryProblem(error){
  const code=error?.code;
  if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||error?.status===429)
    return 'Se alcanzó el límite de envíos. Revisa si ya tienes un correo de Divas, espera unos minutos o pide ayuda.';
  if(code==='email_address_not_authorized'||code==='email_send_failed'||/sending confirmation email|email (address )?not authorized/i.test(error?.message||''))
    return 'No pudimos enviar la confirmación. Pide ayuda a la agencia con tu nombre y correo. Nunca envíes tu contraseña.';
  return '';
}
async function requestAccess(){
  if(J.busy||A.ownAuth||A.request||A.member)return;
  const name=$('registerName').value.trim(),email=$('registerEmail').value.trim().toLowerCase();
  const password=$('registerPassword').value,button=$('registerSubmit');
  if(!name||name.length>80)return joinProblem('Escribe tu nombre o nombre artístico.');
  if(!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))return joinProblem('Revisa tu correo. Por ejemplo, nombre@correo.com.');
  if(password.length<12)return joinProblem('Elige una contraseña de 12 caracteres o más.');
  if(password!==$('registerRepeat').value)return joinProblem('Las contraseñas no coinciden. Revisa ambos campos antes de continuar.');
  J.busy=true;A.ownAuth=true;button.disabled=true;button.textContent='Enviando solicitud…';
  $('joinNotice').hidden=true;$('accountStatus').textContent='';
  try{
    if(email===J.submittedEmail)return joinSent(email);
    if(!A.client)await initializeAuth();
    if(!A.client||A.member||A.request)return joinProblem('No pudimos abrir el registro. Actualiza la página y revisa tu conexión.');
    const {data,error}=await awaitAuth(A.client.auth.signUp({email,password,options:{
      data:{display_name:name,divas_request:true},emailRedirectTo:confirmationURL()
    }}));
    if(error)throw error;
    if(!data?.user&&!data?.session)throw Error('Respuesta incompleta');
    J.submittedEmail=email;
    if(data.session){
      changeJoinView(false);J.view='login';
      const next=await verifyMember({allowPending:true});
      await resetAccountWorkspace(next);
      if(!next.member)showDialog('accountDialog');
    }else{
      nextConfirmation=Date.now()+60000;
      joinSent(email);
    }
  }catch(error){
    const warning=deliveryProblem(error);
    if(warning)return joinProblem(warning,true);
    if(['user_already_exists','email_exists'].includes(error?.code)){
      setAccountView('login');$('loginEmail').value=email;
      $('accountStatus').textContent='Si ya tienes cuenta, entra con tu contraseña o pide ayuda a la agencia.';return;
    }
    if(error?.code==='weak_password')return joinProblem('Prueba con 12 caracteres o más, mayúsculas, minúsculas, un número y un símbolo.');
    if(error?.code==='email_address_invalid'||error?.code==='validation_failed')return joinProblem('Comprueba la dirección de correo antes de volver a enviarla.');
    if(error?.code==='signup_disabled')return joinProblem('El registro está cerrado por el momento. Contacta a la agencia.',true);
    joinProblem('No pudimos comprobar el envío. Revisa tu conexión y tu bandeja de entrada antes de volver a intentar.',true);
  }finally{
    if(J.submittedEmail===email||J.view==='login'){
      $('registerPassword').value=$('registerRepeat').value=$('registerPasswordHint').textContent='';
    }
    J.busy=false;A.ownAuth=false;button.disabled=false;button.textContent='Registrarme y solicitar acceso';
  }
}
$('resendConfirm').onclick=async()=>{
  const input=$('loginEmail'),email=input.value.trim().toLowerCase(),button=$('resendConfirm'),status=$('accountStatus');
  if(!input.reportValidity()||button.disabled)return;
  const wait=Math.ceil((nextConfirmation-Date.now())/1000);
  if(wait>0){status.textContent='Revisa también spam. Puedes pedir otro correo en '+wait+' s.';return}
  button.disabled=true;nextConfirmation=Date.now()+60000;
  try{
    const {error}=await awaitAuth(A.client.auth.resend({type:'signup',email,options:{emailRedirectTo:confirmationURL()}}));
    if(error)throw error;
    status.textContent='Si tu correo sigue pendiente, revisa la bandeja de entrada y spam. Abre el mensaje más reciente.';
  }catch(error){
    status.textContent=deliveryProblem(error)||'No pudimos reenviar el correo. Inténtalo más tarde o pide ayuda a la agencia.';
  }finally{button.disabled=false}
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
  if (locked) {document.getElementById('giftGallery')?.close();openGifts.detach();buzz.clear()}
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
// El cierre del diálogo también se dispara al terminar de cerrar sesión.
let goingHome = false;
function returnToCover() {
  if (goingHome) return;
  goingHome = true;
  location.replace(joinAfterLogout?'./registro':'./');
}
for (const dialog of [$('accountDialog'), $('recoveryDialog')]) {
  dialog.addEventListener('close', () => {
    if (A.member?.active || A.switching || A.ownAuth || R.busy ||
        $('recoveryDialog').open || $('accountDialog').open) return;
    returnToCover();
  });
}
window.addEventListener('pageshow', event => {
  if (event.persisted) { goingHome = false; initializeAuth() }
});
boot().catch(error => {
  if (A.member?.active) return notify(error.message);
  A.error = 'No pudimos abrir tu cuenta. Vuelve a intentarlo.';
  showSignIn();
});
