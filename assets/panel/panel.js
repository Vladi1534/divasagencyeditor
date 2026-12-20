// El panel es una vista del editor. Toda lectura y escritura usa la sesión de Supabase existente.
window.createDivasPanel = function(host,bridge){
  const {esc,session,notify}=bridge;
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<link rel="stylesheet" href="assets/panel/panel.css?v=63"><link rel="stylesheet" href="assets/panel/ia.css?v=57"><div id="panel"></div>';
  const $=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
  const icons={
    guide:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9h2m8 0h2M6 13h2m8 0h2',
    invite:'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20q0-5 7-5t7 5M19 7v6M16 10h6',
    requests:'M5 4h14v17H5ZM9 2h6v4H9ZM8 13l3 3 5-6',
    gifts:'M3 10h18V6H3zM5 10v11h14V10M12 6v15M12 6Q3-3 5 5L12 6Q21-3 19 5Z',
    performance:'M3 3v18h18M8 17v-5M13 17V5M18 17V9',
    home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    profile:'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM4 21v-2a8 6 0 0 1 16 0v2',
    editor:'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M16 8a1 1 0 1 0 0 .1',
    video:'M3 5h13v14H3z M16 10l6-4v12l-6-4Z',
    team:'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20q0-5 7-5t7 5M16 4a4 4 0 0 1 0 8m2 4q4 1 4 4',
    accounts:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 11l3 3 5-5',
    resources:'M2 7a2 2 0 0 1 2-2h6l2 2h8q2 0 2 2v9a2 2 0 0 1-2 2H4q-2 0-2-2ZM2 11h20',
    landing:'M3 5h18v15H3ZM3 9h18m-13 0v11',
    support:'M3 14v-3a9 9 0 0 1 18 0v5q0 5-6 5h-3M3 12h4v6H5q-2 0-2-2Zm18 0h-4v6h3',
    logout:'M10 4H4v16h6m-1-8h12m-4-4 4 4-4 4',
    next:'M5 12h14m-6-6 6 6-6 6',menu:'M3 6h18M3 12h18M3 18h18',
    moon:'M21 14A9 9 0 0 1 10 3q-3 13 11 11Z',sun:'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    refresh:'M20 9a8.5 8.5 0 1 0 0 7m0-13v6h-6',play:'M7 4v16l13-8Z',
    close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5 11-11'
  };
  const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  const names={performance:'Mi rendimiento',gifts:'Regalos de BuzzCast',home:'Mi panel',editor:'Editor de imágenes',video:'Editor de videos',profile:'Mi perfil',team:'Emisoras',support:'Soporte',landing:'Editar portada',accounts:'Cuentas y rangos',resources:'Recursos',account:'Mi cuenta',logout:'Cerrar sesión'};
  const apps={buzzcast:'BuzzCast',salsa:'Salsa',cafe:'Café'};
  const date=s=>new Date(s).toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric'});
  let uid,identity,role,manager,admin,current,serial=0,dispose,dirty=false,busy=false;
  const db=()=>session().client;
  const sessionOK=()=>uid&&session().user?.id===uid&&session().member?.active&&!session().identityChanging;
  function navBtn(id,label=names[id],cls=''){
    return '<button type="button" data-page="'+id+'" class="'+cls+'">'+icon(id)+'<span>'+label+'</span></button>';
  }
  function theme(){
    if(!$('#theme'))return;
    const dark=document.documentElement.dataset.theme==='dark';
    host.dataset.skin=dark?'dark':'light';
    $('#theme').innerHTML=icon(dark?'sun':'moon')+'<span>'+(dark?'Modo claro':'Modo oscuro')+'</span>';
    $('#theme').title=dark?'Cambiar a modo claro':'Cambiar a modo oscuro';
    $('#theme').setAttribute('aria-label',$('#theme').title);
  }
  document.addEventListener('divas-theme',theme);
  document.addEventListener('divas-theme-local',()=>notify('El cambio de tema no se pudo sincronizar con tu cuenta.'));
  function sidebar(){
    const label=esc(session().member.display_name);
    const sections=[
      ['', ['home']],
      [manager?'Mi agencia':'Mi actividad',manager?['team','performance','support','landing',...(admin?['accounts']:[])]:['performance','support']],
      ['Crear', ['editor','video','gifts',...(admin?['resources']:[])]],
      ['Mi cuenta',['profile']]
    ];
    $('#panel').innerHTML=`<div class="bar">
      <button id="mobile" aria-label="Abrir menú del panel" aria-expanded="false">${icon('menu')}</button>
      <a class="brand" href="./" aria-label="Ver portada de Divas Agency"><img src="assets/portada/divas.webp" alt="Divas Agency"></a>
      <button id="guideButton" aria-label="Guía rápida de esta sección" title="Guía rápida de esta sección">${icon('guide')}<span>Guía rápida</span></button><button id="theme"></button><button data-page="account" class="badge" title="Mi cuenta"><b>${esc(session().member.display_name.trim()[0]||'D')}</b><span>${label}<small>${role}</small></span></button>
    </div>
    <div id="shade" hidden></div><div class="frame"><aside id="side">
      <nav aria-label="Panel de Divas">${sections.map(([label,ids])=>(label?'<span class="groupName">'+label+'</span>':'')+ids.map(id=>navBtn(id)).join('')).join('')}</nav>
      <div class="bottom"><a href="./" target="_blank" rel="noopener">Ver portada ${icon('next')}</a>${navBtn('logout')}</div>
    </aside><main tabindex="-1" id="main"></main></div>`;
    theme();
  }
  matchMedia('(max-width:950px)').addEventListener('change',()=>{if($('#side'))menu(false)});
  function cleanup(){serial++;dispose?.();dispose=null;dirty=false;busy=false}
  function hide(){cleanup();host.hidden=true;document.documentElement.removeAttribute('data-panel');$('#panel').replaceChildren()}
  function home(){
    if(!sessionOK())return;
    document.documentElement.setAttribute('data-panel','');
    host.hidden=false;document.title='Mi panel · Divas Agency';sidebar();show('home');
  }
  function bind(next,member){
    const key=next?[next,member.role,member.account_title,session().epoch].join('|'):'';
    if(key===identity)return;
    identity=key;uid=next;hide();
    if(!uid){window.DivasGuide.bind('');return}
    admin=member.role==='admin';
    manager=admin||member.account_title==='Dueña';
    names.performance=manager?'Rendimiento del equipo':'Mi rendimiento';
    role=admin?'Administrador':manager?'Dueña':'Emisora';
    window.DivasGuide.bind(role);
    if(!/^#video(?:\/|$)/.test(location.hash))home();
  }
  function menu(on){
    $('#side').classList.toggle('open',on);
    $('#mobile').setAttribute('aria-expanded',String(on));
    $('#shade').hidden=!on;
    $('#mobile').setAttribute('aria-label',on?'Cerrar menú del panel':'Abrir menú del panel');
    $('#mobile').innerHTML=icon(on?'close':'menu');
  }
  function message(text,err=false){
    const el=$('#message');
    if(!el){if(text)notify(text);return}
    el.textContent=text;el.classList.toggle('error',err);
    if(text && (el.getBoundingClientRect().top<0 || el.getBoundingClientRect().bottom>innerHeight))
      el.scrollIntoView({block:'center'});
  }
  const fail=err=>err?.message&&['P0001','22023'].includes(err.code)?err.message:
    err?.code==='42501'?'Tu cuenta no tiene este permiso. Vuelve a entrar para actualizar tu rango.':
    err?.friendly||'No se pudo completar la operación. Revisa la conexión e inténtalo de nuevo.';
  const warn=friendly=>Object.assign(new Error(friendly),{friendly});
  function usable(token){return token===serial&&sessionOK()&&!host.hidden}
  async function request(query,token){
    const {data,error}=await query;
    if(!usable(token))throw warn('La sesión cambió.');
    if(error)throw error;
    return data;
  }
  async function task(fn){
    if(busy||!sessionOK())return;
    const token=serial;
    busy=true;$('#main').setAttribute('aria-busy','true');
    try{await fn(token)}catch(e){if(usable(token))message(fail(e),true)}
    finally{if(usable(token)){busy=false;$('#main').removeAttribute('aria-busy')}}
  }
  async function open(page){
    if(!sessionOK()||busy)return;
    if(['team','landing'].includes(page)&&!manager||['accounts','resources'].includes(page)&&!admin)return;
    menu(false);
    if(page==='account'||page==='gifts')return bridge.open(page);
    if(dirty&&!confirm('¿Salir sin guardar tus cambios?'))return;
    if(['editor','video','logout','accounts','resources'].includes(page)){
      if(dirty)show('home');
      return bridge.open(page);
    }
    show(page);
  }
  function show(page,id){
    cleanup();current=page;
    $('#main').removeAttribute('aria-busy');
    all('nav [data-page]').forEach(b=>b.setAttribute('aria-current',b.dataset.page===page?'page':'false'));
    $('#main').innerHTML=`${page==='home'?'':`<div class="heading"><div><button class="back" data-page="home">‹ Mi panel</button><h1>${names[page]}</h1></div>
      ${['team','support','performance'].includes(page)?'<button data-page="'+page+'" class="line">'+icon('refresh')+' Actualizar</button>':''}</div>`}
      <div role="status" id="message"></div><div id="view" class="${page}"></div>`;
    host.scrollTop=0;$('#main').focus({preventScroll:true});
    if(page==='home')return dashboard();
    if(page==='performance')$('.heading .line').onclick=e=>{e.stopPropagation();if(!dirty||confirm('¿Descartar los cambios pendientes y actualizar?'))show(page,id)};
    $('#view').innerHTML='<p class="muted">Cargando…</p>';
    void task(async token=>{
      try {await ({team,profile,landing,support,performance:performancePage})[page](token,id)}
      catch(e){if(usable(token))$('#view').innerHTML='<button class="line" data-page="'+page+'">Reintentar</button>';throw e}
    });
  }
  const inviteURL='https://divas-agency.com/registro';
  async function copyInvite(){
    const t=serial;
    try{
      await navigator.clipboard.writeText(inviteURL);
      if(usable(t))message('Enlace copiado. Pégalo en el chat de la nueva emisora. El enlace no vence.');
    }catch{
      if(!usable(t))return;
      const field=$('#inviteAddress');
      field.value=inviteURL;field.hidden=false;
      message('Selecciona y copia este enlace para invitar a una emisora.');
      field.focus();field.select();
    }
  }
  function dashboard(){
    const first=session().member.display_name.trim().split(/\s+/)[0];
    const tile=(id,title,sub,mark=id)=>`<button class="tile" data-page="${id}"><i>${icon(mark)}</i><span><strong>${title}</strong><small>${sub}</small></span>${icon('next')}</button>`;
    const actions=manager?[
      ['team','Mis emisoras','Invitar y ver perfiles'],
      ['performance','Ver rendimiento','Horas, monedas y metas por emisora'],
      ['landing','Editar portada','Cambiar foto, videos o contacto'],
      ['gifts','Regalos de BuzzCast','Descargar imágenes para flyers'],
      ...(admin?[['accounts','Cuentas y rangos','Permisos, contraseñas y visitas'],['resources','Recursos','Subir logos, fondos y plantillas']]:[])
    ]:[
      ['performance','Mi rendimiento','Registrar horas, monedas y metas'],
      ['gifts','Regalos de BuzzCast','Descargar imágenes para flyers'],
      ['profile','Mi perfil','Actualizar mis datos y plataformas'],
      ['support','Pedir ayuda','Hablar con la dueña y ver respuestas']
    ];
    $('#view').innerHTML=`<div class="hero">
      <div class="welcome"><p class="eyebrow">${role} · Divas</p>
      <h1>Hola, <em>${esc(first)}</em></h1>
      <p>¿Qué quieres crear?</p>
      <div class="editorChoices">
        <button data-page="editor" class="primary" aria-label="Editor de imágenes" id="launchEditor">${icon('editor')} Imágenes</button>
        <button data-page="video" class="line" aria-label="Editor de videos" id="launchVideo">${icon('video')} Videos</button>
      </div></div><span class="gloss" aria-hidden="true"></span></div>
      ${manager?`<div class="groupTitle"><h2>Mi <em>agencia</em></h2>
        <button class="line" id="quickInvite" title="Invitar a una emisora" aria-label="Invitar emisora · Copiar enlace de registro">${icon('invite')} Invitar emisora</button></div>
        <input id="inviteAddress" aria-label="Enlace de registro" hidden readonly>
        <div class="inbox" id="quickStats">
          <button id="pending" type="button">${icon('requests')}<span><strong>Solicitudes</strong><small aria-live="polite">Revisar ingresos</small></span>${icon('next')}</button>
          ${tile('support','Soporte','Ver consultas')}
        </div>`:'<div id="quickStats"></div><h2>Mi <em>espacio</em></h2>'}
      <div class="tiles">${actions.map(args=>tile(...args)).join('')}</div>
      <div class="foot">${manager?navBtn('profile'):''} ${navBtn('account')} ${navBtn('logout')}</div>`;
    if(!manager){void welcomeSummary(serial);return}
    $('#quickInvite').onclick=copyInvite;
    $('#pending').onclick=()=>{if(!busy&&sessionOK()&&manager)show('team','requests')};
    const t=serial;
    watchRequests(t,()=>managerSummary(t,true));
    void managerSummary(t);
  }
  // Las confirmaciones pueden ocurrir en otro teléfono. Actualizar solo solicitudes,
  // sin cerrar una ficha de emisora ni borrar lo que se estaba buscando.
  function watchRequests(t,read){
    let checking=false;
    async function refresh(){
      if(document.hidden||!usable(t)||checking||busy)return;
      checking=true;
      try{await read()}catch{
        if(usable(t)&&$('#requestHint'))$('#requestHint').textContent='No pudimos actualizar. Reintentaremos en unos segundos.';
      }finally{checking=false}
    }
    const timer=setInterval(refresh,30000);
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('focus',refresh);
    dispose=()=>{
      clearInterval(timer);
      document.removeEventListener('visibilitychange',refresh);
      window.removeEventListener('focus',refresh);
    };
  }
  async function managerSummary(t,onlyRequests=false){
    // El resumen nunca bloquea la navegación ni presenta fallos de red como un cero.
    const count=async(selector,read,one,many,empty)=>{
      try{
        const n=await read();
        if(!usable(t)||!Number.isInteger(n))return;
        const el=$(selector);
        el.classList.toggle('waiting',n>0);
        el.querySelector('small').setAttribute('aria-live','polite');
        el.querySelector('small').textContent=n===0?empty:n===1?one:format(n)+' '+many;
      }catch{/* Los accesos siguen disponibles aunque no se obtenga el contador. */}
    };
    await Promise.all([
      count('#pending',async()=>(await request(db().rpc('divas_panel_requests'),t)).requests.length,
        '1 por revisar','por revisar','Sin pendientes'),
      !onlyRequests&&count('.inbox .tile',async()=>{
        const {count,error}=await db().from('divas_cases').select('id',{count:'exact',head:true}).eq('closed',false);
        if(!error)return count;
      },'1 consulta abierta','consultas abiertas','Sin consultas abiertas')
    ]);
  }
  const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Santiago'});
  const format=n=>n.toLocaleString('es-CL');
  const time=n=>Math.floor(n/60)+' h'+(n%60?' '+n%60+' min':'');
  function totals(entries,app){
    const total={coins:0,real:0,counted:0,days:0,best:null};
    for(const d of entries){
      total.coins+=d.coins+d.pv;total.real+=d.minutes;
      total.counted+=app==='buzzcast'?Math.min(180,d.minutes):d.minutes;
      if(d.minutes)total.days++;
      if(!total.best||d.coins+d.pv>total.best.coins+total.best.pv)total.best=d;
    }
    return total;
  }
  function bar(amount,target,title,unit=format){
    const pct=target?Math.floor(amount*100/target):0;
    return target?`<div class="progress"><div class="row"><strong>${title}</strong><b>${format(pct)} %</b></div><progress max="100" value="${Math.min(100,pct)}"></progress><small>${unit(amount)} de ${unit(target)} · ${amount>=target?'¡Meta cumplida!':'Faltan '+unit(target-amount)}</small></div>`:'';
  }
  async function activityData(t,app,month,id){
    const from=month+'-01',next=new Date(from+'T00:00:00Z');
    next.setUTCMonth(next.getUTCMonth()+1);
    async function pages(table){
      const rows=[];
      for(let n=0;;n+=500){
        let q=db().from(table).select('*').eq('app',app).order('user_id');
        if(id)q=q.eq('user_id',id);
        q=table==='divas_days'?q.gte('day',from).lt('day',next.toISOString().slice(0,10)).order('day',{ascending:false}):q.eq('month',from);
        const data=await request(q.range(n,n+499),t);
        rows.push(...data);if(data.length<500)return rows;
      }
    }
    return Promise.all(['divas_days','divas_goals'].map(pages));
  }
  async function welcomeSummary(t){
    const month=today().slice(0,7);
    try{
      const [days,goals]=await activityData(t,'buzzcast',month,uid);
      if(!usable(t))return;
      const stats=totals(days,'buzzcast');
      $('#quickStats').innerHTML=`<div class="monthCard"><button class="monthLink" data-page="performance"><span><strong>BuzzCast · ${monthLabel(month)}</strong><small>${days.length?format(stats.coins)+' monedas · '+time(stats.counted)+' válidas · '+stats.days+' días':'Registra tu primera jornada y define tus metas del mes.'}</small></span>${icon('next')}</button><button id="quickDay" class="line">＋ Registrar jornada</button></div>`;
      $('#quickDay').onclick=()=>{if(!busy&&sessionOK()&&!manager)show('performance',{newDay:true})};
    }catch{/* La navegación se mantiene disponible sin conexión. */}
  }
  const monthLabel=m=>new Date(m+'-01T12:00:00Z').toLocaleDateString('es-CL',{month:'long',year:'numeric',timeZone:'UTC'});
  async function performancePage(t,options={}){
    const now=today(),month=options.month||now.slice(0,7),app=options.app||'buzzcast';
    const id=manager?options.id:uid;
    const [roster,[days,goals]]=await Promise.all([manager?request(db().rpc('divas_panel_roster'),t):null,activityData(t,app,month,id)]);
    const person=manager&&id?roster.members.find(m=>m.id===id):null;
    if(manager&&id&&!person)throw warn('La emisora ya no figura en el equipo.');
    const metric=(v,k)=>`<div class="metric"><b>${v}</b><small>${k}</small></div>`;
    const go=(opts,force=false)=>{
      if(!force&&dirty&&!confirm('¿Descartar los cambios pendientes?'))return false;
      show('performance',{id,app,month,...opts});return true;
    };
    const last=new Date(month+'-01T12:00:00Z');last.setUTCMonth(last.getUTCMonth()+1,0);
    const end=[now,last.toISOString().slice(0,10)].sort()[0];
    const filters=`<div class="filters"><label>Plataforma<select id="platform">${Object.entries(apps).map(([key,title])=>`<option value="${key}" ${app===key?'selected':''}>${title}</option>`).join('')}</select></label><label>Mes<input id="month" type="month" min="2000-01" max="${now.slice(0,7)}" value="${month}"></label></div>`;
    const view=$('#view');
    view.innerHTML=`${person?`<button id="allStats" class="line">‹ Todas las emisoras</button><h2>${esc(person.name)}</h2><small>${esc([person.profile?.alias,person.profile?.[app],person.profile?.country].filter(Boolean).join(' · '))}</small>`:''}
      ${filters}<p class="muted">Datos registrados por ${manager?'las emisoras':'ti'}. ${app==='buzzcast'?'Hasta 3 horas válidas al día. Sala PV suma monedas, sin horas.':'Se contabilizan todas las horas registradas.'}</p>`;
    $('#platform').onchange=e=>{if(!go({app:e.target.value}))e.target.value=app};
    $('#month').onchange=e=>{const el=e.target;if(!el.value||!/^\d{4}-(0[1-9]|1[012])$/.test(el.value)||!el.validity.valid||!go({month:el.value}))el.value=month};
    if(person)$('#allStats').onclick=()=>go({id:null});
    const area=document.createElement('div');view.append(area);
    if(manager&&!id){
      const list=roster.members;
      const buckets=new Map();
      for(const d of days){if(!buckets.has(d.user_id))buckets.set(d.user_id,[]);buckets.get(d.user_id).push(d)}
      const cards=list.map((m,i)=>{
        const rows=buckets.get(m.id)||[],v=totals(rows,app),g=goals.find(r=>r.user_id===m.id);
        return `<article class="item"><div class="row"><div><strong>${esc(m.name)}</strong><small>${esc([m.profile?.alias,m.profile?.[app],m.active?'Activa':'Suspendida'].filter(Boolean).join(' · '))}</small></div>
          <button class="line" data-report="${i}">Ver rendimiento</button></div>
          <p>${rows.length?format(v.coins)+' monedas · '+time(v.counted)+' válidas · '+v.days+' días':'Sin jornadas este mes'}</p>${bar(v.coins,g?.coins,'Monedas')}${bar(v.counted,g?.hours*60,'Horas válidas',time)}</article>`;
      });
      const group=totals(list.flatMap(m=>buckets.get(m.id)||[]),app);
      area.innerHTML=`<div class="metrics">${metric(list.length,'Emisoras')}${metric(list.filter(m=>buckets.has(m.id)).length,'Con registros')}${metric(format(group.coins),'Monedas')}${metric(time(group.counted),'Horas válidas')}</div>
        <section class="box"><h2>Por emisora</h2><input type="search" id="searchStats" placeholder="Buscar nombre, alias o ID" aria-label="Buscar rendimiento">${cards.join('')||'<p>Todavía no hay emisoras.</p>'}<p id="noMatch" hidden>Sin coincidencias.</p></section>`;
      all('[data-report]').forEach(b=>b.onclick=()=>go({id:list[b.dataset.report].id}));
      $('#searchStats').oninput=e=>{
        const q=e.target.value.trim().toLowerCase();
        all('.item').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q));
        $('#noMatch').hidden=!!$('.item:not([hidden])');
      };
      return;
    }
    const stats=totals(days,app),goal=goals[0],best=stats.best;
    const num=(name,label,max,val=0)=>`<label>${label}<input required type="number" name="${name}" min="0" max="${max}" step="1" value="${val}" inputmode="numeric"></label>`;
    const progress=bar(stats.coins,goal?.coins,'Monedas')+bar(stats.counted,goal?.hours*60,'Horas válidas',time);
    const short=d=>d.split('-').reverse().slice(0,2).join('/');
    area.innerHTML=`<div class="metrics">${metric(format(stats.coins),'Monedas')}${metric(time(stats.counted),'Horas válidas')}${metric(time(stats.real),'Horas reales')}${metric(stats.days,'Días en vivo')}</div>
      ${manager?'':'<button id="addDay" class="primary">＋ Registrar jornada</button>'}
      <section class="box"><h2>Metas de ${monthLabel(month)}</h2>${progress||'<p class="muted">Todavía no hay metas para este mes.</p>'}
      ${manager?'':`<details><summary>${goal?'Editar metas':'Definir metas'}</summary><form id="goalForm"><div class="fields">${num('coins','Monedas',999999999,goal?.coins)}${num('hours','Horas válidas',744,goal?.hours)}</div><small>Usa 0 para dejar una meta sin definir.</small>${save('Guardar metas')}</form></details>`}</section>
      ${manager?'':`<form id="dayForm" class="box" hidden><div class="row"><h2 id="dayTitle">Registrar jornada</h2><button type="button" class="line" id="cancelDay">Cancelar</button></div>
        <label>Fecha en Chile<input type="date" name="day" min="${month}-01" max="${end}" value="${end}" required></label><p id="dayHint" class="muted"></p>
        <div class="fields">${num('h','Horas en vivo',24)}${num('m','Minutos adicionales',59)}${num('coins','Monedas en vivo',999999999)}${app==='buzzcast'?num('pv','Monedas en Sala PV',999999999):''}</div>
        <small>Ingresa el total del día, sumando todas tus transmisiones.</small>${save('Guardar jornada')}</form>`}
      <section class="box"><h2>Historial diario</h2>${best?`<p class="muted">Mejor día · ${short(best.day)} con ${format(best.coins+best.pv)} monedas</p>`:'<p class="muted">Sin jornadas registradas este mes.</p>'}
      ${days.map((d,i)=>`<div class="row item"><div><strong>${short(d.day)} · ${format(d.coins+d.pv)} monedas</strong><small>${time(d.minutes)} reales${app==='buzzcast'?' · '+time(Math.min(180,d.minutes))+' válidas · '+format(d.pv)+' en PV':''}</small></div>
        ${manager?'':`<div><button class="line" data-editday="${i}">Editar</button><button data-delday="${i}">Eliminar</button></div>`}</div>`).join('')}</section>`;
    if(manager)return;
    const form=$('#dayForm');
    function editDay(day){
      const d=days.find(r=>r.day===day);
      form.hidden=false;form.elements.day.value=day;
      form.elements.h.value=Math.floor((d?.minutes||0)/60);form.elements.m.value=(d?.minutes||0)%60;
      form.elements.coins.value=d?.coins||0;if(form.elements.pv)form.elements.pv.value=d?.pv||0;
      $('#dayTitle').textContent=d?'Editar jornada':'Registrar jornada';
      $('#dayHint').textContent=d?'Ya existe un registro. Al guardar se actualizará ese día.':'Nueva jornada de '+apps[app]+'.';
      form.scrollIntoView({block:'center'});form.elements.h.focus({preventScroll:true});
    }
    $('#addDay').onclick=()=>{if(form.hidden)editDay(end);else form.scrollIntoView({block:'center'})};
    if(options.newDay)editDay(end);
    $('#cancelDay').onclick=()=>{form.hidden=true;dirty=!!$('#goalForm').dataset.changed};
    $('#goalForm').oninput=e=>e.currentTarget.dataset.changed='1';
    form.elements.day.onchange=e=>{if(e.target.value&&e.target.validity.valid)editDay(e.target.value)};
    all('[data-editday]').forEach(b=>b.onclick=()=>{if(form.hidden||!dirty||confirm('¿Descartar los cambios de jornada?'))editDay(days[b.dataset.editday].day)});
    function persist(query,feedback){
      void task(async token=>{await request(query,token);go({},true);message(feedback)});
    }
    all('[data-delday]').forEach(b=>b.onclick=()=>{
      const d=days[b.dataset.delday];
      if(!dirty&&confirm('¿Eliminar la jornada del '+short(d.day)+' en '+apps[app]+'?'))
        persist(db().from('divas_days').delete().eq('user_id',uid).eq('app',app).eq('day',d.day).select('day').single(),'Jornada eliminada.');
      else if(dirty)message('Guarda tus cambios antes de eliminar.',true);
    });
    form.onsubmit=e=>{
      e.preventDefault();const v=values(form),minutes=Number(v.h)*60+Number(v.m),coins=Number(v.coins),pv=Number(v.pv||0);
      if(minutes>1440||!(minutes+coins+pv))return message('Indica horas o monedas. El máximo diario es de 24 horas.',true);
      if($('#goalForm').dataset.changed&&!confirm('Se perderán los cambios de metas sin guardar. ¿Continuar?'))return;
      const row={user_id:uid,app,day:v.day,minutes,coins,pv};
      const exists=days.some(d=>d.day===row.day);
      const q=db().from('divas_days');
      persist((exists?q.update({minutes,coins,pv}).eq('user_id',uid).eq('app',app).eq('day',v.day):q.insert(row)).select('day').single(),'Jornada guardada.');
    };
    $('#goalForm').onsubmit=e=>{
      e.preventDefault();const v=values(e.target);
      if(!form.hidden&&!confirm('Se cerrará la jornada sin guardar. ¿Continuar?'))return;
      persist(db().from('divas_goals').upsert({user_id:uid,app,month:month+'-01',coins:+v.coins,hours:+v.hours},{onConflict:'user_id,app,month'}),'Metas guardadas.');
    };
  }
  function field(name,label,value='',max=60,multi=false,req=false){
    const attrs='name="'+name+'" maxlength="'+max+'" '+(req?'required':'');
    return '<label>'+esc(label)+(multi?'<textarea rows="3" '+attrs+'>'+esc(value||'')+'</textarea>':'<input '+attrs+' value="'+esc(value||'')+'">')+'</label>';
  }
  function values(form){return Object.fromEntries(Array.from(new FormData(form)).filter(([,v])=>typeof v==='string').map(([k,v])=>[k,v.trim()]))}
  const save=(label)=>'<button class="primary" type="submit">'+icon('check')+label+'</button>';
  async function profile(t){
    const p=await request(db().from('divas_profiles').select('*').eq('user_id',uid).maybeSingle(),t)||{};
    $('#view').innerHTML=`<divas-permission member="${esc(uid)}"></divas-permission><form class="box"><h2>${esc(session().member.display_name)}</h2><p class="muted">${role} · ${esc(session().user.email)}</p>
      <div class="fields">${field('alias','Nombre artístico',p.alias)}${field('country','País',p.country)}</div>
      ${field('bio','Sobre mí',p.bio,350,true)}${field('schedule','Horario habitual de transmisión',p.schedule,90)}
      <h3>Mis plataformas</h3><div class="fields">${Object.entries(apps).map(([key,name])=>field(key,'ID en '+name,p[key])).join('')}</div>
      <p class="muted">Los campos son opcionales. ${manager?'Esta ficha es privada.':'La dueña y administración pueden consultar tu ficha.'} Evita incluir contraseñas o datos de pago.</p>
      ${save('Guardar perfil')}</form>`;
    $('form').onsubmit=e=>{
      e.preventDefault();const data=values(e.target);
      void task(async token=>{
        await request(db().from('divas_profiles').upsert({...data,user_id:uid},{onConflict:'user_id'}),token);
        dirty=false;message('Tu perfil se guardó.');
      });
    };
  }
  async function team(t,focus){
    const [roster,review]=await Promise.all(['divas_panel_roster','divas_panel_requests'].map(fn=>request(db().rpc(fn),t)));
    const {members,occupied,capacity}=roster;
    let requests=review.requests;
    const active=members.filter(m=>m.active).length;
    const metric=(n,k)=>'<div class="metric"><b>'+Number(n)+'</b><small>'+k+'</small></div>';
    $('#view').innerHTML=`<div class="metrics">${metric(members.length,'Registradas')}${metric(active,'Activas')}${metric(review.approved_by_me,'Aprobadas por mí')}${metric(requests.length,'Pendientes')}</div>
      <div class="row"><p class="muted">${capacity===null?'Sin límite de accesos aprobados':occupied+' de '+capacity+' cupos ocupados'}</p>
      <button class="line" id="invite">Copiar enlace de registro</button></div><small>Comparte divas-agency.com/registro. No vence. Cada chica debe confirmar su correo antes de que puedas aprobarla.</small><input id="inviteAddress" aria-label="Enlace de registro" hidden readonly>
      <section class="box" id="requests" tabindex="-1"><h2>Solicitudes</h2><small id="requestHint">Las solicitudes se actualizan cada 30 segundos.</small><div id="requestList" aria-live="polite"></div></section>
      <section class="box"><h2>Mis emisoras</h2><small>Abre una ficha para ver sus datos o consultar su rendimiento.</small><input type="search" aria-label="Buscar emisora" placeholder="Buscar por nombre, país o ID">
      ${members.map((m,i)=>`<details class="item"><summary>${esc(m.name)} <small>${m.active?'Activa':'Suspendida'} · ${date(m.created)}</small></summary>
      <divas-permission member="${esc(m.id)}"></divas-permission>
      ${m.profile?Object.entries({alias:'Nombre artístico',country:'País',bio:'Sobre mí',schedule:'Horario',...apps}).filter(([k])=>m.profile[k]).map(([k,l])=>'<p><strong>'+l+'</strong> · '+esc(m.profile[k])+'</p>').join('')||'Ficha pendiente':'Ficha pendiente'}<button class="line" data-performance="${i}">Ver rendimiento</button></details>`).join('')||'<p>Aún no se han aprobado emisoras.</p>'}</section>`;
    const empty=document.createElement('p');empty.hidden=true;empty.textContent='No encontramos coincidencias. Prueba con otro nombre o ID.';
    $('[type=search]').after(empty);
    $('[type=search]').oninput=e=>{
      const term=e.target.value.toLowerCase().trim();
      all('.team details').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(term));
      empty.hidden=!term||!!$('.team details:not([hidden])');
    };
    all('[data-performance]').forEach(b=>b.onclick=()=>show('performance',{id:members[b.dataset.performance].id}));
    $('#invite').onclick=copyInvite;
    if(focus==='requests'){
      $('#requests').focus({preventScroll:true});$('#requests').scrollIntoView({block:'start'});
    }
    function renderRequests(){
      $('#requestList').innerHTML=requests.map((r,i)=>`<article class="row item"><div><strong>${esc(r.name)}</strong><small>${esc(r.email)} · ${date(r.created)}</small>
        <small>${r.verified?'Correo confirmado':'Falta confirmar el correo'}</small></div><div class="row">
        <button class="line" data-verdict="reject" data-i="${i}">Rechazar</button>
        <button class="primary" data-verdict="approve" data-i="${i}" ${r.verified?'':'disabled'}>Aprobar</button></div></article>`).join('')||'<p class="muted">No hay solicitudes pendientes.</p>';
      all('[data-verdict]').forEach(b=>b.onclick=()=>{
        const r=requests[Number(b.dataset.i)],verdict=b.dataset.verdict;
        if(!confirm('¿'+(verdict==='approve'?'Aprobar a ':'Rechazar la solicitud de ')+r.name+'?'))return;
        void task(async token=>{
          await request(db().rpc('divas_panel_decide',{target:r.id,verdict}),token);
          show('team');message(verdict==='approve'?'Acceso aprobado. Ya puede entrar con su contraseña.':'Solicitud rechazada.');
        });
      });
    }
    renderRequests();
    watchRequests(t,async()=>{
      const next=await request(db().rpc('divas_panel_requests'),t);
      if(busy)return;
      $('#requestHint').textContent='Las solicitudes se actualizan cada 30 segundos.';
      if(JSON.stringify(requests)===JSON.stringify(next.requests))return;
      requests=next.requests;
      $('.team .metrics .metric:last-child b').textContent=requests.length;
      renderRequests();
    });

  }
  async function support(t,id){
    if(id){
      const [c,replies]=await Promise.all([
        request(db().from('divas_cases').select('*').eq('id',id).single(),t),
        request(db().from('divas_replies').select('*').eq('case_id',id).order('created_at'),t)
      ]);
      const post=(author,sender,body,when)=>`<div class="post ${author===uid?'mine':''}"><small>${author===uid?'Tú':esc(sender)} · ${date(when)}</small><p>${esc(body)}</p></div>`;
      $('#view').innerHTML=`<section class="box"><button class="back" data-page="support">‹ Consultas</button><h2>${esc(c.subject)}</h2>
        <p class="muted">${c.team==='admin'?'Soporte técnico':'Atención de la agencia'} · ${c.closed?'Resuelta':'Abierta'}</p>
        <divas-permission member="${esc(c.creator)}"></divas-permission>
        ${post(c.creator,c.sender,c.detail,c.created_at)}${replies.map(r=>post(r.author,r.sender,r.body,r.created_at)).join('')}
        ${c.closed?'':`<form>${field('body','Tu respuesta','',1500,true,true)}${save('Responder')}</form>`}
        <button id="closeCase" class="line">${c.closed?'Reabrir consulta':'Marcar como resuelta'}</button></section>`;
      $('#closeCase').onclick=()=>task(async token=>{
        await request(db().from('divas_cases').update({closed:!c.closed}).eq('id',c.id).select('id').single(),token);
        show('support',id);
      });
      if($('form'))$('form').onsubmit=e=>{
        e.preventDefault();const {body}=values(e.target);if(!body)return;
        void task(async token=>{
          await request(db().from('divas_replies').insert({case_id:c.id,body}),token);
          show('support',id);
        });
      };
      $('.heading .line').onclick=e=>{e.stopPropagation();if(!dirty||confirm('¿Descartar el borrador y actualizar?'))show('support',id)};
      return;
    }
    const cases=await request(db().from('divas_cases').select('id,creator,sender,team,subject,closed,created_at').order('closed').order('created_at',{ascending:false}),t);
    const title=manager?'Contactar al administrador':'Escribir a la dueña';
    $('#view').innerHTML=`${admin?'<divas-permission></divas-permission>':`<details class="box" ${cases.length?'':'open'}><summary>${title}</summary>
      <form>${field('subject','Asunto','',100,false,true)}${field('detail','¿Qué necesitas resolver?','',1500,true,true)}
      <p class="muted">${manager?'Tu consulta va a soporte técnico.':'La dueña y el administrador pueden responder.'} No compartas contraseñas ni códigos.</p>${save('Enviar consulta')}</form></details>`}
      <section class="box"><h2>${manager?'Bandeja de soporte':'Mis consultas'}</h2>
      ${cases.map((c,i)=>`<button class="thread" data-case="${i}"><span><strong>${esc(c.subject)}</strong><small>${c.creator===uid?'Tú':esc(c.sender)} · ${c.team==='admin'?'Técnica':'Agencia'} · ${date(c.created_at)}</small></span><span class="tag">${c.closed?'Resuelta':'Abierta'}</span></button>`).join('')||'<p class="muted">No hay consultas todavía.</p>'}</section>`;
    all('[data-case]').forEach(b=>b.onclick=()=>{if(!dirty||confirm('¿Descartar el borrador?'))show('support',cases[b.dataset.case].id)});
    if($('form'))$('form').onsubmit=e=>{
      e.preventDefault();const {subject,detail}=values(e.target);
      if(!subject||!detail)return message('Completa el asunto y la consulta.',true);
      void task(async token=>{
        const result=await request(db().from('divas_cases').insert({subject,detail,team:manager?'admin':'agency'}).select('id').single(),token);
        show('support',result.id);message('Consulta enviada.');
      });
    };
  }
  async function landing(t){
    const saved=await request(db().from('divas_landing').select('*').single(),t);
    const bucket=db().storage.from('divas-guides'),covers=db().storage.from('divas-covers'),media=window.DivasMedia;
    const files={},local={};
    const release=k=>{if(local[k])URL.revokeObjectURL(local[k]);delete local[k];delete files[k]};

    $('#view').innerHTML=`<form id="publishForm" class="box">
      <div class="jump"><strong>¿Qué quieres cambiar?</strong><div>
        ${[['coverTools','Foto'],['videosTitle','Videos'],['introTitle','Textos'],['contactTitle','Contacto'],['faqTitle','Preguntas']].map(([id,label])=>`<button type="button" data-jump="${id}">${label}</button>`).join('')}
      </div></div>
      <section id="coverTools"></section>
      <h2 id="videosTitle">Videos de las plataformas</h2>
      <p class="muted">Al tocar un logo se abre su video. Usa una publicación de @divass_agency o sube un MP4 o WebM de hasta 50 MB.</p>
      ${Object.entries(apps).map(([k,title])=>`<div class="clip item" id="clip-${k}">
        <div class="row appInfo"><img width="42" height="42" src="assets/portada/${k}.webp" alt="">
          <div><strong>${title}</strong><small id="state-${k}"></small></div></div>
        <div class="row">
          <button type="button" class="line" id="edit-${k}">TikTok</button>
          <label class="pick">Subir video<input type="file" data-video="${k}" aria-label="Video de ${title}" accept="video/mp4,video/webm"></label>
          <button type="button" id="remove-${k}">Quitar</button>
        </div>
        <div class="linkEdit" id="links-${k}" hidden>
          <label>Enlace de TikTok para ${title}<input autocomplete="off" id="url-${k}" type="text" inputmode="url" placeholder="https://www.tiktok.com/@divass_agency/video/…" maxlength="900"></label>
          <small>Abre el video en el navegador y copia la dirección completa de @divass_agency.</small>
          <div class="row"><button type="button" class="line" id="suggest-${k}">Usar sugerido</button>
            <a id="watch-${k}" target="_blank" rel="noopener noreferrer">Ver en TikTok ↗</a></div>
        </div>
        <video hidden controls playsinline preload="metadata" id="local-${k}"></video>
      </div>`).join('')}
      <h2 id="introTitle">Presentación</h2>
      <div class="fields">${field('headline','Título',saved.headline,22,false,true)}${field('signature','Firma',saved.signature,18,false,true)}</div>
      ${field('intro','Presentación',saved.intro,220,true,true)}${field('invitation','Cómo unirte',saved.invitation,220,true,true)}
      <h2 id="contactTitle">Contacto</h2>
      <div class="fields">${field('whatsapp','WhatsApp con código de país',saved.whatsapp,18,false,true)}${field('tiktok','Usuario de TikTok',saved.tiktok,25,false,true)}</div>
      <h2 id="faqTitle">Preguntas frecuentes</h2>
      ${['¿Puedo empezar sin experiencia?','¿Qué plataforma me conviene?','¿Cómo puedo monetizar mis lives?'].map((q,i)=>field('faq'+(i+1),q,saved['faq'+(i+1)],400,true,true)).join('')}
      <div class="row sticky"><button type="button" class="line" id="preview">Vista previa</button>${save('Publicar cambios')}</div>
      </form>
      <dialog id="previewBox"><div class="row"><strong>Vista previa</strong><button class="line" id="endPreview">Cerrar</button></div><iframe allow="autoplay; fullscreen" title="Vista previa de la portada"></iframe></dialog>`;
    const form=$('#publishForm');
    all('[data-jump]').forEach(b=>b.onclick=()=>{
      const target=$('#'+b.dataset.jump);
      target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
    });
    const cover=window.createCoverEditor({$,media,saved,bucket:covers,active:()=>usable(t),dirty:()=>dirty=true});
    dispose=()=>{cover.close();Object.keys(local).forEach(release)};
    const videoSources={};
    all('[data-video]').forEach(input=>{
      const k=input.dataset.video,player=$('#local-'+k),status=$('#state-'+k),remove=$('#remove-'+k);
      const edit=$('#edit-'+k),links=$('#links-'+k),url=$('#url-'+k),watch=$('#watch-'+k);
      const id=media.post(saved,k);
      videoSources[k]=saved[k]?'file':id?'post':'off';
      url.value=id?media.watch(id):'';
      function describe(){
        const kind=videoSources[k],post=media.parse(url.value);
        status.textContent=kind==='file'?(files[k]?.name||'Archivo publicado'):kind==='off'?'Sin video':
          !post?'Falta el enlace completo':post===media.defaults[k]?'TikTok · '+media.descriptions[k]:'TikTok · @divass_agency';
        watch.hidden=!post;
        if(post)watch.href=media.watch(post);else watch.removeAttribute('href');
        remove.hidden=kind==='off';
        edit.textContent=links.hidden?'TikTok':'Cerrar enlace';
        edit.setAttribute('aria-expanded',String(!links.hidden));
      }
      function clearFile(){
        release(k);input.value='';player.pause();player.removeAttribute('src');player.load();player.hidden=true;
      }
      function usePost(){clearFile();videoSources[k]='post';describe();dirty=true}
      url.oninput=usePost;
      edit.onclick=()=>{links.hidden=!links.hidden;describe();if(!links.hidden)url.focus()};
      $('#suggest-'+k).onclick=()=>{url.value=media.watch(media.defaults[k]);usePost()};
      input.onchange=()=>{
        const f=input.files[0];input.value='';if(!f)return;
        if(!['video/mp4','video/webm'].includes(f.type)||!f.size||f.size>50000000){
          message('Elige un video MP4 o WebM de hasta 50 MB.',true);return;
        }
        release(k);files[k]=f;local[k]=URL.createObjectURL(f);videoSources[k]='file';
        links.hidden=true;url.value='';player.hidden=false;player.src=local[k];dirty=true;describe();
        player.onerror=()=>{if(files[k]===f)message('Este navegador no puede reproducir '+apps[k]+'. Usa un MP4 compatible.',true)};
      };
      remove.onclick=()=>{clearFile();links.hidden=true;url.value='';videoSources[k]='off';dirty=true;describe()};
      describe();
    });
    function read(){
      if(!form.reportValidity())return;
      const data=values(form);
      data.whatsapp=data.whatsapp.replace(/[+ ()-]/g,'');
      data.tiktok=data.tiktok.replace(/^@/,'');
      if(!/^[1-9]\d{6,14}$/.test(data.whatsapp)||!/^\w[\w.]{1,23}$/.test(data.tiktok)||Object.values(data).some(v=>!v)){
        message('Revisa los textos, el número internacional de WhatsApp y el usuario de TikTok.',true);return;
      }
      for(const k of Object.keys(apps)){
        if(local[k]&&(!$('#local-'+k).videoWidth||$('#local-'+k).error)){
          message('Comprueba que se reproduzca el video de '+apps[k]+' antes de continuar.',true);return;
        }
        const usePost=videoSources[k]==='post',url=$('#url-'+k);
        data[k]=videoSources[k]==='file'?saved[k]||null:null;
        data[k+'_tiktok']=usePost?media.parse(url.value):null;
        if(usePost&&!data[k+'_tiktok']){
          $('#links-'+k).hidden=false;$('#edit-'+k).textContent='Cerrar enlace';
          message('Revisa el enlace de '+apps[k]+'. Usa el enlace completo del video de @divass_agency.',true);url.focus();return;
        }
      }
      if(cover.read(data))return data;
    }
    const box=$('#previewBox'), frame=$('iframe');
    $('#preview').onclick=()=>{
      const data=read();if(!data)return;
      all('video').forEach(v=>v.pause());
      frame.onload=()=>frame.contentWindow.postMessage({type:'divas-preview',data,local:{...local,cover:cover.preview}},location.origin);
      frame.src='./?preview=1';box.showModal();
    };
    $('#endPreview').onclick=()=>box.close();
    box.onclose=()=>{frame.onload=null;frame.removeAttribute('src')};
    form.onsubmit=e=>{
      e.preventDefault();const data=read();
      if(!data||!confirm('¿Publicar esta versión en la página de Divas Agency?'))return;
      void task(async token=>{
        const uploaded=[],old=[];
        let newPhoto;
        form.inert=true;
        try{
          if(cover.blob){
            const file=cover.blob,path='portada/'+crypto.randomUUID()+(file.type==='image/webp'?'.webp':'.jpg');
            message('Subiendo la foto de portada…');
            await request(covers.upload(path,file,{contentType:file.type,upsert:false,cacheControl:'3600'}),token);
            newPhoto=path;data.cover_photo=path;
          }
          for(const k of Object.keys(apps)){
            if(files[k]){
              message('Subiendo '+apps[k]+'…');
              const file=files[k],path=k+'/'+crypto.randomUUID()+(file.type==='video/mp4'?'.mp4':'.webm');
              await request(bucket.upload(path,file,{contentType:file.type,upsert:false,cacheControl:'3600'}),token);
              uploaded.push(path);data[k]=path;
            }
            if(saved[k]&&saved[k]!==data[k])old.push(saved[k]);
          }
          const result=await request(db().from('divas_landing').update(data).eq('revision',saved.revision).select('revision').maybeSingle(),token);
          if(!result)throw warn('La portada cambió en otra sesión. Vuelve a abrirla antes de publicar.');
        }catch(error){
          // La política de borrado protege cualquier archivo que ya esté publicado.
          if(uploaded.length&&usable(token))await bucket.remove(uploaded).catch(()=>{});
          if(newPhoto&&usable(token))await covers.remove([newPhoto]).catch(()=>{});
          throw error;
        }finally{form.inert=false}
        const cleanup=old.length?await bucket.remove(old).catch(()=>({error:true})):null;
        const oldCover=saved.cover_photo&&saved.cover_photo!==data.cover_photo?
          await covers.remove([saved.cover_photo]).catch(()=>({error:true})):null;
        if(!usable(token))return;
        show('landing');
        message((cleanup?.error||oldCover?.error)?'Portada publicada. No se pudo retirar el archivo anterior.':'¡Portada publicada! Ya puedes verla en el sitio.');
      });
    };
  }
  root.addEventListener('input',e=>{if(e.target.closest('form'))dirty=true});
  root.addEventListener('click',e=>{
    if(e.target.id==='shade'){menu(false);$('#mobile').focus();return}
    const b=e.target.closest('button');
    if(!b)return;
    if(b.id==='mobile'){const on=!$('#side').classList.contains('open');menu(on);if(on)$('nav [aria-current=page]')?.focus();return}
    if(b.id==='guideButton'){
      menu(false);
      const topic=current==='home'&&manager?'manager':current==='performance'&&manager?'report':current;
      window.DivasGuide.show(topic,b,{label:p=>names[p],open:p=>{if(p!==current)void open(p).catch(e=>message(fail(e),true))}});
      return;
    }
    if(b.id==='theme')return window.DivasTheme.choose(document.documentElement.dataset.theme==='dark'?'light':'dark');
    if(b.dataset.page)void open(b.dataset.page).catch(e=>message(fail(e),true));
  });
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#side')?.classList.contains('open')){menu(false);$('#mobile').focus()}});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
  return {home,bind,hide, get page(){return current},get loading(){return busy},
    // Sólo navegación de lectura. Un borrador nunca se descarta desde la ayuda.
    async guideTo(page){
      if(!sessionOK()||host.hidden||busy||dirty||!['home','team','profile','support','landing','performance','accounts','resources','gifts','account'].includes(page))return;
      if(page!==current)await open(page);
    }};
};
