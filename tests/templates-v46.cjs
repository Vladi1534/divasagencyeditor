'use strict';
// Real editor code with a local Supabase stub; never writes to agency accounts/storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'test-output/templates-v46');fs.mkdirSync(out,{recursive:true});
const hook=`coLobby=async()=>{};coSchedule=()=>{};globalThis.e={A,S,P,C,H,TEAM,CO,T,loadImage,activateDocument,normalizeProject,updateAccountUI,updateBrandLogo,clearCloudMemory,updateShell,selectLayer,setTab,setPanelVisible,closeLayerMenu,openLayerMenu,history,draw,refresh,loadFont,fontResources,templateInsertionPlan,isolateTemplateFonts,insertTemplate,reviewTemplate};`;
const source=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('boot().catch(error=>notify(error.message));',hook);
const server=http.createServer((req,res)=>{try{const file=path.join(root,new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));res.setHeader('Content-Type',/\.m?js$/.test(file)?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.png')?'image/png':'text/html');res.end(file.endsWith('/index.html')?source:fs.readFileSync(file));}catch{res.writeHead(404);res.end();}});
const png='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'fixtures/video/square.png')).toString('base64');
const regular='data:font/ttf;base64,'+fs.readFileSync(path.join(root,'assets/vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf')).toString('base64');
const bold='data:font/ttf;base64,'+fs.readFileSync(path.join(root,'assets/vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf')).toString('base64');
const fixture={formato:'divas-estudio-2',lienzo:{ancho:1080,alto:1080},fondo:{tipo:'imagen',color1:'#331142',color2:'#331142',angulo:0,transparente:false},fuentes:[{nombre:'DivasFuente_Collision',etiqueta:'Título navideño',datos:bold}],proyecto:{nombre:'Navidad editable'},capas:[
 {id:'background',tipo:'imagen',nombre:'Fondo navideño',rol:'fondo',x:540,y:540,w:1080,h:1080,src:png,opacidad:1,bloqueado:true},
 {id:'title',tipo:'texto',nombre:'Título navideño',rol:'titulo',x:540,y:270,w:850,h:150,texto:'FELIZ NAVIDAD',tamano:80,fuente:'DivasFuente_Collision',color:'#ebc172',glow:30,glowRadio:24,grupo:'same_group',grupoNombre:'Saludo'},
 {id:'subtitle',tipo:'texto',nombre:'Subtítulo',x:540,y:430,w:800,h:100,texto:'CELEBRA CON DIVAS',tamano:30,fuente:'Arial',grupo:'same_group',grupoNombre:'Saludo'},
 {id:'logo',tipo:'imagen',nombre:'Logo recortado',x:540,y:750,w:280,h:280,src:png,opacidad:.65,recorte:{x:.1,y:.1,w:.8,h:.8,forma:'ovalo'}},
 {id:'hidden',tipo:'texto',nombre:'Alternativa oculta',x:540,y:550,w:700,h:100,texto:'OTRA OPCIÓN',oculto:true,tamano:30,fuente:'Arial'}
]};
const base={...fixture,lienzo:{ancho:1080,alto:1920},proyecto:{nombre:'Mi flyer actual'},fuentes:[{nombre:'DivasFuente_Collision',etiqueta:'Fuente actual',datos:regular}],capas:[
 {...fixture.capas[0],nombre:'Mi fondo',y:960,h:1920},
 {...fixture.capas[1],nombre:'Mi título',texto:'MI FLYER',grupo:'same_group',grupoNombre:'Mi grupo'},
 {...fixture.capas[2],nombre:'Mi contacto',texto:'@DIVAS',grupo:'same_group',grupoNombre:'Mi grupo'},
 {...fixture.capas[4],nombre:'Mi alternativa'}
]};
let checks=0;const check=(value,label)=>{assert.ok(value,label);checks++;console.log('PASS',label);};
async function ready(p){await p.waitForFunction(()=>!e.S.busy);}
async function closeReview(p){await p.locator('#importDialog [data-action=closeDialog]').click();await p.waitForFunction(()=>!document.querySelector('#importDialog').open);}
async function openInsert(p){await p.evaluate(()=>{e.selectLayer(null);e.setTab('logos');});await p.locator('#panelBody [data-action=templateInsertCatalog]').click();await p.locator('#templateGrid [data-id=template]').click();await p.locator('#templateInsertSettings').waitFor({state:'visible'});await ready(p);}
async function state(p){return p.evaluate(()=>({doc:structuredClone(e.S.doc),project:e.P.current.id,undo:e.S.undo.length}));}
const touchSessions=new WeakMap();
async function touch(p,points,type='touchStart'){let c=touchSessions.get(p);if(!c){c=await p.context().newCDPSession(p);touchSessions.set(p,c);}await c.send('Input.dispatchTouchEvent',{type,touchPoints:points});}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.DIVAS_TEST_BROWSER||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});const errors=[];let activePage;
try{for(const width of [1440,390]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:960},isMobile:width===390,hasTouch:width===390,deviceScaleFactor:1});activePage=p;p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack));await p.route('https://**/*',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded'});await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'mock-documents.js'),'utf8')});await p.evaluate(data=>installMock(data),{logo:png,background:png});
 await p.evaluate(async({base,fixture,png})=>{
  e.A.ready=null;e.A.identityChanging=false;e.H.enabled=false;
  q.tables.divas_collections=structuredClone(e.C.collections);q.tables.divas_assets=[];
  q.tables.divas_templates=[{id:'template',name:'Navidad editable',collection_id:e.C.collections[0].id,published:true,object_path:'navidad.json',thumb_path:'navidad.png',width:1080,height:1080,layer_count:5,text_count:3}];
  q.files.set('navidad.json',new Blob([JSON.stringify(fixture)],{type:'application/json'}));q.files.set('navidad.png',await(await fetch(png)).blob());
  await e.activateDocument(e.normalizeProject(base));e.setPanelVisible(false);e.selectLayer(null);clearTimeout(e.P.saveTimer);
 },{base,fixture,png});await p.waitForFunction(()=>!document.getElementById('workspace').hidden);const initial=await state(p);
 const cb=await p.locator('#canvas').boundingBox();const point={x:cb.x+cb.width*.12,y:cb.y+cb.height*.4};
 if(width===390){await touch(p,[point]);await p.waitForTimeout(720);await touch(p,[],'touchEnd');}
 else await p.mouse.click(point.x,point.y,{button:'right'});
 await p.locator('#layerMenu').waitFor({state:'visible'});check(await p.locator('#layerMenu [data-action=templateCurrent]').isVisible(),'full-design save via '+(width===390?'long press':'right click'));
 await p.locator('#layerMenu [data-action=templateCurrent]').click();await ready(p);
 check(await p.evaluate(()=>e.T.current.doc.capas.length===e.S.doc.capas.length),'save captures all layers including hidden, not just background '+width);
 await p.locator('#importName').fill('Mi flyer publicado');await p.locator('#importCollection').selectOption('22222222-2222-4222-8222-222222222222');await p.locator('#importPublish').click();await ready(p);
 const saved=await p.evaluate(async()=>{const r=q.tables.divas_templates.find(t=>t.name==='Mi flyer publicado');return r&&JSON.parse(await q.files.get(r.object_path).text());});check(saved?.capas.length===initial.doc.capas.length&&saved.fuentes.length===1&&saved.capas.some(p=>p.oculto),'whole project published with fonts and hidden layer '+width);assert.deepEqual((await state(p)).doc,initial.doc);await closeReview(p);
 await openInsert(p);check(await p.locator('#importOpen').isHidden(),'insertion has no accidental new-project button '+width);
 check(await p.evaluate(()=>e.fontResources.get('DivasFuente_Collision').datos===e.S.doc.fuentes[0].datos),'preview does not replace destination font '+width);
 await p.locator('[data-action=templateInsertMode][data-value=text]').click();await p.screenshot({path:path.join(out,'text-choice-'+width+'.png'),animations:'disabled',timeout:10000});await p.locator('#importInsert').click();await ready(p);await p.waitForFunction(()=>!document.getElementById('importDialog').open);
 let after=await state(p);assert.equal(after.project,initial.project);assert.deepEqual(after.doc.capas.slice(0,initial.doc.capas.length),initial.doc.capas);assert.deepEqual(after.doc.fondo,initial.doc.fondo);assert.deepEqual(after.doc.lienzo,initial.doc.lienzo);assert.equal(after.doc.capas.length,initial.doc.capas.length+2);check(after.undo===initial.undo+1,'text insertion preserves project, all old layers/background/format and is one undo step '+width);
 const added=after.doc.capas.slice(initial.doc.capas.length);check(added.every(x=>x.tipo==='texto'&&x.rol===''&&!x.bloqueado)&&new Set(after.doc.capas.map(x=>x.id)).size===after.doc.capas.length,'editable text and independent IDs '+width);check(added[0].grupo!==initial.doc.capas[1].grupo&&added[0].grupo===added[1].grupo,'imported groups cannot merge with original groups '+width);check(added[0].fuente!=='DivasFuente_Collision'&&after.doc.fuentes[1].datos===bold,'same font name with different bytes remains independent '+width);check(added[0].w===850&&added[0].y===690,'square template fits portrait without distortion '+width);
 await p.evaluate(()=>e.history('undo'));assert.deepEqual((await state(p)).doc,initial.doc);await p.evaluate(()=>e.history('redo'));assert.equal((await state(p)).doc.capas.length,after.doc.capas.length);check(true,'undo/redo retains original design and inserted editability '+width);await p.evaluate(()=>e.history('undo'));
 await openInsert(p);await p.locator('[data-action=templateInsertMode][data-value=custom]').click();for(const id of ['title','subtitle'])await p.locator('[data-template-piece='+id+']').uncheck();await p.locator('#importInsert').click();await ready(p);after=await state(p);const image=after.doc.capas.at(-1);assert.equal(image.tipo,'imagen');assert.equal(image.opacidad,.65);assert.deepEqual(image.recorte,fixture.capas[3].recorte);check(after.doc.fuentes.length===1&&image.src===png,'only selected logo inserted, opacity/crop preserved, unused fonts excluded '+width);await p.evaluate(()=>e.history('undo'));
 await openInsert(p);await p.locator('#templateInsertBackground').check();await p.locator('#importInsert').click();await ready(p);after=await state(p);check(after.doc.capas.length===initial.doc.capas.length+4&&after.doc.capas[initial.doc.capas.length].tipo==='imagen'&&after.doc.capas.filter(x=>x.rol==='fondo').length===1,'whole visible template with optional background as independent image '+width);assert.deepEqual(after.doc.fondo,initial.doc.fondo);await p.evaluate(()=>e.history('undo'));
 await openInsert(p);await closeReview(p);assert.deepEqual((await state(p)).doc,initial.doc);check(true,'cancel changes nothing '+width);
 if(width===1440){
  const checks=await p.evaluate(({fixture,bold})=>{
   const target=structuredClone(e.S.doc),src=e.normalizeProject(fixture),before=JSON.stringify(target),result={};
   for(const [key,t] of [['layers',{...target,capas:Array.from({length:200},(_,i)=>({...target.capas[1],id:'limit'+i}))}],['fonts',{...target,fuentes:Array.from({length:25},(_,i)=>({nombre:'DivasFuente_Limit'+i,datos:'other'+i}))}]]){
    try{e.templateInsertionPlan(src,['title'],{target:t});result[key]=false;}catch(x){result[key]=x.message.includes(key==='layers'?'200':'25');}
   }
   const reused={...target,fuentes:[...target.fuentes,{nombre:'DivasFuente_ExistingBold',datos:bold}]};result.dedupe=e.templateInsertionPlan(src,['title'],{target:reused}).fonts.length===0;
   result.formats=[[1080,1080],[1080,1920],[1920,1080],[1428,400]].every(([w,h])=>{const plan=e.templateInsertionPlan(src,['title','subtitle','logo'],{target:{...target,lienzo:{ancho:w,alto:h}}});return plan.layers.every(x=>x.x-x.w/2>=0&&x.y-x.h/2>=0&&x.x+x.w/2<=w+.01&&x.y+x.h/2<=h+.01)&&Math.abs(plan.layers[0].w/plan.layers[0].h-850/150)<.001;});
   result.immutable=JSON.stringify(target)===before;return result;
  },{fixture,bold});for(const [key,value] of Object.entries(checks))check(value,'merge safeguard: '+key);
  await p.evaluate(()=>{e.S.doc.capas[0].oculto=true;e.selectLayer('title');e.setPanelVisible(false);});const blank=await p.locator('#canvas').boundingBox();await p.mouse.click(blank.x+blank.width*.1,blank.y+blank.height*.75,{button:'right'});check((await p.locator('#layerMenu strong').innerText())==='Tu diseño completo','right click empty background ignores old selection');await p.evaluate(()=>{e.closeLayerMenu();e.S.doc.capas[0].oculto=false;});
 }
 // A member can insert, but cannot publish the whole design.
 await p.evaluate(()=>{e.A.member.role='editor';e.selectLayer(null);e.openLayerMenu(null,200,200);});check(await p.locator('#layerMenu [data-action=templateCurrent]').count()===0,'member cannot publish agency content '+width);await p.evaluate(()=>e.closeLayerMenu());await openInsert(p);await p.locator('#importInsert').click();await ready(p);check((await state(p)).doc.capas.length===initial.doc.capas.length+3,'approved member inserts all visible content '+width);await p.evaluate(()=>e.history('undo'));
 await openInsert(p);await p.evaluate(()=>q.tables.divas_templates.find(t=>t.id==='template').published=false);await p.locator('#importInsert').click();await ready(p);check((await p.locator('#importStatus').innerText()).includes('ya no tiene publicada'),'revoked publication checked again before insertion '+width);assert.deepEqual((await state(p)).doc,initial.doc);await closeReview(p);await p.evaluate(()=>q.tables.divas_templates.find(t=>t.id==='template').published=true);
 if(width===390){
  await p.evaluate(()=>{e.A.member.role='admin';e.setPanelVisible(false);e.selectLayer('title',{single:true});e.draw();});const b=await p.locator('#canvas').boundingBox();const pos=await p.evaluate(()=>({x:e.S.doc.capas[1].x,y:e.S.doc.capas[1].y,w:e.S.doc.lienzo.ancho,h:e.S.doc.lienzo.alto}));const start={x:b.x+pos.x/pos.w*b.width,y:b.y+pos.y/pos.h*b.height};
  await touch(p,[start]);await touch(p,[{x:start.x+25,y:start.y+12}],'touchMove');await p.waitForTimeout(750);check(await p.locator('#layerMenu').isHidden(),'drag cancels long press instead of opening options');await touch(p,[],'touchEnd');check(await p.evaluate(y=>e.S.doc.capas[1].y!==y,pos.y),'touch still moves a selected small object');await p.evaluate(()=>e.history('undo'));
 }
 // Long operations cannot apply a stale template after a project or session change.
 await openInsert(p);const stale=await p.evaluate(async()=>{const before=JSON.stringify(e.S.doc);e.A.epoch++;let error;try{await e.insertTemplate();}catch(x){error=x.message;}return {same:JSON.stringify(e.S.doc)===before,error};});
 // T.epoch must guard content obtained under a previous account.
 check(stale.same&&!!stale.error,'stale account review cannot be inserted '+width);await closeReview(p);
 check(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),'no horizontal overflow '+width);
 await p.evaluate(()=>{e.setTab('logos');e.selectLayer(null);});await p.screenshot({path:path.join(out,'images-'+width+'.png'),animations:'disabled'});await p.close();
}
check(errors.length===0,'no browser errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({passed:checks,errors},null,2));console.log('TOTAL',checks);
}catch(error){console.error('PAGE ERRORS',errors);if(activePage&&!activePage.isClosed()){console.error('UI STATUS',await activePage.locator('#toast,#importStatus,#templateStatus').allTextContents());await activePage.screenshot({path:path.join(out,'failure.png'),animations:'disabled'}).catch(()=>{});}throw error;}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
