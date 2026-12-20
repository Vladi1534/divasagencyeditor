/* Versioned, browser-independent rules. v39 backups are migrated without changing their media. */
(function(root){
 'use strict';
 const LIMITS={scenes:30,layers:12,audio:4,seconds:180,totalBytes:150*1024*1024,imageBytes:20*1024*1024,videoBytes:80*1024*1024,audioBytes:30*1024*1024};
 const uid=()=>globalThis.crypto.randomUUID();
 const number=(x,f,min,max)=>x!==null&&x!==''&&Number.isFinite(Number(x))?Math.max(min,Math.min(max,Number(x))):f;
 const clean=(x,max=80)=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').slice(0,max);
 const color=(x,f='#ffffff')=>/^#[0-9a-f]{6}$/i.test(x)?x:f;
 const formats={'9:16':[1080,1920],'1:1':[1080,1080],'16:9':[1920,1080]};
 const nearestRatio=(w,h)=>{const n=Number(w)/Number(h);if(!Number.isFinite(n)||n<=0)return '9:16';return Object.keys(formats).reduce((best,f)=>{const distance=k=>Math.abs(Math.log(n/(formats[k][0]/formats[k][1])));return distance(f)<distance(best)?f:best;});};
 const imageTypes=['image/png','image/jpeg','image/webp'],videoTypes=['video/mp4','video/webm','video/quicktime'],audioTypes=['audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/wave','audio/mp4','audio/aac','audio/ogg','audio/webm','audio/flac','audio/x-flac'];
 const kindOf=t=>imageTypes.includes(t)?'image':videoTypes.includes(t)?'video':audioTypes.includes(t)?'audio':null;
 const timed=c=>['video','audio'].includes(c?.kind);
 const speeds=[.5,.75,1,1.25,1.5,2,3];
 const rate=c=>timed(c)&&speeds.includes(Number(c.rate))?Number(c.rate):1;
 const sourceTime=(c,elapsed)=>c.in+elapsed*rate(c);
 const duration=c=>timed(c)?(c.out-c.in)/rate(c):c.duration;
 // Edges are expressed in timeline seconds; in/out always refer to the original file.
 function trim(c,base,edge,delta,sourceLength=LIMITS.seconds){
  if(c.locked||!['start','end'].includes(edge)||!Number.isFinite(delta))throw Error('Selecciona un borde de un clip desbloqueado.');
  const d=duration(base),overlay=Object.hasOwn(base,'start'),speed=rate(base),min=Math.min(.25,d);
  if(edge==='start'){
   const lower=Math.max(overlay?-base.start:-LIMITS.seconds,timed(base)?-base.in/speed:d-LIMITS.seconds);
   const shift=number(delta,0,lower,d-min);
   if(overlay)c.start=base.start+shift;
   if(timed(base))c.in=sourceTime(base,shift);else c.duration=d-shift;
  }else{
   const max=Math.min(LIMITS.seconds-(base.start||0),timed(base)?(sourceLength-base.in)/speed:LIMITS.seconds);
   const next=number(d+delta,d,min,max);
   if(timed(base))c.out=sourceTime(base,next);else c.duration=next;
  }
  return c;
 }
 const timeline=p=>{let t=0;return p.scenes.map(c=>{const start=t;t+=duration(c);return {scene:c,start,end:t};});};
 const stackOrder=p=>{const ids=['base',...(p.layers||[]).map(c=>c.id)],seen=new Set();return [...(Array.isArray(p.visualOrder)?p.visualOrder:[]),...ids].filter(id=>ids.includes(id)&&!seen.has(id)&&seen.add(id));};
 const stackId=(p,id)=>p.scenes.some(c=>c.id===id)?'base':id;
 const rows=p=>{const order=stackOrder(p);return [...timeline(p),...(p.layers||[]).map(c=>({scene:c,start:c.start,end:c.start+duration(c)}))].sort((a,b)=>order.indexOf(stackId(p,a.scene.id))-order.indexOf(stackId(p,b.scene.id)));};
 const audioRows=p=>(p.audio||[]).map(c=>({scene:c,start:c.start,end:c.start+duration(c)}));
 const total=p=>Math.max(0,...rows(p).map(r=>r.end),...audioRows(p).map(r=>r.end));
 const at=(p,t)=>timeline(p).find(r=>t>=r.start&&t<r.end)||null;
 const active=(p,t)=>rows(p).filter(r=>t>=r.start&&t<r.end&&!r.scene.hidden);
 const pose=(v={},fallback={})=>({x:number(v.x,fallback.x??.5,-1,2),y:number(v.y,fallback.y??.5,-1,2),scale:number(v.scale,fallback.scale??1,.05,4),rotation:number(v.rotation,fallback.rotation??0,-360,360),opacity:number(v.opacity,fallback.opacity??1,0,1)});
 const filters=['none','peach','noir','iris','sunset','cool','mocha','soft','aqua','gold','berry','matte','film'];
 const effects=['none','vignette','shine','pulse','snow','dream','prism','shake','grain','glitter','retro'];
 const transitions=['cut','fade','dissolve','slide','up','wipe','iris','zoomIn','flash','curtain'];
 const blends=['source-over','screen','multiply','overlay','lighten','darken','difference','soft-light'];
 const blank=()=>({captions:[],subtitleStyle:'classic',subtitleY:81,format:'divas-video-2',id:uid(),name:'Mi video Divas',ratio:'9:16',ratioMode:'auto',background:'#201424',scenes:[],layers:[],visualOrder:['base'],audio:[],music:null,quality:720});
 const keyer=()=>({enabled:false,color:'#00ff00',tolerance:.18,softness:.08,spill:.5,scope:'all'});
 const scene=a=>({id:uid(),assetId:a.id,kind:a.kind,rate:1,name:clean(a.name),duration:5,in:0,out:Math.min(a.duration||5,15),fit:'contain',mask:'none',motion:'none',transition:'fade',transitionTime:.5,filter:'none',effect:'none',strength:.8,mirror:false,blend:'source-over',hue:0,blur:0,volume:1,fadeIn:0,fadeOut:0,title:'',titlePosition:'bottom',titleColor:'#ffffff',titleSize:6,titleStyle:'glow',titleFont:'Arial',titleMotion:'fade',transform:pose(),animation:{enabled:false,end:pose(),easing:'smooth'},keyer:keyer(),adjust:{brightness:0,contrast:0,saturation:0},hidden:false,locked:false});
 const layer=(a,start=0)=>{const c=scene(a);c.start=start;c.transition='cut';c.transform.scale=.55;c.animation.end=pose(c.transform);return c;};
 const textLayer=(start=0)=>{const c=layer({name:'Texto',kind:'text'},start);c.assetId=null;c.title='Tu mensaje';c.titlePosition='center';c.titleSize=9;c.titleStyle='gold';c.transform.scale=1;c.animation.end=pose(c.transform);return c;};
 const audioLayer=(a,start=0)=>({id:uid(),kind:'audio',rate:1,hidden:false,locked:false,assetId:a.id,name:clean(a.name),start,in:0,out:Math.min(a.duration,30),volume:.7,fadeIn:.3,fadeOut:.5});
 const usedIds=p=>new Set([...p.scenes,...p.layers||[],...p.audio||[],...(p.music?[p.music]:[])].map(c=>c.assetId).filter(Boolean));
 function validateAsset(a){
  if(!a||typeof a.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(a.id)||kindOf(a.type)!==a.kind)throw Error('El respaldo contiene un recurso no admitido.');
  if(!Number.isFinite(a.size)||a.size<1||a.size>LIMITS[a.kind+'Bytes'])throw Error('Un recurso supera el tamaño permitido.');
  if(a.kind!=='audio'&&(!Number.isFinite(a.width)||!Number.isFinite(a.height)||a.width<1||a.height<1||a.width*a.height>48000000))throw Error('Las dimensiones del recurso no son válidas.');
  if(a.kind!=='image'&&(!Number.isFinite(a.duration)||a.duration<.1||a.duration>3600))throw Error('La duración del recurso no es válida.');
  return a;
 }
 function normalize(raw,assets){
  if(!raw||!['divas-video-1','divas-video-2'].includes(raw.format)||!Array.isArray(raw.scenes)||raw.scenes.length>LIMITS.scenes)throw Error('Este archivo no es un proyecto de video Divas válido.');
  for(const [key,max] of [['layers',LIMITS.layers],['audio',LIMITS.audio]])if(raw[key]!==undefined&&(!Array.isArray(raw[key])||raw[key].length>max))throw Error('Usa hasta 12 capas y 4 pistas de audio adicionales.');
  const map=new Map();let bytes=0;
  for(const a of assets){validateAsset(a);if(map.has(a.id))throw Error('El respaldo tiene recursos duplicados.');map.set(a.id,a);bytes+=a.size;}
  if(bytes>LIMITS.totalBytes)throw Error('Usa hasta 150 MB de recursos por video.');
  const p=blank();p.id=typeof raw.id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(raw.id)?raw.id:p.id;
  p.name=clean(raw.name)||p.name;p.ratio=Object.hasOwn(formats,raw.ratio)?raw.ratio:'9:16';p.ratioMode=raw.ratioMode==='auto'?'auto':'manual';p.background=color(raw.background,'#201424');p.quality=raw.quality===1080?1080:720;
  const ids=new Set(['base']);
  function unique(id){const v=typeof id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(id)&&!ids.has(id)?id:uid();ids.add(v);return v;}
  function visual(v,overlay=false){
   const a=map.get(v.assetId),text=overlay&&v.kind==='text';if(!text&&(!a||!['image','video'].includes(a.kind)))throw Error('Falta una foto o un clip del proyecto.');
   const c=text?textLayer():scene(a);c.id=unique(v.id);c.name=clean(v.name)||c.name;c.duration=number(v.duration,5,.25,180);
   if(c.kind==='video'){c.rate=rate({...c,rate:v.rate});c.in=number(v.in,0,0,Math.max(0,a.duration-.1));c.out=number(v.out,Math.min(a.duration,15),c.in+.1,a.duration);}else{c.in=0;c.out=c.duration;}
   if(overlay)c.start=number(v.start,0,0,180);
   c.fit=['cover','adaptive'].includes(v.fit)?v.fit:'contain';c.mask=['none','circle','rounded'].includes(v.mask)?v.mask:'none';c.motion=['none','zoom','pan'].includes(v.motion)?v.motion:'none';c.transition=transitions.includes(v.transition)?v.transition:'cut';
   c.transitionTime=number(v.transitionTime,.5,.1,2);
   c.filter=filters.includes(v.filter)?v.filter:'none';
   c.effect=effects.includes(v.effect)?v.effect:'none';
   c.strength=number(v.strength,.8,0,1);
   c.mirror=v.mirror===true;
   c.blend=blends.includes(v.blend)?v.blend:'source-over';
   c.hue=number(v.hue,0,-180,180);
   c.blur=number(v.blur,0,0,15);
   c.volume=number(v.volume,1,0,1);
   c.fadeIn=number(v.fadeIn,0,0,duration(c)/2);c.fadeOut=number(v.fadeOut,0,0,duration(c)/2);
   c.title=clean(v.title,500);c.titlePosition=['top','center','bottom'].includes(v.titlePosition)?v.titlePosition:'bottom';c.titleColor=color(v.titleColor);c.titleSize=number(v.titleSize,6,2,30);c.titleStyle=['glow','gold','neon','plate','plain'].includes(v.titleStyle)?v.titleStyle:'glow';c.titleFont=['Arial','Georgia','Impact','Trebuchet MS'].includes(v.titleFont)?v.titleFont:'Arial';c.titleMotion=['none','fade','rise','pop'].includes(v.titleMotion)?v.titleMotion:'fade';
   c.transform=pose(v.transform);c.animation={enabled:v.animation?.enabled===true,end:pose(v.animation?.end,c.transform),easing:v.animation?.easing==='linear'?'linear':'smooth'};
   const k=v.keyer||{};c.keyer={enabled:k.enabled===true,color:color(k.color,'#00ff00'),tolerance:number(k.tolerance,.18,.005,.8),softness:number(k.softness,.08,.005,.4),spill:number(k.spill,.5,0,1),scope:k.scope==='exterior'?'exterior':'all'};
   const f=v.adjust||{};c.adjust={brightness:number(f.brightness,0,-.5,.5),contrast:number(f.contrast,0,-.8,1),saturation:number(f.saturation,0,-1,1)};c.hidden=v.hidden===true;c.locked=v.locked===true;return c;
  }
  if(raw.captions!==undefined){
   if(!Array.isArray(raw.captions)||raw.captions.length>600)throw Error('El máximo es de 600 subtítulos por proyecto.');
   p.captions=raw.captions.map(item=>{
    const start=Number(item.start),end=Number(item.end),text=clean(item.text,360).trim();
    if(!text||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end>LIMITS.seconds)throw Error('Comprueba el texto y el tiempo de los subtítulos.');
    return {start,end,text,id:unique(item.id)};
   }).sort((a,b)=>a.start-b.start);
  }
  p.subtitleStyle=['classic','box','gold','pink'].includes(raw.subtitleStyle)?raw.subtitleStyle:'classic';
  p.subtitleY=number(raw.subtitleY,81,10,93);
  p.scenes=raw.scenes.map(v=>visual(v));p.layers=(raw.layers||[]).map(v=>visual(v,true));p.visualOrder=stackOrder({...p,visualOrder:raw.visualOrder});
  p.audio=(raw.audio||[]).map(v=>{const a=map.get(v.assetId);if(!a||!['audio','video'].includes(a.kind))throw Error('Falta una pista de audio.');const c=audioLayer(a);c.hidden=v.hidden===true;c.locked=v.locked===true;c.rate=rate({...c,rate:v.rate});c.id=unique(v.id);c.name=clean(v.name)||c.name;c.start=number(v.start,0,0,180);c.in=number(v.in,0,0,a.duration-.1);c.out=number(v.out,a.duration,c.in+.1,a.duration);c.volume=number(v.volume,.7,0,1);c.fadeIn=number(v.fadeIn,0,0,duration(c)/2);c.fadeOut=number(v.fadeOut,0,0,duration(c)/2);return c;});
  if(total(p)>LIMITS.seconds+.001)throw Error('El proyecto admite videos de hasta 3 minutos.');
  const videos=rows(p).filter(r=>r.scene.kind==='video'&&!r.scene.hidden);for(const row of videos)if(videos.filter(r=>r.start<=row.start&&r.end>row.start).length>4)throw Error('Usa hasta 4 clips de video simultáneos para mantener la reproducción fluida.');
  if(raw.music){const a=map.get(raw.music.assetId);if(!a||a.kind!=='audio')throw Error('Falta la música del proyecto.');p.music={assetId:a.id,offset:number(raw.music.offset,0,0,Math.max(0,a.duration-.1)),volume:number(raw.music.volume,.3,0,1),loop:raw.music.loop===true};}
  return p;
 }
 function split(p,id,time){
  const audio=(p.audio||[]).some(c=>c.id===id),overlay=(p.layers||[]).some(c=>c.id===id),list=audio?p.audio:overlay?p.layers:p.scenes;
  if(list.length>=(audio?LIMITS.audio:overlay?LIMITS.layers:LIMITS.scenes))throw Error('Alcanzaste el límite de elementos de esta pista.');
  const row=(audio?audioRows(p):rows(p)).find(r=>r.scene.id===id);if(row?.scene.locked)throw Error('Desbloquea el elemento primero.');if(!row)throw Error('Selecciona una escena o capa.');
  const local=time-row.start,d=duration(row.scene);if(local<.25||d-local<.25)throw Error('Mueve el cabezal dentro del elemento, al menos 0,25 s de cada extremo.');
  const left=structuredClone(row.scene),right={...structuredClone(row.scene),id:uid(),transition:'cut'};
  if(timed(left)){left.out=sourceTime(left,local);right.in=left.out;}else{left.duration=local;left.out=local;right.duration=d-local;right.out=right.duration;}
  if(overlay||audio)right.start=row.start+local;left.fadeOut=0;right.fadeIn=0;
  if(left.animation?.enabled){const middle=animatedPose(row.scene,local/d);left.animation.end=middle;right.transform=middle;}
  if(overlay){const order=stackOrder(p);order.splice(order.indexOf(id)+1,0,right.id);p.visualOrder=order;}list.splice(list.findIndex(c=>c.id===id),1,left,right);return right.id;
 }
 function animatedPose(c,t){const a=c.transform||pose();if(!c.animation?.enabled)return {...a};let u=Math.min(1,Math.max(0,t));if(c.animation.easing!=='linear')u=u*u*(3-2*u);const b=c.animation.end;return Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*u]));}
 function envelope(c,local){const d=duration(c);return Math.min(1,c.fadeIn?Math.max(0,local/c.fadeIn):1,c.fadeOut?Math.max(0,(d-local)/c.fadeOut):1);}
 // Placement changes keep the same media and ID. The caller validates and records one undo step.
 function placeStack(p,id,before=null){
  const order=stackOrder(p).reverse().filter(k=>k!==id),i=before?order.indexOf(before):-1;
  order.splice(i<0?order.length:i,0,id);p.visualOrder=order.reverse();
 }
 function toLayer(p,id,{start=0,before='base'}={}){
  const i=p.scenes.findIndex(c=>c.id===id),c=i>=0?p.scenes[i]:p.layers.find(c=>c.id===id);
  if(!c||c.locked)throw Error('Selecciona un elemento desbloqueado.');
  if(i>=0&&p.layers.length>=LIMITS.layers)throw Error('Usa hasta 12 capas independientes.');
  if(i>=0){p.scenes.splice(i,1);p.layers.push(c);}
  c.start=number(start,0,0,LIMITS.seconds-duration(c));placeStack(p,id,before);return c;
 }
 function toSequence(p,id,index=p.scenes.length){
  const c=[...p.scenes,...p.layers].find(c=>c.id===id);
  if(!c||!['image','video'].includes(c.kind)||c.locked)throw Error('Elige una foto o vídeo desbloqueado.');
  if(!p.scenes.includes(c)&&p.scenes.length>=LIMITS.scenes)throw Error('Usa hasta 30 clips en la secuencia.');
  p.scenes=p.scenes.filter(x=>x.id!==id);p.layers=p.layers.filter(x=>x.id!==id);delete c.start;
  p.scenes.splice(number(index,p.scenes.length,0,p.scenes.length),0,c);p.visualOrder=stackOrder(p).filter(k=>k!==id);return c;
 }
 function frame(c,fit){
  if(!c||!['image','video'].includes(c.kind)||c.locked)throw Error('Elige una foto o vídeo desbloqueado.');
  if(!['contain','cover','adaptive'].includes(fit))throw Error('El encuadre no es válido.');
  c.fit=fit;c.transform=pose({opacity:c.transform.opacity});c.animation={enabled:false,end:pose(c.transform),easing:'smooth'};c.motion='none';
 }
 function asBackground(p,id){
  const c=toLayer(p,id,{start:0,before:null}),remaining=Math.max(0,...rows(p).filter(r=>r.scene.id!==id).map(r=>r.end),...audioRows(p).map(r=>r.end));
  if(c.kind==='image'&&remaining>0)c.duration=remaining;
  c.transition='cut';frame(c,'adaptive');return c;
 }
 function changeRatio(p,ratio,assets=[]){
  if(!Object.hasOwn(formats,ratio))throw Error('Formato no válido.');p.ratio=ratio;p.ratioMode='manual';
  for(const c of p.scenes){const t=c.transform,a=assets.find(a=>a.id===c.assetId);
   if(c.kind==='image'&&a?.hasAlpha===false&&c.fit==='contain'&&c.mask==='none'&&c.motion==='none'&&!c.animation.enabled&&t.x===.5&&t.y===.5&&t.scale===1&&t.rotation===0)c.fit='adaptive';
  }
 }
 function snapTime(p,id,value,threshold=.15){
  const points=[0,...rows(p).filter(r=>r.scene.id!==id).flatMap(r=>[r.start,r.end])];let best=Math.max(0,value),distance=threshold;
  for(const point of points){const d=Math.abs(point-value);if(d<distance){distance=d;best=point;}}return Math.round(best*100)/100;
 }
 // Hold the outgoing frame underneath the next reveal without moving the audio edit.
 function visibleFrames(p,t){
  const activeRows=active(p,t),base=timeline(p),i=base.findIndex(r=>r.start<=t&&t<r.end);
  if(i<1)return activeRows;
  const next=base[i],c=next.scene,previous=base[i-1];
  if(c.hidden||previous.scene.hidden||!['dissolve','slide','up','wipe','iris','zoomIn','curtain'].includes(c.transition)||t-next.start>=Math.min(c.transitionTime||.5,duration(c)*.8))return activeRows;
  activeRows.splice(activeRows.findIndex(r=>r.scene.id===c.id),0,{...previous,held:true});
  return activeRows;
 }
 const api={visibleFrames,filters,effects,transitions,blends,LIMITS,uid,number,clean,color,formats,nearestRatio,kindOf,speeds,rate,sourceTime,trim,duration,timeline,stackOrder,stackId,rows,audioRows,total,at,active,blank,scene,layer,textLayer,audioLayer,normalize,validateAsset,split,pose,animatedPose,envelope,usedIds,keyer,placeStack,toLayer,toSequence,frame,asBackground,changeRatio,snapTime};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DivasVideoModel=api;
})(typeof window!=='undefined'?window:globalThis);
