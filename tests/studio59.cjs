
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
module.exports=async function testStudio(page,width,picture){
 const M=require('../assets/divas-video-model.js');
 const clip={id:'video',kind:'video',type:'video/webm',width:720,height:1280,size:400000,duration:50,name:'Live'};
 const p=M.blank();p.scenes=[M.scene(clip),M.scene(clip)];
 Object.assign(p.scenes[0],{out:22,filter:'matte',effect:'glitter',strength:.45,mirror:true});
 Object.assign(p.scenes[1],{transition:'dissolve',transitionTime:1,blend:'soft-light',blur:1,hue:10});
 p.captions.push({id:'frase',start:1,end:2,text:'¡Hola!'});
 assert.deepEqual(M.normalize(p,[clip]),p);
 assert.equal(M.visibleFrames(p,22.6)[0].held,true);
 assert.equal(M.visibleFrames(p,23.1).length,1);
 assert.throws(()=>M.normalize({...p,captions:[{start:3,end:2,text:'Inválido'}]},[clip]));
 const el=s=>page.locator(s),click=s=>el(s).click({timeout:6000});
 const tab=async name=>{
  if(!await el('#vxRail').isVisible())await click('#dvExplore');
  await click('#vxRail [data-shelf="'+name+'"]');
  assert.equal(await el('#vxShelf').evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
 };
 const ready=()=>page.waitForFunction(()=>!document.getElementById('dvBody').inert,null,{timeout:8000});
 assert.equal(await el('#vxRail button').count(),11);
 if(width>760){
  const robot=el('#divasBot #robot');
  if(await robot.getAttribute('data-edge')!=='left'){
    await robot.click();
    await click('#divasBot #side');
  }
  await el('html[data-bot-rail]').waitFor({state:'attached'});
  const box=await robot.boundingBox(),rail=await el('#vxRail').boundingBox();
  assert.ok(box.y>=rail.y+rail.height-1,'El robot debe dejar libres las herramientas de video');
  assert.ok(box.y+box.height<=page.viewportSize().height);
  await picture(page,'herramientas-'+width);
 }
 await click('#dvEmpty .chooseCover');
 await el('#vxRail [data-shelf=templates][aria-pressed=true]').waitFor();
 assert.equal(await el('#vxShelf').evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
 await picture(page,'plantillas-'+width);
 await click('[data-vx=poster][data-key="0"]');await ready();
 await el('#dvTitle').waitFor({state:'visible',timeout:6000});
 assert.equal(await el('#dvTitle').inputValue(),'Gala Divas');
 await picture(page,'video-titulo-'+width);
 if(width<761)await click('.dv-inspector-head [data-dv=closeInspector]');
 await el('.dv-scene').first().waitFor({state:'visible',timeout:6000});
 await tab('filters');
 if(width<761){
  const canvas=await el('#dvCanvas').boundingBox(),sheet=await el('#vxShelf').boundingBox();
  assert.ok(canvas.height>80 && canvas.y+canvas.height<=sheet.y+2,'El visor debe quedar sobre la biblioteca');
 }
 await click('[data-vx=filter][data-key=peach]');
 await el('[data-vx=filter][data-key=peach][aria-pressed=true]').waitFor({timeout:4000});
 await tab('transitions');await click('[data-vx=transition][data-key=iris]');
 await tab('effects');await click('[data-vx=effect][data-key=snow]');
 await tab('captions');
 await el('#vxSubs').setInputFiles({name:'muestra.srt',mimeType:'application/x-subrip',buffer:Buffer.from('1\n00:00:00,000 --> 00:00:02,000\n¡Hola, Divas!\n\n2\n00:00:02,000 --> 00:00:04,500\nVamos a crear.\n')});
 await el('.vx-cue').last().waitFor({timeout:5000});
 assert.equal(await el('.vx-caption-track button').count(),2);
 await el('[data-set=subtitleStyle]').selectOption('pink');
 await picture(page,'subtitulos-'+width);
 const save=page.waitForEvent('download',{timeout:5000});await click('[data-vx=saveSubs]');
 assert.match(await fs.readFile(await (await save).path(),'utf8'),/¡Hola, Divas!/);
 await tab('script');assert.ok(await el('[data-vx=transcribe]').isVisible());
 await tab('elements');await tab('brand');await tab('text');await tab('audio');
 await click('[data-vx=sound][data-key="3"]');await ready();
 assert.equal(await el('.dv-layer-bar').count(),1);
 await tab('media');
 if(width<761)await click('#vxShelf [data-vx=close]');
 await picture(page,'pistas-'+width);
 if(width===1440){
  await page.waitForFunction(()=>!document.getElementById('dvExport').disabled,null,{timeout:9000});
  const done=page.waitForEvent('download',{timeout:60000});await click('#dvExport');
  const result=await done;
  assert.match(result.suggestedFilename(),/\.(mp4|webm)$/);
  const bytes=(await fs.stat(await result.path())).size;
  assert.ok(bytes>12000);
  console.log('PASS archivo de video descargado',bytes);
  await tab('media');await click('#vxShelf [data-dv=new]');await ready();
  await el('#dvFiles').setInputFiles({name:result.suggestedFilename(),mimeType:result.suggestedFilename().endsWith('.mp4')?'video/mp4':'video/webm',buffer:await fs.readFile(await result.path())});
  await ready();await el('.dv-scene').first().waitFor({timeout:8000});
  await tab('audio');
  await click('#vxShelf [data-vx=detach]');await ready();
  await el('.dv-layer-bar').first().waitFor({timeout:7000});
  assert.equal(await el('#dvTrackStart').inputValue(),'0');
  await tab('brand');await click('[data-vx=logo]');
  await el('.dv-layer-bar').nth(1).waitFor({timeout:8000});await ready();
  assert.equal(await el('.dv-layer-bar').count(),2);
  await tab('media');await picture(page,'multipista-'+width);
  console.log('PASS reimportación del video, separación de audio y marca sobrepuesta');
 }
 console.log('PASS dos editores, once secciones, plantilla, filtros, subtítulos y audio',width);
};
