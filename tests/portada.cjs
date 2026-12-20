'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const out = path.resolve(__dirname, '../test-output/portada');
const user = {id:'11111111-1111-4111-8111-111111111111',email:'local@example.invalid',role:'authenticated',app_metadata:{},user_metadata:{}};
const session = {user, access_token:'local-test-only', refresh_token:'test', token_type:'bearer', expires_in:3600};

// Exercise the real SDK and editor UI against synthetic Supabase responses.
// No browser request may leave the local test server.
async function connect(page, base, join) {
  const state = {membership:'active', role:'editor', requests:[],errors:[]};
  let emitterIA=false;
  const other='22222222-2222-4222-8222-222222222222';
  const permissions=()=>({enabled:state.role==='admin'||!!state.ai,manage:state.role==='admin',site:state.role==='admin'||state.title==='Dueña'&&!!state.ai,
    ...(state.role==='admin'?{people:[{id:user.id,name:'Andrea',self:true,enabled:true,active:true},{id:other,name:'Luna',enabled:emitterIA,active:true}]}:{})});
  const samplePng=await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=180;c.height=200;
    const ctx=c.getContext('2d');ctx.fillStyle='#1b1b20';ctx.fillRect(0,0,180,200);
    ctx.fillStyle='#ff5092';ctx.beginPath();ctx.arc(90,62,45,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='white';ctx.font='20px Arial';ctx.fillText('Rosa',66,146);ctx.fillText('12',80,184);
    return c.toDataURL('image/png');
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => { state.errors.push(e.message); console.log('JS:', e.stack||e.message); });
  await page.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin === base) return route.continue();
    if(url.origin==='https://www.tiktok.com'&&url.pathname.startsWith('/player/v1/')){
      (state.players??=[]).push(req.url());
      return route.fulfill({contentType:'text/html',body:`<!doctype html><title>Video local</title><p>Inicio</p>
        <script>
          const send=(type,value)=>parent.postMessage({type,value,'x-tiktok-player':true},'${base}');
          const fail=location.pathname.endsWith('7720985989241474325');
          const label=document.querySelector('p');
          let changes=0;
          addEventListener('message',event=>{
            if(event.origin!=='${base}'||event.source!==parent||!event.data['x-tiktok-player'])return;
            if(event.data.type==='unMute'){
              changes++;
              if(fail&&changes===1){send('onPlayerError',{errorCode:3002});return}
              label.textContent=changes===1||fail?'Con audio':'Se forzó el sonido';
              send('onMute',false);
              send('onStateChange',1);
            }
          });
          label.onclick=()=>{label.textContent='Silenciado';send('onMute',true);send('onStateChange',1)};
          send('onMute',true);send('onPlayerReady');
        </script>`});
    }
    if (!url.hostname.endsWith('.supabase.co')) return route.abort();
    const api = url.pathname;
    state.requests.push(api);
    const reply = (json,status=200) => route.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*'}});
    if(join){
      const {record:r,manager}=join;
      if(api.endsWith('/signup')){
        const body=req.postDataJSON();r.attempts++;
        if(r.problem)return reply({error_code:r.problem,msg:'Test delivery error'},r.problem.startsWith('over')?429:422);
        Object.assign(r,{name:body.data.display_name,email:body.email,signup:body.data.divas_request,dest:url.searchParams.get('redirect_to')});
        return reply({...user,id:other,email:r.email,identities:[{provider:'email'}]});
      }
      if(api.endsWith('/resend')){r.resent=(r.resent||0)+1;return reply({})}
      if(!manager){
        const identity={...user,id:other,email:r.email,email_confirmed_at:r.verified?'2026-12-20T00:00:00Z':null};
        if(api.endsWith('/token'))return !r.verified?reply({error_code:'email_not_confirmed',msg:'Email not confirmed'},400):reply({...session,user:identity});
        if(api.endsWith('/user'))return reply(identity);
        if(api.endsWith('/divas_members'))return reply(r.accepted?[{user_id:other,active:true,role:'editor',account_title:'Emisora',display_name:r.name}]:[]);
        if(api.endsWith('/divas_access_requests'))return reply([{user_id:other,status:'pending',display_name:r.name}]);
      }else{
        if(api.endsWith('/divas_panel_requests'))return reply({approved_by_me:Number(r.accepted),requests:r.accepted||!r.email?[]:[{id:r.id||other,name:r.name,email:r.email,created:'2026-12-20',verified:r.verified}]});
        if(api.endsWith('/divas_panel_decide')){
          const body=req.postDataJSON();if(!r.verified||body.target!==(r.id||other)||body.verdict!=='approve')return reply({},403);
          r.accepted=true;return reply(null);
        }
      }
    }
    if(api.endsWith('/divas_ai_state'))return reply(permissions());
    if(api.endsWith('/divas_ai_set')){
      const body=req.postDataJSON();
      if(state.role!=='admin'||body.person!==other)return reply({},403);
      emitterIA=body.allow_ai;state.grant=emitterIA;return reply(permissions());
    }
    if(api.endsWith('/functions/v1/divas-ai')){
      const body=req.postDataJSON();state.asked=body;
      if(!permissions().enabled)return reply({error:'denied'},403);
      if(body.kind==='status')return reply({ready:!!state.connected});
      if(!state.connected)return reply({error:'setup'},503);
      if(body.kind==='site')return reply({answer:'Listo para revisar',value:'Divas en vivo'});
      if(body.kind==='tool')return reply({answer:'Revisa tu filtro',name:'Rosa mate',changes:{fotoGlamour:18,fotoTinte:7}});
      if(body.kind==='create'||body.kind==='edit')return reply({image:samplePng.split(',')[1]});
      return reply({answer:'Aquí está tu propuesta.'});
    }
    if (api.endsWith('/token')) {
      if (req.postDataJSON().password === 'invalid') return reply({error_code:'invalid_credentials',msg:'Invalid login credentials'},400);
      return reply(session);
    }
    if (api.endsWith('/user')) return reply(user);
    if (api.endsWith('/logout')) return reply({});
    if (api.endsWith('/divas_members')) return reply(state.membership==='active' ? [
      {user_id:user.id,active:true,role:state.role,account_title:state.title||'Emisora',display_name:'Andrea'}
    ] : []);
    if (api.endsWith('/divas_access_requests')) return reply(state.membership==='denied' ? [] :
      [{user_id:user.id,status:state.membership,display_name:'Prueba'}]);
    if (api.endsWith('/divas_admin_accounts')) return reply({ok:true, members:[{display_name:'Luna',user_id:other,role:'editor',active:true,account_title:'Emisora',email:user.email}], requests:[],
      settings:{version:1,member_limit:10,app_url:base+'/editor'}});
    if (api.endsWith('/divas_admin_access_summary')) return reply({pending:0,ready:0});
    if (api.endsWith('/divas_panel_roster')) return reply({members:[{id:user.id,name:'Isabel',active:true,created:'2026-12-01',profile:{alias:'Luna'}}],capacity:null,occupied:2});
    if (api.endsWith('/divas_cases')&&req.method()==='HEAD')return route.fulfill({status:200,body:'',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'Content-Range','Content-Range':'0-1/2'}});
    if (api.endsWith('/divas_panel_requests')) return reply({approved_by_me:1,requests:state.decided?[]:[{name:'Ana',id:'fake',email:'test@example.invalid',created:'2026-12-18',verified:true}]});
    if (api.endsWith('/divas_panel_decide')) {state.decided=req.postDataJSON();return reply(null)}
    if (api.startsWith('/storage/v1/object/divas-covers/') && req.method()==='POST'){
      state.photo=api;return reply({Key:api,Id:'photo-test'});
    }
    if (api.startsWith('/storage/v1/object/divas-guides/') && req.method()==='POST'){
      state.upload = api;return reply({Key:api,Id:'file-test'});
    }
    if(api.endsWith('/divas_days')){
      if(req.method()==='POST'){state.day=req.postDataJSON();return reply(state.day)}
      return reply(state.day?[state.day]:[]);
    }
    if(api.endsWith('/divas_gifts')){
      const rows=[{code:'1',name:'Rosa',diamonds:12,has_image:true,png:samplePng}];
      if(url.searchParams.get('select')?.includes('has_image'))rows.push({code:'2',name:'Falta foto',diamonds:25,has_image:false});
      return reply(rows);
    }
    if(api.endsWith('/divas_profiles')){
      if(req.method()==='POST')state.profile=req.postDataJSON();
      return reply(state.profile?[state.profile]:[]);
    }
    if(api.endsWith('/divas_landing')){
      if(req.method()==='PATCH'){state.saved=req.postDataJSON();return reply([{revision:2}])}
      return reply({revision:1,headline:'Brilla en vivo',signature:'con Divas',intro:'Bienvenida',invitation:'Escríbenos',whatsapp:'573143457935',tiktok:'divass_agency',faq1:'Uno',faq2:'Dos',faq3:'Tres',buzzcast:'buzzcast/11111111-1111-4111-8111-111111111111.mp4'});
    }
    if (api.endsWith('/divas_home_stats')) return state.statsError ? reply({message:'offline'},503)
      : reply({today:12,last7:85,total:321});
    return reply([]);
  });
  return state;
}
async function picture(page,name) {
  await fs.mkdir(out,{recursive:true});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.join(out,name+'.jpg'),fullPage:true,type:'jpeg',quality:88,animations:'disabled'});
}
async function signIn(page,pass='only-a-test',email=user.email) {
  await page.locator('#loginEmail').fill(email);
  await page.locator('#loginPassword').fill(pass);
  await page.locator('#loginForm [type=submit]').click();
}
async function guide(page,trigger,title,name){
  await page.locator(trigger).click();
  await page.locator('#divasGuide[open] #dgTitle').filter({hasText:title}).waitFor();
  assert.ok(await page.locator('#dgBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(name)await picture(page,name);
  await page.keyboard.press('Escape');
  await page.locator('#divasGuide').waitFor({state:'hidden'});
}
async function askBot(page,q,selector,photo,opts={}){
  await page.locator('#divasBot #robot').click();
  const field=page.locator('#divasBot #ask');
  if(photo?.includes('bot-jornada'))await picture(page,'pregunta-'+page.viewportSize().width);
  await field.fill(q);
  await field.press('Enter');
  const ring=page.locator('#divasBot #ring');
  await page.locator('#divasBot #learn').waitFor();
  if(selector){
    await ring.waitFor();
    await page.waitForTimeout(730);
    const a=await ring.boundingBox(),b=await page.locator(selector).first().boundingBox();
    assert.ok(b&&Math.abs(a.x-b.x+4)<3&&Math.abs(a.y-b.y+4)<3,JSON.stringify({q,a,b}));
  }
  if(photo)await picture(page,photo);
  if(opts.next){
    await page.locator('#divasBot #next').click();
    await page.waitForTimeout(740);
    const a=await ring.boundingBox(),b=await page.locator(opts.next).boundingBox();
    assert.ok(b&&Math.abs(a.x-b.x+4)<3&&Math.abs(a.y-b.y+4)<3,JSON.stringify({q,a,b}));
  }
  if(opts.tutorial){
    await page.locator('#divasBot #learn').click();
    await page.locator('#dgTitle').filter({hasText:opts.tutorial}).waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#divasGuide').waitFor({state:'hidden'});
  }else await page.locator('#divasBot #exit').click();
}
async function testDrag(browser,base,width){
  const mobile=width===390;
  const page=await browser.newPage({viewport:{width,height:820},hasTouch:mobile,isMobile:mobile});
  try{
    const state=await connect(page,base);
    const cdp=mobile?await page.context().newCDPSession(page):null;
    const touch=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{...point,id:1}]:[]});
    const robot=page.locator('#divasBot #robot'),marker=page.locator('#divasBot #landing');
    await page.goto(base);
    await robot.waitFor();await page.waitForTimeout(480);
    assert.equal(await robot.evaluate(el=>getComputedStyle(el).touchAction),'none');
    await page.evaluate(()=>{
      window.dragLog=[];
      for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture','click'])document.addEventListener(type,e=>window.dragLog.push([e.type,e.composedPath()[0].id,e.clientX,e.clientY]),true);
    });
    async function pull(edge,x,y,grip,rx,ry,cancel=false){
      const b=await robot.boundingBox();
      const start={x:Math.round(b.x+rx*b.width),y:Math.round(b.y+ry*b.height)};
      if(mobile){await touch('touchStart',start);await touch('touchMove',{x,y})}
      else{await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(x,y,{steps:6})}
      try{await marker.waitFor({timeout:2300})}catch(err){
        console.log('Drag missed',JSON.stringify({edge,start,b,actual:await robot.boundingBox(),trace:await page.evaluate(()=>window.dragLog)}));
        await picture(page,'drag-error-'+width);throw err
      }
      assert.equal(await robot.getAttribute('data-pull'),grip);
      if(mobile)await touch(cancel?'touchCancel':'touchEnd');else await page.mouse.up();
      await marker.waitFor({state:'hidden'});await page.waitForTimeout(305);
      assert.equal(await robot.getAttribute('data-edge'),edge);
      assert.equal(await robot.getAttribute('aria-expanded'),'false');
      const r=await robot.boundingBox();
      assert.ok(({left:r.x,right:width-r.x-r.width,top:r.y,bottom:820-r.y-r.height})[edge]<=6,JSON.stringify(r));
    }
    await pull('left',16,355,'feet',.5,.84);
    await pull('top',width/2,27,'fly',.81,.57);
    await pull('right',width-22,410,'float',.49,.47);
    await pull('bottom',width/2,795,'fly',.2,.55);
    if(mobile)await pull('bottom',12,390,'float',.45,.42,true);
    await page.reload();
    await page.locator('#divasBot #robot[data-edge=bottom]').waitFor();
    if(mobile)await robot.tap();else await robot.click();
    await page.locator('#divasBot #card').waitFor();
    await page.locator('#divasBot #exit').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    await pull('left',22,290,'float',.5,.5);
    await robot.press('Enter');
    await page.locator('#divasBot #card').waitFor();
    assert.deepEqual(state.errors,[]);
    console.log('PASS arrastre DivasBot',width,mobile?'dedo':'mouse','cuatro bordes, tres gestos, recuerdo y teclado');
  }finally{await page.close()}
}
async function testMascot(browser,base) {
  const page=await browser.newPage({viewport:{width:390,height:840}});
  try{
    const state=await connect(page,base);
    await page.clock.install();
    await page.goto(base);
    const robot=page.locator('#divasBot #robot');
    await robot.waitFor();
    assert.equal(await robot.getAttribute('data-edge'),'right');
    await page.clock.fastForward(3000);
    await page.clock.fastForward(8000);
    await page.clock.fastForward(12000);
    await page.clock.fastForward(1000);
    await page.locator('#divasBot #robot[data-edge=left]').waitFor();
    await picture(page,'asoma-390');
    await page.reload();
    await page.locator('#divasBot #robot[data-edge=left]').waitFor();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('#divasBot #robot.quiet').waitFor();
    await page.clock.fastForward(26000);
    assert.equal(await robot.getAttribute('data-edge'),'left');
    assert.equal(await robot.evaluate(el=>el.getAnimations({subtree:true}).length),0);
    assert.deepEqual(state.errors,[]);
    console.log('PASS DivasBot asoma por otro lado, conserva posición y respeta movimiento reducido');
  }finally{await page.close()}
}
// Dos sesiones aisladas comparten la misma solicitud sintética. El SDK y el formulario son los entregados.
async function onboarding(browser,base,width){
  const applicant=await browser.newPage({viewport:{width,height:820}});
  const managerContext=await browser.newContext({viewport:{width:1440,height:900}});
  const owner=await managerContext.newPage();
  const record={attempts:0,verified:false,accepted:false};
  const a=await connect(applicant,base,{record});
  const o=await connect(owner,base,{record,manager:true});o.title='Dueña';
  const controls=s=>applicant.locator(s);
  try{
    await applicant.goto(base+'/registro');
    await controls('#registerForm').waitFor();
    await applicant.reload();
    await controls('#registerForm').waitFor();
    await controls('#registerName').fill('  Ana Prueba  ');
    await controls('#registerEmail').fill('Ana@Example.invalid');
    const pass='Solo-Pruebas-12';
    await controls('#registerPassword').fill(pass);
    await controls('#registerRepeat').fill('No-coincide-123');
    const send=async()=>{await controls('#registerSubmit').click()};
    await send();
    await controls('#joinNotice').filter({hasText:'no coinciden'}).waitFor();
    assert.equal(record.attempts,0);
    await controls('#registerRepeat').fill(pass);
    record.problem='email_address_not_authorized';
    await send();
    await controls('#joinNotice a').waitFor();
    assert.equal(record.email,undefined);
    assert.ok((await controls('#joinNotice a').getAttribute('href')).startsWith('https://wa.me/'));
    assert.ok(!(await controls('#joinNotice a').getAttribute('href')).includes(pass));
    await picture(applicant,'ayuda-registro-'+width);
    record.problem='over_email_send_rate_limit';
    await send();
    await controls('#joinNotice').filter({hasText:'límite'}).waitFor();
    record.problem=null;
    await send();
    await controls('#joinMail').waitFor();
    assert.equal(record.attempts,3);
    assert.deepEqual([record.name,record.email,record.signup,record.dest],['Ana Prueba','ana@example.invalid',true,base+'/editor']);
    assert.equal(await controls('#registerPassword').inputValue(),'');
    await picture(applicant,'confirmar-'+width);
    await controls('#resendConfirm').click();
    await controls('#accountStatus').filter({hasText:'otro correo en'}).waitFor();
    assert.equal(record.resent,undefined);
    await controls('#fixJoinEmail').click();await controls('#registerForm').waitFor();
    await controls('#registerPassword').fill(pass);
    await controls('#registerRepeat').fill(pass);
    await send();
    await controls('#joinMail').waitFor();
    assert.equal(record.attempts,3);
    await signIn(applicant,pass,'ana@example.invalid');
    await controls('#accountStatus').filter({hasText:'falta confirmar'}).waitFor();
    assert.equal(await controls('#launchEditor').count(),0);
    await owner.goto(base+'/editor.html');await signIn(owner);
    const invite=owner.locator('#quickInvite');
    await invite.waitFor();
    await owner.context().grantPermissions(['clipboard-read','clipboard-write']);
    await owner.bringToFront();await invite.click();
    assert.equal(await owner.evaluate(()=>navigator.clipboard.readText()),'https://divas-agency.com/registro');
    const isolated=await owner.context().newPage();
    try{
      const temp=await connect(isolated,base,{record,manager:true});temp.title='Dueña';
      await isolated.goto(base+'/registro');
      await isolated.locator('#trialOption summary').click();
      await isolated.locator('#trialJoin').click();
      await isolated.locator('#registerForm').waitFor({timeout:6000});
      await isolated.reload();await isolated.locator('#registerForm').waitFor();
      await owner.reload();await invite.waitFor();
    }finally{await isolated.close()}

    await owner.locator('#pending').filter({hasText:'1 por revisar'}).click();
    const approve=owner.locator('#requests [data-verdict=approve]');
    await approve.waitFor();assert.ok(await approve.isDisabled());
    await applicant.goto(base+'/editor.html#error=access_denied&error_code=otp_expired');
    await controls('#accountStatus').filter({hasText:'venció'}).waitFor();
    await controls('#loginEmail').fill(record.email);await controls('#resendConfirm').click();
    await controls('#accountStatus').filter({hasText:'mensaje más reciente'}).waitFor();
    assert.equal(record.resent,1);
    record.verified=true;
    await applicant.goto(base+'/editor.html#access_token=local-confirmation-only&type=signup');
    await controls('#accountStatus').filter({hasText:'Correo confirmado'}).waitFor();
    assert.equal(await controls('#loginEmail').inputValue(),record.email);
    assert.ok(!applicant.url().includes('#'));
    await signIn(applicant,pass,record.email);
    await controls('#accountPending').waitFor();
    await controls('#checkApprovalButton').click();
    await controls('#accountStatus').filter({hasText:'pendiente'}).waitFor();
    assert.ok(!await controls('#projects').isVisible());
    await owner.locator('#main .back').click();
    await owner.locator('#pending').filter({hasText:'1 por revisar'}).click();
    await approve.waitFor();assert.ok(await approve.isEnabled());
    owner.once('dialog',d=>d.accept());await approve.click();
    await owner.getByText('No hay solicitudes pendientes.').waitFor();
    assert.equal(record.accepted,true);
    await controls('#checkApprovalButton').click();await controls('#quickDay').waitFor();
    assert.equal(await controls('#quickInvite').count(),0);
    await applicant.goto(base+'/registro');
    await controls('#joinSession').waitFor();await controls('#staySigned').click();
    await controls('#launchEditor').waitFor();
    await applicant.goto(base+'/registro');
    applicant.once('dialog',d=>d.accept());
    await controls('#joinNew').click();
    await controls('#registerForm').waitFor();
    await controls('#accountTabs [data-value=login]').click();
    await signIn(applicant,pass,record.email);await controls('#quickDay').waitFor();
    assert.deepEqual([...a.errors,...o.errors],[]);
    console.log('PASS alta de inicio a fin, correo, reenvío, aprobación de dueña y segundo inicio',width);
  }catch(e){
    await picture(applicant,'error-alta-'+width);await picture(owner,'error-duena-'+width);throw e;
  }finally{await applicant.close();await managerContext.close()}
}
// Ensayo único, autorizado por el responsable de Divas. Solo en la rama de QA.
// El navegador de gestión usa la sesión de prueba. La solicitante usa el sitio real.
// La revisión se procesa por separado en Supabase. Nunca se entrega a CI una clave de administración.
// Buzón desechable de https://mail.tm/ para esta única solicitud.
async function pruebaAltaReal(browser,base){
  const {randomUUID,randomBytes}=require('node:crypto');
  const password=()=>randomBytes(25).toString('base64url')+'A!9r';
  const pw=password(),mailPassword=password(),prefix='divasqa'+randomUUID().replaceAll('-','');
  const name='Prueba Divas '+process.env.GITHUB_RUN_ID,site='https://divas-agency.com';
  const issuer='https://nmwdjakqzssccceedfif.supabase.co';
  const first=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const manager=await browser.newPage({viewport:{width:1440,height:900}});
  const r={attempts:0,verified:false,accepted:false,name},ownerState=await connect(manager,base,{record:r,manager:true});
  ownerState.title='Dueña';
  let stage='inicio',mailToken,mailID,done=false;
  const log=s=>console.log('E2E',stage=s);
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  async function box(endpoint,body,method=body?'POST':'GET'){
    const res=await fetch('https://api.mail.tm/'+endpoint,{method,redirect:'error',
      headers:{'Content-Type':'application/json',...(mailToken?{Authorization:'Bearer '+mailToken}:{})},
      body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(18000)});
    if(!res.ok){console.log('E2E mail status',res.status);throw Error('mail')}
    return res.status===204?null:res.json();
  }
  try{
    log('panel de gestión');
    await manager.context().grantPermissions(['clipboard-write','clipboard-read']);
    await manager.goto(base+'/editor.html');await signIn(manager);
    await manager.bringToFront();await manager.locator('#quickInvite').click();
    const link=await manager.evaluate(()=>navigator.clipboard.readText());
    assert.equal(link,site+'/registro');log('enlace copiado');
    first.setDefaultTimeout(15000);
    await first.bringToFront();const response=await first.goto(link);
    console.log('E2E sitio',response.status());await first.locator('#registerForm').waitFor();
    for(let i=0;i<6&&await first.locator('#joinMail').count()===0;i++){
      await wait(10000);await first.goto(link);await first.locator('#registerForm').waitFor();
    }
    assert.equal(new URL(first.url()).origin,site);
    assert.equal(await first.locator('#joinMail').count(),1);
    log('formulario real en teléfono');
    log('buzón de prueba https://mail.tm/');
    const domain=(await box('domains'))['hydra:member'].find(x=>x.isActive&&!x.isPrivate).domain;
    const email=prefix+'@'+domain;
    const cred={address:email,password:mailPassword};
    mailID=(await box('accounts',cred)).id;
    mailToken=(await box('token',cred)).token;
    log('registro');
    await first.locator('#registerName').fill(name);
    await first.locator('#registerEmail').fill(email);
    await first.locator('#registerPassword').fill(pw);
    await first.locator('#registerRepeat').fill(pw);
    const req=first.waitForResponse(res=>res.url().startsWith(issuer+'/auth/v1/signup')&&res.request().method()==='POST');
    await first.locator('#registerSubmit').click();
    const sent=await req;console.log('E2E registro estado',sent.status());assert(sent.ok());
    r.id=(await sent.json()).id;assert.match(r.id,/^[a-f0-9-]{36}$/);
    await first.locator('#joinMail').waitFor();
    r.email=email;
    await manager.reload();await manager.locator('#pending').filter({hasText:'1 por revisar'}).click();
    const approve=manager.locator('#requests [data-verdict=approve]');
    await approve.waitFor();assert.ok(await approve.isDisabled());
    log('pendiente sin confirmar, botón de aprobación bloqueado');
    let message;
    for(let i=0;i<30;i++){
      const inbox=await box('messages');
      const m=inbox['hydra:member'].find(x=>x.from.address.toLowerCase()==='acceso@correo.divas-agency.com');
      if(m){message=await box('messages/'+m.id);break}
      await wait(3000);
    }
    assert(message);
    log('correo recibido de Divas Agency');
    console.log('E2E asunto en español',/confirma tu correo/i.test(message.subject));
    const html=[message.html,message.text].flat().join(' ').replaceAll('&amp;','&');
    const confirm=Array.from(html.matchAll(/https:\/\/nmwdjakqzssccceedfif\.supabase\.co\/auth\/v1\/verify\?[^"'<> \r\n]+/g),m=>new URL(m[0])).find(u=>u.origin===issuer&&u.searchParams.get('type')==='signup'&&u.searchParams.get('redirect_to')===site+'/editor');
    assert(confirm);
    await first.goto(confirm.href);
    await first.locator('#accountStatus').filter({hasText:'Correo confirmado'}).waitFor();
    assert.equal(await first.locator('#loginEmail').inputValue(),email);
    assert(!first.url().includes('#'));
    log('confirmación leída, entrar antes de la aprobación');
    await signIn(first,pw,email);
    await first.locator('#accountPending').waitFor();
    assert(!await first.locator('#projects').isVisible());
    log('pendiente sin acceso a la agencia');
    r.verified=true;
    await manager.locator('#main .back').click();
    await manager.locator('#pending').filter({hasText:'1 por revisar'}).click();
    await approve.waitFor();assert(await approve.isEnabled());
    manager.once('dialog',d=>d.message().includes(name)?d.accept():d.dismiss());
    await approve.click();
    await manager.getByText('No hay solicitudes pendientes.').waitFor();
    assert.equal(r.accepted,true);
    log('botón Aprobar verificado en la sesión de gestión de prueba, esperando revisión en Supabase');
    await first.bringToFront();
    // Esta segunda sesión real de la misma solicitante marca que la prueba llegó a la revisión.
    await wait(9000);
    const otherTab=await browser.newPage({viewport:{width:390,height:844}});
    try{
      await otherTab.goto(site+'/editor');
      await signIn(otherTab,pw,email);await otherTab.locator('#accountPending').waitFor();
      await otherTab.locator('#accountPending [data-action=logout]').click();
      await otherTab.waitForURL(site+'/');
    }finally{await otherTab.close()}
    await first.bringToFront();
    await first.locator('#quickDay').waitFor({timeout:220000});
    assert.equal(await first.locator('#quickInvite').count(),0);
    assert.equal(await first.locator('#pending').count(),0);
    log('la cuenta entra al panel de emisora tras la aprobación');
    async function salir(){
      log('panel recibido, comprobando acceso al editor y rol');
      await first.locator('#launchEditor').click();await first.locator('#projects').waitFor();
      await first.locator('#accountButton').click();await first.locator('#accountRole').filter({hasText:'Emisora'}).waitFor();
      log('salir de la cuenta');await first.locator('#accountSession [data-action=logout]').click();await first.waitForURL(site+'/');
    }
    await salir();
    log('cerrar sesión y volver a entrar desde la portada');
    await first.locator('.login').click();await first.locator('#loginForm').waitFor();await signIn(first,pw,email);
    await first.locator('#quickDay').waitFor();
    assert.equal(await first.locator('#quickInvite').count(),0);
    await salir();
    log('segundo ingreso, rol Emisora y cierre verificados');done=true;
  }catch(e){console.log('E2E revisión necesaria',stage,e.name)}
  finally{
    if(mailToken&&mailID)try{await box('accounts/'+mailID,null,'DELETE');console.log('E2E buzón temporal retirado')}catch{console.log('E2E revisar buzón temporal')}
    await first.close();await manager.close();
  }
  if(!done)throw Error('Revisar fase del ensayo de alta');
}

async function visit(page,base,width) {
  if(width===1440 && process.env.GITHUB_RUN_NUMBER==='43' && process.env.GITHUB_RUN_ATTEMPT==='1' && process.env.GITHUB_REF==='refs/heads/codex/qa-portada-divas-v49'){
    await pruebaAltaReal(page.context().browser(),base);
  }
  await onboarding(page.context().browser(),base,width);
  await testDrag(page.context().browser(),base,width);
  if(width===390)await testMascot(page.context().browser(),base);
  const state = await connect(page,base);
  await page.goto(base);
  await page.locator('#divasBot #tip').waitFor();
  assert.match(await page.locator('#divasBot #tip').textContent(),/púlsame y pregúntame/);
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>['400 36px Bodoni','400 62px Firma','400 16px Poppins','700 16px Poppins'].every(font=>document.fonts.check(font))));
  await picture(page,'inicio-'+width);
  const greeting=await page.locator('#divasBot #tip').boundingBox();
  const logos=await page.locator('#plataformas .apps').boundingBox();
  const title=await page.locator('#platform-title').boundingBox();
  if(greeting)assert.ok(greeting.x+greeting.width<=logos.x || greeting.x>=logos.x+logos.width ||
    greeting.y+greeting.height<=title.y || greeting.y>=logos.y+logos.height,'DivasBot tapa las guías');
  assert.equal(await page.locator('.app-guide').count(),3);
  assert.equal(state.players,undefined);
  await page.getByRole('button',{name:'Ver video de BuzzCast'}).click();
  await page.locator('#soundRetry').click();
  await page.frameLocator('#tikPlayer iframe').getByText('Con audio').waitFor();
  await page.getByRole('button',{name:'Cerrar video'}).click();
  await page.locator('#tikPlayer iframe').waitFor({state:'detached'});
  console.log('PASS Divas, tipografías y recuperación de reproducción con audio',width);
  await page.locator('#divasBot #robot').click();
  const botName=page.locator('#divasBot #botLabel');
  assert.equal(await botName.textContent(),'🤖DivasBot💋');
  assert.equal(await botName.evaluate(el=>getComputedStyle(el).textTransform),'none');
  await picture(page,'nombre-bot-'+width);
  await page.locator('#divasBot #pause').click();
  await page.locator('#divasBot #side').click();
  await page.reload();
  await page.locator('#divasBot #robot[data-edge=left]').waitFor();
  await page.locator('#divasBot #robot').click();
  assert.equal(await page.locator('#divasBot #pause').textContent(),'Activar consejos');
  await page.locator('#divasBot #pause').click();
  await page.locator('#divasBot #exit').click();
  assert.equal(await page.locator('#projects').count(),0);
  assert.equal(state.requests.length,0);
  assert.ok(await page.evaluate(async()=>{const img=new Image();img.src=document.querySelector('link[rel=icon][type="image/svg+xml"]').href;await img.decode();return img.src.includes('beso.svg')}));
  await askBot(page,'¿Cómo me registro?','.join-register','bot-registro-'+width,{tutorial:'Entrar o registrarme'});
  await guide(page,'.platforms [data-guide]','Cómo me uno','comenzar-'+width);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth > innerWidth),false);
  assert.equal(await page.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>0)),true);
  const links = await page.locator('main a[target]').evaluateAll(links=>links.map(a=>a.href.split('?')[0]));
  assert.deepEqual([...new Set(links)].sort(),['https://wa.me/573143457935','https://www.tiktok.com/@divass_agency']);
  if (width <= 760) {
    await page.getByRole('button',{name:'Abrir menú'}).click();
    await page.locator('nav [href="#contacto"]').click();
    assert.equal(await page.locator('nav').isVisible(),false);
    await page.goto(base);
  }
  await page.locator('.questions summary').first().click();
  assert.ok(await page.locator('details[open] p').first().isVisible());
  await page.locator('.login').click();
  await page.locator('#loginForm').waitFor();
  await picture(page,'acceso-'+width);
  await askBot(page,'Olvidé mi contraseña','#loginForm summary','bot-acceso-'+width);
  assert.ok(!await page.locator('#projects').isVisible());
  assert.ok(!await page.locator('#guestNotice').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForURL(base+'/');
  await page.goto(base+'/registro');
  await page.locator('#registerForm').waitFor();
  await picture(page,'registro-'+width);
  await guide(page,'#accountDialog .dgTrigger','Entrar o registrarme');
  assert.ok(await page.locator('#registerForm').isVisible());
  await page.locator('#manualHelp').waitFor();
  assert.equal(new URL(await page.locator('#manualHelp').getAttribute('href')).hostname,'wa.me');
  await page.goto(base+'/#solicitar');
  await page.locator('#registerForm').waitFor();
  await page.goto(base+'/#divas-recovery=example-link-not-for-real-use');
  await page.locator('#recoveryDialog').waitFor();
  assert.ok(!page.url().includes('divas-recovery'));
  await page.goto(base+'/#video');
  await page.locator('#loginForm').waitFor();
  assert.equal(await page.locator('#divasVideoDialog').isVisible(),false);
  await page.goto(base+'/editor.html');
  await page.locator('#loginForm').waitFor();
  await signIn(page,'invalid');
  // Wait for the rejection, not the transient "Entrando…" message.
  await page.locator('body:not(.is-processing) #accountStatus')
    .filter({hasText:'El correo o la contraseña no coinciden'}).waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  state.membership='denied';
  await signIn(page);
  await page.locator('#accountStatus').filter({hasText:'todavía no tiene acceso'}).waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  state.membership='pending';
  await signIn(page);
  await page.locator('#accountPending').waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  state.membership='active';
  await page.locator('#checkApprovalButton').click();
  await page.locator('#launchEditor').waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  await page.reload();
  await page.locator('#launchEditor').waitFor();
  assert.equal(await page.locator('#divasPanel [data-page=landing]').count(),0);
  assert.equal(await page.locator('#divasPanel [data-page=team]').count(),0);
  assert.equal(await page.locator('#quickInvite').count(),0);
  await page.locator('#quickDay').waitFor();
  await picture(page,'emisora-'+width);
  await page.locator('#quickDay').click();
  await page.locator('#dayForm').waitFor();
  await page.locator('#cancelDay').click();
  await page.locator('#main .back').click();
  await page.locator('#divasBot #robot').click();
  assert.ok(!await page.locator('#divasBot #iaOpen').isVisible());assert.equal(state.asked,undefined);
  await page.locator('#divasBot #exit').click();
  await askBot(page,'Cambiar rango','.tile[data-page=support]');
  assert.equal(await page.locator('#resourceManager').isVisible(),false);
  await askBot(page,'¿Cómo registro mis horas?','#addDay','bot-jornada-'+width,{next:'#platform'});
  await page.locator('#main .back').click();
  await page.locator('#guideButton').click();
  await page.locator('#dgIndex').click();
  assert.equal(await page.locator('[data-topic=accounts]').count(),0);
  await page.locator('#dgSearch').fill('jornada');
  await page.locator('[data-topic=performance]').click();
  await page.locator('#dgHours').press('End');
  assert.equal(await page.locator('#dgValid').textContent(),'3 h válidas');
  await picture(page,'guia-'+width);
  await page.locator('#dgDone').click();
  await page.locator('#addDay').click();
  await picture(page,'jornada-'+width);
  await page.locator('#dayForm [name=h]').fill('5');
  await page.locator('#dayForm [name=coins]').fill('800');
  await page.locator('#dayForm [name=pv]').fill('50');
  await page.locator('#dayForm [type=submit]').click();
  await page.getByText('Jornada guardada.').waitFor();
  await page.locator('[data-editday]').waitFor();
  assert.deepEqual(await page.locator('.performance .metric b').allTextContents(),['850','3 h','5 h','1']);
  assert.ok(await page.locator('#divasPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await picture(page,'rendimiento-'+width);
  await page.locator('#main .back').click();
  await page.locator('.tile[data-page=gifts]').click();
  await page.locator('#giftGrid a').waitFor();
  assert.equal(await page.locator('#giftAdmin').count(),0);
  await page.locator('#giftGrid img').evaluate(i=>i.decode());
  await picture(page,'regalos-'+width);
  await askBot(page,'Buscar regalo','#giftSearch','bot-regalo-'+width,{next:'#giftSort'});
  await guide(page,'#giftGallery .dgTrigger','Usar regalos');
  const crop=await page.locator('#giftGrid img').evaluate(i=>[i.naturalWidth,i.naturalHeight]);
  console.log('Icono PNG',crop);
  assert.ok(crop.every(n=>n>85&&n<110),crop.join('x'));
  // Ficha promocional con esquinas redondeadas y contador superpuesto.
  const promo=await page.evaluate(async()=>{
    const c=document.createElement('canvas');c.width=233;c.height=276;
    const x=c.getContext('2d');x.fillStyle='#54acff';x.fillRect(0,0,233,276);
    x.fillStyle='#fff';x.beginPath();x.roundRect(26,22,179,179,14);x.fill();
    x.fillStyle='#af2244';x.fillRect(32,98,169,44);x.fillRect(94,52,36,120);
    x.fillStyle='#fae49a';x.fillRect(134,164,70,28);x.fillStyle='#251901';x.fillText('x 10',148,179);
    const im=new Image();im.src=await window.DivasGiftReader.icon(c.toDataURL());await im.decode();
    c.width=im.width;c.height=im.height;x.drawImage(im,0,0);
    const d=x.getImageData(0,0,c.width,c.height).data;
    return [im.width,im.height,d.filter((v,i)=>i%4===3&&v>0).length];
  });
  assert.deepEqual(promo,[173,124,169*44+36*(120-44)]);
  const giftFormat=mode=>page.locator('#giftMode [data-value="'+mode+'"]').click();
  await page.locator('#giftOther').click();
  await page.getByText('Falta foto',{exact:true}).waitFor();
  assert.equal(await page.locator('#giftGrid a').count(),0);
  await page.locator('#giftOther').click();
  await giftFormat('price');
  await page.waitForFunction(()=>document.querySelector('#giftGrid img')?.naturalWidth===300);
  assert.ok(await page.locator('#giftGrid img').evaluate(img=>{
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
    return ctx.getImageData(0,0,1,1).data[3]===0&&ctx.getImageData(0,260,300,85).data.some((v,i)=>i%4===3&&v===255);
  }));
  await picture(page,'regalo-precio-'+width);
  const giftDownload=page.waitForEvent('download',{timeout:8000});
  await page.locator('#giftGrid a').click();
  const giftBytes=await fs.readFile(await (await giftDownload).path());
  assert.equal(giftBytes.readUInt32BE(16),1200);assert.equal(giftBytes.readUInt32BE(20),1380);
  await giftFormat('original');
  await page.waitForFunction(()=>document.querySelector('#giftGrid img')?.naturalHeight===200);
  await page.locator('#giftClose').click();
  await page.locator('.tile[data-page=profile]').click();
  await page.locator('#divasPanel [name=alias]').fill('Estrella');
  await picture(page,'perfil-'+width);
  await askBot(page,'Registrar jornada',null);
  assert.equal(await page.locator('#divasPanel [name=alias]').inputValue(),'Estrella');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.getByText('Tu perfil se guardó.').waitFor();
  assert.equal(state.profile.alias,'Estrella');
  await page.locator('#main .back').click();
  await page.locator('.tile[data-page=support]').click();
  await page.getByText('Escribir a la dueña').waitFor();
  await picture(page,'soporte-'+width);
  await page.locator('#main .back').click();
  await page.locator('#launchEditor').click();
  await page.locator('#projects').waitFor();
  await picture(page,'estudio-'+width);
  await guide(page,'#projects [data-guide=studio]','Empezar un proyecto');
  await page.locator('#projects .panel-return').click();
  await page.locator('#launchEditor').click();
  assert.ok(!state.requests.some(api=>api.endsWith('/divas_home_stats')));
  assert.ok(!await page.locator('#homeVisits').isVisible());
  await page.locator('#accountButton').click();
  await page.locator('#accountSession [data-action=logout]').click();
  await page.waitForURL(base+'/');
  await page.locator('.login').click();
  await page.locator('#loginForm').waitFor();
  await signIn(page);
  await page.locator('#launchEditor').click();
  await page.locator('#projects').waitFor();
  await page.locator('#projects [data-action=newDesign]').first().click();
  await page.locator('[data-action=blankStart]').click();
  await page.locator('#createFormatButton').click();
  await picture(page,'lienzo-'+width);
  await askBot(page,'Añadir texto','#panelBody [data-action=addText]','bot-texto-'+width);
  await page.locator('#mainMenu summary').first().click();
  await guide(page,'#mainMenu [data-guide=flyer]','Crear mi primer flyer');
  if(!await page.locator('#mainMenu [data-action=gifts]').isVisible())await page.locator('#mainMenu summary').first().click();
  await page.locator('#mainMenu [data-action=gifts]').click();
  await page.getByRole('button',{name:'Añadir al flyer'}).click();
  await page.locator('#giftGallery').waitFor({state:'hidden'});
  const selectedGift=key=>page.locator('.buzzLayer [data-value="'+key+'"][aria-pressed=true]').waitFor();
  const chooseFormat=async key=>{await page.locator('.buzzLayer [data-value="'+key+'"]').click();await selectedGift(key)};
  await selectedGift('icon');
  const sameLayer=await page.locator('#panelBody [data-action=chooseAsset]').first().getAttribute('data-id');
  await chooseFormat('price');
  await picture(page,'regalo-capa-'+width);
  await page.locator('.buzzName summary').click();
  await page.locator('#buzzCaption').fill('Rosa de verano');
  await page.locator('[data-action=buzzCaption]').click();
  const renamed=page.locator('.buzzLayer strong').filter({hasText:'Rosa de verano'});
  await renamed.waitFor();
  await chooseFormat('original');
  await page.locator('#undoBtn').click();await selectedGift('price');await renamed.waitFor();
  await page.locator('#redoBtn').click();await selectedGift('original');
  await chooseFormat('icon');
  const replace=page.locator('#panelBody [data-action=chooseAsset]').first();
  assert.equal(await replace.getAttribute('data-id'),sameLayer);
  await replace.click();
  await page.locator('#assetPickerCategory').selectOption('regalos');
  await page.locator('#assetGiftPane #giftGrid img').first().waitFor();
  await giftFormat('price');
  await page.locator('#assetPickerSearch').fill('12');
  await page.waitForFunction(()=>document.querySelector('#assetGiftPane #giftGrid img')?.naturalWidth===300);
  await picture(page,'regalo-categoria-'+width);
  assert.ok(await page.locator('#assetPickerSeason').isHidden());
  await page.locator('#assetPickerCategory').selectOption('logos');
  assert.ok(await page.locator('#assetPickerSeason').isVisible());
  await page.locator('#assetPickerCategory').selectOption('regalos');
  await giftFormat('price');
  await page.locator('#assetGiftPane #giftGrid .primary').click();
  await selectedGift('price');assert.equal(await replace.getAttribute('data-id'),sameLayer);
  await page.locator('#assetGiftPane #giftGrid').waitFor({state:'detached'});
  if(width<=760)await page.locator('[data-ux-tab=capas]').click();
  await page.locator(width<=760?'body':'#layerDock').filter({hasText:'Rosa - 12'}).waitFor({state:'attached'});
  console.log('PASS regalos: tres versiones, PNG en alta resolución, categoría, deshacer y reemplazo en la misma capa',width);
  await picture(page,'capas-'+width);
  console.log('PASS flyer gift layer '+width);
  if(width===1440){
    const backup=async()=>{
      const file=page.waitForEvent('download',{timeout:8000});
      if(!await page.locator('#mainMenu [data-action=save]').isVisible())await page.locator('#mainMenu summary').first().click();
      await page.locator('#mainMenu [data-action=save]').click();
      return fs.readFile(await (await file).path());
    };
    const doc=await backup(),savedGift=data=>JSON.parse(data.toString()).capas.find(p=>p.id===sameLayer)?.buzzGift;
    assert.equal(savedGift(doc).mode,'price');
    await page.locator('#projectInput').setInputFiles({name:'Regalo.json',mimeType:'application/json',buffer:doc});
    await page.locator('#importOpen').click();
    await page.locator('#importDialog').waitFor({state:'hidden'});
    const reopened=await backup();
    assert.deepEqual(savedGift(reopened),savedGift(doc));
    console.log('PASS respaldo de regalo, precio y tarjeta original al reabrir');
  }
  await page.locator('#mainMenu summary').first().click();
  await page.locator('#mainMenu [data-action=home]').click();
  await page.locator('#projects').waitFor();
  assert.deepEqual(state.errors,[]);
  console.log('PASS '+width+'px: home, navigation, contact, recovery, approval, denial, logout, sign-in and session');
}
async function adminStats(page,base,width) {
  const state = await connect(page,base);
  state.role = 'admin';
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto(base+'/editor.html');
  await signIn(page);
  await page.locator('#launchEditor').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await picture(page,'panel-'+width);
  page.on('dialog',d=>d.accept());
  const openAI=async()=>{await page.locator('#divasBot #robot').click();await page.locator('#divasBot #iaOpen').click();await page.locator('#divasAI[open]').waitFor()};
  await openAI();
  await page.locator('#iaSetup').waitFor();await page.locator('#iaStatus').filter({hasText:'Falta conectar'}).waitFor();
  assert.equal(await page.locator('#divasAI header small').textContent(),'🤖DivasBot💋');
  assert.equal(await page.locator('#mobileBar [data-ux-tab=bot]').textContent(),'🤖DivasBot💋');
  assert.equal(await page.locator('.ux-bot-shortcut').textContent(),'🤖DivasBot💋');
  await picture(page,'ia-inicio-'+width);await page.locator('#iaClose').click();
  await page.locator('.tile[data-page=support]').click();
  await page.locator('divas-permission select').selectOption({label:'Luna'});
  await page.getByRole('button',{name:'Otorgar IA · Luna'}).click();
  await page.getByRole('button',{name:'Retirar IA · Luna'}).waitFor();
  assert.equal(state.grant,true);await picture(page,'ia-soporte-'+width);
  await page.locator('#main .back').click();
  state.connected=true;
  await openAI();
  await page.locator('#iaModes [data-mode=site]').click();
  await page.locator('#iaPoint').click();
  await page.frameLocator('#iaPick iframe').locator('#headline[role=button]').click();
  await page.locator('#iaText').fill('Cambia el título');
  await page.locator('#iaSend').click();
  await page.locator('#iaResult button').waitFor();
  assert.equal(state.asked.field,'headline');assert.equal(state.saved,undefined);
  assert.equal(await page.locator('#iaThread strong').last().textContent(),'🤖DivasBot💋');
  await picture(page,'ia-portada-'+width);
  await page.locator('#iaResult button').click();
  assert.equal(await page.locator('#publishForm [name=headline]').inputValue(),'Divas en vivo');
  assert.equal(state.saved,undefined);
  await page.locator('#main .back').click();
  await page.locator('#launchEditor').click();
  await page.locator('#projects [data-action=newDesign]').first().click();
  await page.locator('[data-action=blankStart]').click();await page.locator('#createFormatButton').click();
  await openAI();await page.locator('#iaModes [data-mode=edit]').click();
  await page.locator('#iaText').fill('Hazlo rosado');await page.locator('#iaSend').click();
  await page.locator('#iaResult img').waitFor();
  assert.ok(state.asked.image.startsWith('data:image/jpeg;base64,'));
  await page.locator('#iaResult button').click();await page.locator('#divasAI').waitFor({state:'hidden'});
  await openAI();await page.locator('#iaModes [data-mode=tool]').click();
  await page.locator('#iaText').fill('Un filtro rosa');await page.locator('#iaSend').click();
  await page.getByRole('button',{name:'Guardar ajuste'}).click();
  await page.locator('#iaTools').getByRole('button',{name:'Rosa mate'}).waitFor();
  await picture(page,'ia-filtro-'+width);
  await page.getByRole('button',{name:'Aplicar a mi foto'}).click();
  await page.locator('#divasAI').waitFor({state:'hidden'});
  await page.reload();await page.locator('#launchEditor').waitFor();
  console.log('PASS permiso IA, soporte, portada por clic, edición y ajuste reutilizable',width);
  await page.locator('#theme').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.reload();
  await page.locator('#launchEditor').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await picture(page,'oscuro-'+width);
  await askBot(page,'modo claro','#theme','bot-oscuro-'+width);
  await page.locator('#theme').click();
  await askBot(page,'¿Dónde puedo cambiar el rango?','#memberSearch','bot-rangos-'+width);
  await page.locator('#visitsTotal').filter({hasText:'321'}).waitFor();
  assert.deepEqual(await page.locator('#homeVisits dd').allTextContents(), ['12','85','321']);
  assert.ok(await page.locator('#homeVisits').evaluate(el=>el.scrollWidth<=el.clientWidth));
  assert.equal(await page.locator('.roleSwitch [aria-current]').textContent(),'✓ Emisora');
  assert.equal(await page.locator('#resourceManager .admin-tabs').isVisible(),false);
  await page.getByRole('button',{name:'Retirar IA · Luna'}).click();
  await page.getByRole('button',{name:'Otorgar IA · Luna'}).waitFor();assert.equal(state.grant,false);
  await picture(page,'visitas-'+width);
  await guide(page,'#resourceManager [data-guide=agency]','Cuentas, rangos y accesos');
  state.statsError = true;
  await page.getByRole('button',{name:'Actualizar cuentas'}).click();
  await page.locator('#homeVisitsNote').filter({hasText:'no disponibles'}).waitFor();
  assert.ok(await page.locator('#memberSearch').isVisible());
  assert.equal(await page.locator('#visitsToday').textContent(), '—');
  assert.deepEqual(state.errors,[]);
  console.log('PASS '+width+'px: admin totals and independent error handling');
}
async function owner(page,base,width){
  const state=await connect(page,base);
  state.title='Dueña';
  await page.goto(base+'/editor.html');
  await signIn(page);
  await page.locator('#launchEditor').waitFor();
  assert.equal(await page.locator('#divasPanel [data-page=accounts]').count(),0);
  await page.locator('#pending').filter({hasText:'1 por revisar'}).waitFor();
  await page.locator('.inbox .tile').filter({hasText:'2 consultas abiertas'}).waitFor();
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>['400 36px DivasDisplay','400 45px DivasScript','400 15px DivasUI','700 15px DivasUI'].every(font=>document.fonts.check(font))));
  assert.ok(await page.locator('#divasPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await picture(page,'duena-'+width);
  if(width===390){
    await page.setViewportSize({width:320,height:740});
    await picture(page,'mini-'+width);
    assert.ok(await page.locator('#divasPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.setViewportSize({width,height:900});
  }
  await page.locator('#quickInvite').click();
  await page.locator('#message:not(:empty)').waitFor();
  if(await page.locator('#inviteAddress').isVisible())assert.equal(await page.locator('#inviteAddress').inputValue(),'https://divas-agency.com/registro');
  await page.locator('#pending').click();
  await page.locator('#requests [data-verdict=approve]').waitFor();
  assert.equal(state.decided,undefined);
  await page.locator('#main .back').click();
  await askBot(page,'Invitar a una emisora','#invite','bot-equipo-'+width);
  const goal=await page.locator('#invite').boundingBox();
  const dock=page.locator('#divasBot #robot');
  await page.locator('#divasBot #robot:not([data-edge=guide])').waitFor();
  const edge=await dock.getAttribute('data-edge');
  if(Math.abs(goal.x+goal.width/2-width/2)>8)assert.equal(edge,goal.x+goal.width/2<width/2?'left':'right');
  await picture(page,'acompanar-'+width);
  await page.locator('#main .back').click();
  await page.locator('#launchEditor').waitFor();
  assert.equal(await dock.getAttribute('data-edge'),edge);
  assert.equal(await dock.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await askBot(page,'¿Cómo veo el rendimiento de una chica?','#searchStats','bot-report-'+width);
  await page.locator('[data-report]').click();
  await page.locator('#allStats').waitFor();
  assert.equal(await page.locator('#addDay').count(),0);
  await page.locator('#main .back').click();
  await page.locator('.tile[data-page=team]').click();
  await page.getByText('Sin límite de accesos aprobados').waitFor();
  await picture(page,'equipo-'+width);
  await guide(page,'#guideButton','Invitar y aprobar emisoras');
  page.on('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Aprobar',exact:true}).click();
  await page.getByText('No hay solicitudes pendientes.').waitFor();
  assert.equal(state.decided.verdict,'approve');
  await page.locator('#main .back').click();
  await page.locator('#pending').filter({hasText:'Sin pendientes'}).waitFor();
  await page.locator('.tile[data-page=landing]').click();
  await page.locator('[data-jump=videosTitle]').click();
  assert.ok(await page.locator('#videosTitle').evaluate(el=>el.getRootNode().activeElement===el));
  await page.locator('[data-jump=coverTools]').click();
  await page.locator('#publishForm [name=headline]').fill('En vivo');
  await page.locator('#coverImage').evaluate(img=>img.decode());
  await picture(page,'personalizar-'+width);
  assert.equal(state.photo,undefined);
  const sample=path.join(__dirname,'../assets/portada/en-vivo.webp');
  const loadCover=async()=>{
    await page.locator('#coverUpload').setInputFiles(sample);
    await page.locator('#coverAdjust').waitFor();
    await page.locator('#coverImage').evaluate(img=>img.decode());
  };
  await loadCover();
  await page.locator('#restoreCover').click();
  assert.ok(await page.locator('#coverAdjust').isHidden());
  await loadCover();
  await page.locator('#coverZoom').press('ArrowRight');
  await page.locator('#size-mobile').click();
  await page.locator('#coverZoom').press('PageUp');
  assert.equal(await page.locator('#coverZoom').inputValue(),'115');
  await page.locator('#coverStage').press('ArrowUp');
  await picture(page,'foto-'+width);
  await page.locator('#size-cover').click();
  assert.equal(await page.locator('#coverZoom').inputValue(),'101');
  await page.locator('#edit-salsa').click();
  await page.locator('#url-salsa').fill('https://example.com/video/123');
  await page.locator('#preview').click();
  await page.locator('#message').filter({hasText:'Revisa el enlace'}).waitFor();
  assert.ok(!await page.locator('#previewBox').isVisible());
  await page.locator('#suggest-salsa').click();
  await page.locator('#edit-salsa').click();
  assert.equal(state.photo,undefined);
  assert.equal(state.players,undefined);
  const bytes = await page.evaluate(async()=>{
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    const rec=new MediaRecorder(canvas.captureStream(10),{mimeType:'video/webm'});
    const clip=new Promise(resolve=>{rec.ondataavailable=async e=>resolve(Array.from(new Uint8Array(await e.data.arrayBuffer())))});
    rec.start();ctx.fillStyle='#f33';ctx.fillRect(0,0,40,40);
    await new Promise(resolve=>setTimeout(resolve,350));rec.stop();return clip;
  });
  await page.locator('[data-video=cafe]').setInputFiles({name:'demo.webm',mimeType:'video/webm',buffer:Buffer.from(bytes)});
  await page.locator('#local-cafe').evaluate(v=>v.readyState>=1?true:new Promise(r=>v.onloadedmetadata=r));
  await page.locator('#preview').click();
  const preview=page.frameLocator('#previewBox iframe');
  await preview.locator('#headline').filter({hasText:/^En vivo$/}).waitFor();
  assert.equal(await preview.locator('.app-guide').count(),3);
  const coverImg=preview.locator('.custom-cover img');
  await coverImg.waitFor();
  assert.equal(await coverImg.evaluate(img=>img.style.transform),width===390?'scale(1.15)':'scale(1.01)');
  assert.equal(state.players,undefined);
  await picture(page,'foto-previa-'+width);
  await preview.getByRole('button',{name:'Ver video de Salsa'}).click();
  await preview.locator('#tikPlayer iframe').waitFor();
  const frameSrc=new URL(await preview.locator('#tikPlayer iframe').getAttribute('src'));
  assert.equal(frameSrc.origin,'https://www.tiktok.com');
  assert.equal(frameSrc.pathname,'/player/v1/7711179559965576469');
  assert.equal(frameSrc.searchParams.get('autoplay'),'1');
  assert.equal(frameSrc.searchParams.get('force_muted'),'0');
  const mock=preview.frameLocator('#tikPlayer iframe');
  await mock.getByText('Con audio').waitFor();
  assert.ok(await preview.locator('#soundRetry').isHidden());
  await mock.getByText('Con audio').click();
  await mock.getByText('Silenciado').waitFor();
  assert.ok(await preview.locator('#soundRetry').isHidden());
  await preview.getByRole('button',{name:'Cerrar video'}).click();
  await preview.locator('#tikPlayer iframe').waitFor({state:'detached'});
  assert.equal(state.photo,undefined);
  await preview.getByRole('button',{name:'Ver video de Café'}).click();
  await preview.locator('#guideDialog video').waitFor();
  assert.ok(await preview.locator('#guideDialog video').evaluate(v=>!v.muted&&v.volume>0));
  await preview.getByRole('button',{name:'Cerrar video'}).click();
  await page.locator('#endPreview').click();
  await page.locator('#remove-buzzcast').click();
  await page.getByRole('button',{name:'Publicar cambios'}).click();
  await page.getByText('¡Portada publicada!',{exact:false}).waitFor();
  assert.equal(state.saved.headline,'En vivo');
  assert.equal(state.saved.buzzcast,null);
  assert.equal(state.saved.buzzcast_tiktok,null);
  assert.equal(state.saved.salsa_tiktok,'7711179559965576469');
  assert.equal(state.saved.cafe_tiktok,null);
  assert.equal(state.saved.cover_zoom,101);
  assert.equal(state.saved.mobile_zoom,115);
  assert.match(state.saved.cover_photo,/^portada\/[a-f0-9-]{36}\.(webp|jpg)$/);
  assert.equal(state.photo,'/storage/v1/object/divas-covers/'+state.saved.cover_photo);
  console.log('PASS encuadre, restaurar, vista previa, TikTok bajo demanda, archivo, publicación',width);
  assert.equal(state.upload,'/storage/v1/object/divas-guides/'+state.saved.cafe);
  await page.locator('#main .back').click();
  await page.locator('.tile[data-page=support]').click();
  await page.getByText('Contactar al administrador').waitFor();
  assert.deepEqual(state.errors,[]);
  console.log('PASS owner permissions, team, preview, publication, support '+width);
}
module.exports = {askBot,guide,visit,picture,adminStats,owner};
