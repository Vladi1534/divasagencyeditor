// Extensión opcional de Divas Bot. El permiso se comprueba de nuevo en el servidor.
window.createDivasAI=({session,notify,panel,canvas,preview,applyImage,photo,applyTool,call})=>{
  const botName='🤖DivasBot💋';
  const mounts=new Set();
  const $=s=>dialog.querySelector(s), root=()=>document.getElementById('divasPanel').shadowRoot;
  const dialog=document.createElement('dialog');dialog.id='divasAI';dialog.setAttribute('aria-labelledby','iaTitle');
  dialog.innerHTML=`<header><div><small>${botName}</small><h2 id="iaTitle">Estudio con IA</h2></div><button type="button" id="iaClose" aria-label="Cerrar estudio IA">×</button></header>
  <div class="iaBody">
    <p id="iaStatus" role="status"></p>
    <details id="iaSetup" hidden>
      <summary>Conectar los créditos de Business</summary>
      <ol><li>Como propietario, revisa el beneficio de créditos de API en <a target="_blank" rel="noopener noreferrer" href="https://admin.openai.com/">Facturación de Business</a>. Antes de reclamarlo, verifica que seas propietario de la organización de API correcta.</li>
      <li>Comprueba el <a target="_blank" rel="noopener noreferrer" href="https://platform.openai.com/settings/organization/billing/credit-grants">saldo de la organización</a> y la fecha de vencimiento. La API se factura por separado.</li>
      <li>Crea un proyecto para Divas y genera una <a target="_blank" rel="noopener noreferrer" href="https://platform.openai.com/api-keys">clave de proyecto</a> con acceso a Responses e imágenes.</li>
      <li>Guarda la clave en <a href="https://supabase.com/dashboard/project/nmwdjakqzssccceedfif/functions/secrets" target="_blank" rel="noopener noreferrer">Secretos de Supabase</a> con el nombre <code>DIVAS_OPENAI_API_KEY</code>. Nunca la envíes por chat.</li>
      <li>Cierra este estudio y ábrelo otra vez. La comprobación de configuración no consume créditos.</li></ol>
    </details>
    <div id="iaModes" aria-label="Herramientas de IA"></div>
    <p id="iaHint"></p>
    <div id="iaPick" hidden><button type="button" id="iaPoint">Señalar en la portada</button><iframe title="Elegir una sección de la portada" hidden></iframe></div>
    <div id="iaTools" hidden></div>
    <div id="iaThread" aria-live="polite"></div>
    <div id="iaResult" hidden></div>
    <form id="iaForm"><label for="iaText" id="iaLabel">Tu mensaje</label><textarea id="iaText" required maxlength="1200" rows="3"></textarea>
    <div class="iaActions"><button type="button" id="iaReset">Nueva consulta</button><button type="submit" class="primary" id="iaSend">Enviar a IA</button></div></form>
    <small class="iaNote">Solo se envían a OpenAI tus mensajes y el material que elijas. Evita incluir datos privados. El piloto permite 20 consultas y 3 solicitudes de imagen al día por cuenta.</small>
  </div>`;
  document.body.append(dialog);
  let uid='',epoch=0,serial=0,state={},syncId=0,mode='chat',chosen='',history=[],working=false,actions=0;
  const client=()=>session().client;
  const active=()=>!!uid&&uid===session().user?.id&&session().member?.active&&!session().identityChanging;
  const element=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e};
  const button=(label,fn)=>{const b=element('button',label);b.type='button';b.onclick=fn;return b};
  const errorText={session:'Vuelve a iniciar sesión.',denied:'Tu cuenta no tiene acceso a esta herramienta.',setup:'Falta conectar la API. Las guías normales siguen disponibles.',invalid:'Revisa la solicitud o usa una imagen de menor tamaño.',limit:'Comprueba tu permiso o espera hasta mañana para renovar tu cupo.',balance:'Revisa los créditos y los límites del proyecto de OpenAI.',key:'La clave del proyecto no está activa. Avisa a administración.',model:'El proyecto aún no tiene acceso al modelo requerido.',provider:'No se pudo obtener la propuesta. Comprueba la conexión y el acceso al modelo.',timeout:'Se agotó el tiempo de espera. Revisa tu consumo antes de reintentar.',incomplete:'La respuesta quedó incompleta. Prueba una petición más sencilla.',too_long:'El texto supera el espacio disponible. Pide una versión más breve.'};
  const status=msg=>{$('#iaStatus').textContent=msg};
  const person=id=>state.people?.find(p=>p.id===id);
  function paint(slot){
    slot.replaceChildren();
    if(!active()||!state.manage||!state.people?.length)return;
    let id=slot.getAttribute('member');
    const row=element('div','');row.className='iaGrant';
    if(!id){
      const select=element('select','');select.setAttribute('aria-label','Persona para gestionar IA');
      const list=state.people;
      for(const p of list){
        const option=element('option',p.name+(p.self?' · Tú':'')+(p.active?'':' · Suspendida'));
        option.value=p.id;select.append(option);
      }
      if(person(slot.selectedId))select.value=slot.selectedId;
      id=slot.selectedId=select.value;select.onchange=()=>{slot.selectedId=select.value;paint(slot)};
      const group=element('div','');group.append(element('strong','Permiso IA'),select);row.append(group);
    }
    const p=person(id);if(!p)return;
    const chip=element('strong',p.enabled?'IA activa':'Sin IA');
    const toggle=button(p.enabled?'Retirar IA':'Otorgar IA',async()=>{
      if(actions||!active()||!state.manage)return;
      const want=!p.enabled;
      if(!confirm((want?'¿Habilitar IA para ':'¿Retirar IA de ')+p.name+'? '+(want?'Podrá usar los créditos de Divas. ':'')+'Su rango se mantiene.'))return;
      const current=epoch;actions++;toggle.disabled=true;syncId++;
      try{
        const {data,error}=await client().rpc('divas_ai_set',{person:p.id,allow_ai:want});
        if(epoch!==current||!active())return;
        if(error||!data?.manage)throw Error();
        syncId++;update(data);
        notify(want?'Permiso IA otorgado.':'Permiso IA retirado.');
      }catch{if(epoch===current)notify('No se pudo cambiar el permiso. Actualiza e inténtalo de nuevo.')}
      finally{actions--;if(epoch===current)void refresh()}
    });
    toggle.setAttribute('aria-label',toggle.textContent+' · '+p.name);
    toggle.disabled=!p.active&&!p.enabled;
    row.append(chip,toggle);slot.append(row);
  }
  customElements.define('divas-permission',class extends HTMLElement{
    connectedCallback(){mounts.add(this);paint(this)}
    disconnectedCallback(){mounts.delete(this)}
  });
  function update(next){
    state=next||{};
    if((!state.enabled||mode==='site'&&!state.site)&&dialog.open)dialog.close();
    for(const slot of mounts)paint(slot);
    document.dispatchEvent(new Event('divas-ai-change'));
  }
  async function refresh(){
    const token=++syncId;
    if(!active())return false;
    try{
      const {data,error}=await client().rpc('divas_ai_state');
      if(token!==syncId||!active())return false;
      if(error||typeof data?.enabled!=='boolean')throw Error();
      update(data);return data.enabled;
    }catch{if(token===syncId)update({});return false}
  }
  function bind(id){
    if((id||'')===uid)return;
    uid=id||'';epoch++;syncId++;serial++;
    if(dialog.open)dialog.close();update({});
    if(uid)void refresh();
  }
  const eligible=()=>active()&&state.enabled===true;
  window.addEventListener('focus',()=>{if(active()&&!actions)void refresh()});
  setInterval(()=>{if(active()&&!document.hidden&&!actions)void refresh()},90000);
  const fields={headline:'Título',signature:'Firma',intro:'Presentación',invitation:'Invitación',faq1:'Primera respuesta',faq2:'Segunda respuesta',faq3:'Tercera respuesta'};
  const labels={chat:'Conversar',site:'Señalar portada',create:'Crear imagen',edit:'Editar diseño',tool:'Crear ajuste'};
  const hints={chat:'Pregúntame por un diseño o cuéntame qué quieres crear.',site:'Señala un texto en la portada. Te propondré un cambio para que lo revises antes de publicar.',create:'Describe una imagen. Primero verás una propuesta y podrás añadirla como capa nueva.',edit:'Se enviará una copia visible del lienzo. Verás el resultado antes de añadirlo como capa. Tu original se conserva.',tool:'Describe el efecto que buscas. Combinaré ajustes del editor para que los reutilices en una foto seleccionada.'};
  const placeholder={chat:'Dame ideas para mi próximo live…',site:'Quiero que esta frase sea más acogedora…',create:'Fondo rosa mate con destellos dorados…',edit:'Conserva el texto y cambia el fondo a un estudio rosado…',tool:'Crea un filtro cálido con luz suave y un toque rosa…'};
  const landing=()=>root().querySelector('#publishForm');
  const field=()=>chosen&&landing()?.elements.namedItem(chosen);
  const supported=()=>state.site&&!document.getElementById('divasPanel').hidden;
  const storageKey=()=>'divas-ia-ajustes:'+uid;
  function saved(){try{const list=JSON.parse(localStorage.getItem(storageKey()));return Array.isArray(list)?list.slice(0,12):[]}catch{return []}}
  function useEffect(effect){
    if(!eligible()||!canvas()||!photo())return status('Selecciona una foto desbloqueada en el editor antes de aplicar este ajuste.');
    try{applyTool(effect.changes);dialog.close();notify('Ajuste aplicado. Puedes usar Deshacer.')}catch{status('Revisa que la capa sea una imagen desbloqueada.')}
  }
  function effects(){
    const el=$('#iaTools');el.replaceChildren();el.hidden=mode!=='tool';
    if(el.hidden)return;
    const entries=saved();
    if(entries.length)el.append(element('strong','Mis ajustes en este navegador'));
    entries.forEach((x,i)=>{
      const row=element('div','');row.className='iaActions';
      row.append(button(x.name,()=>useEffect(x)),button('Quitar',()=>{
        if(!confirm('¿Quitar este ajuste guardado?'))return;
        try{entries.splice(i,1);localStorage.setItem(storageKey(),JSON.stringify(entries));effects()}catch{status('No se pudo actualizar la lista.')}
      }));el.append(row);
    });
  }
  function clear(){
    history=[];chosen='';serial++;
    $('#iaThread').replaceChildren();$('#iaResult').replaceChildren();$('#iaResult').hidden=true;
    const frame=$('#iaPick iframe');frame.hidden=true;frame.onload=null;frame.removeAttribute('src');
    $('#iaText').value='';$('#iaLabel').textContent='Tu mensaje';$('#iaPoint').textContent='Señalar en la portada';
  }
  function select(next){
    if(working)return;
    clear();mode=next;
    for(const b of $('#iaModes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    $('#iaHint').textContent=hints[next];$('#iaText').placeholder=placeholder[next];
    $('#iaPick').hidden=mode!=='site';effects();
    $('#iaSend').textContent=next==='chat'?'Enviar a IA':'Pedir propuesta';
  }
  function speech(who,msg){
    const el=element('div','');el.className='iaLine';
    el.append(element('strong',who),element('p',msg));$('#iaThread').append(el);
  }
  function setWorking(on){
    working=on;
    for(const el of dialog.querySelectorAll('button:not(#iaClose),textarea'))el.disabled=on;
  }
  async function open(initial='',requested='chat'){
    if(!eligible()||dialog.open)return;
    setWorking(false);const modes=$('#iaModes');modes.replaceChildren();
    const choices=['chat',...(supported()?['site']:[]),...(canvas()?['create','edit','tool']:[])];
    choices.forEach(k=>{const b=button(labels[k],()=>select(k));b.dataset.mode=k;modes.append(b)});
    select(choices.includes(requested)?requested:'chat');
    $('#iaText').value=initial.slice(0,1200);
    $('#iaSetup').hidden=!state.manage;$('#iaSetup').open=false;dialog.showModal();
    status('Verificando conexión…');
    const token=epoch;
    try{
      const r=await call({kind:'status'});
      if(token!==epoch||!dialog.open)return;
      $('#iaSetup').hidden=!state.manage||r.ready;
      status(r.ready?'Conexión configurada · Las solicitudes usan créditos de API.':state.manage?'Tu permiso está activo. Falta conectar la clave de API en Supabase. Puedes probar el selector de portada sin gastar créditos.':errorText.setup);
    }catch(e){if(token===epoch&&dialog.open)status(errorText[e.message]||errorText.provider)}
  }
  $('#iaPoint').onclick=async()=>{
    if(!supported()||working)return;
    const current=serial;
    if(!landing())await panel.guideTo('landing');
    for(let i=0;i<100&&panel.loading&&current===serial;i++)await new Promise(r=>setTimeout(r,60));
    if(current!==serial||!dialog.open)return;
    if(!landing()||!supported())return status('Guarda los cambios pendientes y abre Editar portada para seguir.');
    const frame=$('#iaPick iframe');
    frame.hidden=false;frame.onload=()=>{
      if(current!==serial||!frame.contentDocument||!landing())return;
      const doc=frame.contentDocument;
      const targets={headline:'#headline',signature:'#signature',intro:'.intro',invitation:'#invitation',faq1:'.questions details:nth-of-type(1) p',faq2:'.questions details:nth-of-type(2) p',faq3:'.questions details:nth-of-type(3) p'};
      for(const [key,s] of Object.entries(targets)){
        const node=doc.querySelector(s);if(!node)continue;
        node.textContent=landing().elements.namedItem(key).value;
        node.style.cssText+=';outline:2px dashed #be145d;outline-offset:3px;cursor:pointer;border-radius:5px';
        node.setAttribute('role','button');node.tabIndex=0;
        if(node.closest('details'))node.closest('details').open=true;
        const pick=e=>{
          e.preventDefault();e.stopPropagation();chosen=key;frame.hidden=true;
          history=[];$('#iaThread').replaceChildren();$('#iaResult').replaceChildren();$('#iaResult').hidden=true;
          $('#iaPoint').textContent='Cambiar selección';$('#iaLabel').textContent=fields[key]+' · '+field().value;
          $('#iaText').focus();
        };
        node.onclick=pick;node.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')pick(e)};
      }
      doc.addEventListener('click',e=>{if(e.target.closest('a,button')){e.preventDefault();e.stopImmediatePropagation()}},true);
    };
    frame.src='./?preview=1';frame.scrollIntoView({block:'nearest'});
  };
  function showResult(data,source){
    const output=$('#iaResult');output.hidden=false;output.replaceChildren();
    if(data.answer){
      speech(botName,data.answer);
      history.push('Respuesta: '+data.answer.slice(0,800));
    }
    if(data.value&&mode==='site'){
      const replacement=element('p',data.value);
      output.append(element('strong','Propuesta para '+fields[chosen]),replacement,button('Aplicar al borrador',()=>{
        const el=field();
        if(!eligible()||!supported()||!el||el!==source.el||el.value!==source.original||data.value.length>el.maxLength)return status('La sección cambió. Vuelve a seleccionarla.');
        el.value=data.value;el.dispatchEvent(new Event('input',{bubbles:true}));
        dialog.close();el.scrollIntoView({block:'center'});el.focus({preventScroll:true});
        notify('Texto en borrador. Revisa la vista previa antes de publicar.');
      }));
      history.push('Propuesta: '+data.value);
    }else if(data.image&&['create','edit'].includes(mode)){
      const img=document.createElement('img');img.alt='Propuesta de imagen para el diseño';img.src='data:image/png;base64,'+data.image;
      output.append(img,button('Añadir como capa nueva',async()=>{
        if(!eligible()||!canvas()||working)return;
        setWorking(true);
        try{await applyImage(data.image,source);dialog.close()}catch{status('El diseño cambió o no se pudo abrir la imagen.')}finally{setWorking(false)}
      }));
    }else if(mode==='tool'&&Object.keys(data.changes||{}).length){
      const effect={name:data.name||'Ajuste Divas',changes:data.changes};
      output.append(element('strong',effect.name),element('p',Object.entries(effect.changes).map(([k,v])=>k.slice(4)+' '+v).join(' · ')),button('Aplicar a mi foto',()=>useEffect(effect)),
        button('Guardar ajuste',()=>{
          try{localStorage.setItem(storageKey(),JSON.stringify([effect,...saved().filter(x=>x.name!==effect.name)].slice(0,12)));effects();status('Guardado para esta cuenta en este navegador.')}catch{status('No se pudo guardar el ajuste.')}
        }));
    }
    output.scrollIntoView({block:'nearest'});
  }
  $('#iaForm').onsubmit=async e=>{
    e.preventDefault();
    const prompt=$('#iaText').value.trim();
    if(working||!eligible()||!prompt)return;
    const payload={kind:mode,prompt:[...history.slice(-4),'Petición: '+prompt].join('\n').slice(-3400)};
    let source;
    if(mode==='site'){
      const el=field();
      if(!el||!supported())return status('Señala primero el texto de la portada que quieres cambiar.');
      source={el,original:el.value};payload.original=el.value;payload.field=chosen;
    }
    if(mode==='edit'||mode==='create'){
      try{source=preview(mode==='edit');if(source.image)payload.image=source.image}catch{return status('Abre un diseño en el editor y termina cualquier recorte pendiente.')}
    }
    const request=++serial;
    setWorking(true);status('Preparando tu propuesta…');
    try{
      const data=await call(payload);
      if(!dialog.open||request!==serial||!eligible())return;
      history.push('Petición: '+prompt);speech('Tú',prompt);
      status('Propuesta lista. Tú decides si la usas.');$('#iaText').value='';
      showResult(data,source);
    }catch(err){
      if(request===serial){status(errorText[err.message]||errorText.provider);if(err.message==='denied')void refresh()}
    }finally{if(request===serial)setWorking(false)}
  };
  $('#iaReset').onclick=()=>{select(mode);status('Nueva consulta. El historial anterior se descartó.')};
  $('#iaClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{clear();setWorking(false)};
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('click',e=>e.stopPropagation());
  return {open,bind,refresh,get enabled(){return eligible()},get site(){return eligible()&&supported()}};
};
