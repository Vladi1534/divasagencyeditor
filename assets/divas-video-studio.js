// Biblioteca local del editor de videos. Ningún archivo se envía a un servidor.
(function(){
'use strict';
const sections={
 media:['Multimedia','M3 5h18v14H3z M4 16l5-5 4 4 2-2 5 5 M16 9h.1'],
 templates:['Plantillas','M3 4h8v16H3z M14 4h7v6h-7z M14 13h7v7h-7z'],
 elements:['Elementos','M4 7h6m-3-3v6 M14 4h6v6h-6z M7 14a3 3 0 1 0 .1 0 M17 13l4 4-4 4-4-4Z'],
 audio:['Audio','M9 17V6l11-3v12 M9 17a3 3 0 1 1-3-3h3 M20 15a3 3 0 1 1-3-3h3 M9 9l11-3'],
 text:['Texto','M4 8V4h16v4 M12 4v16 M8 20h8'],
 captions:['Subtítulos','M2 5h20v14H2z M5 11h3m3 0h8 M5 15h8m3 0h3'],
 script:['Transcripción','M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h3'],
 effects:['Efectos','M9 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z M18 2v6m-3-3h6 M19 16v5m-2.5-2.5h5'],
 transitions:['Transiciones','M3 4l9 8-9 8V4z M21 4l-9 8 9 8V4z'],
 filters:['Filtros','M17 9a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M22 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0'],
 brand:['Kit de marca','M3 8h18v12H3z M8 8V4h8v4 M3 13h18 M11 12h2v3h-2z']
};
const shapes={
 add:'M12 4v16M4 12h16',upload:'M12 15V3 M6 9l6-6 6 6 M3 15v5h18v-5',close:'M6 6l12 12M18 6 6 18',
 cut:'M9 4v16M15 4v16M2 7h5v10H2zM22 7h-5v10h5z',copy:'M8 8h13v13H8z M4 16H3V3h13v1',
 remove:'M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',fit:'M3 9V4h5m8 0h5v5 M3 15v5h5m8 0h5v-5 M6 12h12',
 play:'M7 4v16l13-8z', layers:'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5M2 16l10 5 10-5',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0M12 18v4',
 arrow:'M4 12h16m-6-6 6 6-6 6',folder:'M3 5h7l2 3h9v12H3z M3 11h18',
 pause:'M8 5v14 M16 5v14', settings:'M4 7h16M4 17h16M8 4v6m8 4v6'
};
const svg=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(shapes[key]||sections[key]?.[1]||shapes.add)+'"/></svg>';
const looks={none:'Original',peach:'Rubor',noir:'Monocromo',iris:'Violeta',sunset:'Atardecer',cool:'Polar',mocha:'Café',soft:'Porcelana',aqua:'Aguamarina',gold:'Ámbar',berry:'Frambuesa',matte:'Mate',film:'Película'};
const effects={none:'Sin efecto',vignette:'Viñeta',shine:'Destello',pulse:'Latido',snow:'Nieve',dream:'Ensueño',prism:'Prisma',shake:'Sacudida',grain:'Grano',glitter:'Estrellas',retro:'TV retro'};
const transitions={cut:'Directa',fade:'Fundido',dissolve:'Disolver',slide:'Deslizar',up:'Subir',wipe:'Barrido',iris:'Círculo',zoomIn:'Acercar',flash:'Flash',curtain:'Cortina'};
const titles=[['Título','Tu título','glow','Arial','rise',9,'#ffffff'],['Cuerpo','Escribe aquí','plain','Arial','none',5,'#ffffff'],['En vivo','EN VIVO','plate','Impact','pop',8,'#ff8ab8'],['Elegancia','Divas','gold','Georgia','fade',12,'#ffdf9a'],['Brillo rosa','Live','neon','Trebuchet MS','rise',13,'#ff50b2'],['Capítulo','Capítulo 01','plain','Georgia','fade',9,'#fff1d3']];
const covers=[['Noche de gala','Gala Divas','#210e24','#942653','#f4cc85','gold','Georgia'],['Directo','EN VIVO','#470331','#fd1960','#ffcc63','plain','Impact'],['Invitación','Estás invitada','#241344','#734984','#fbc7ee','glow','Georgia'],['Nueva historia','Capítulo 01','#202931','#7b595a','#ead3a9','plain','Georgia'],['Cumpleaños','Feliz cumple','#400965','#ea3796','#ffcefc','neon','Arial'],['Estreno','PRÓXIMAMENTE','#0c1c36','#0f738d','#74ffff','plain','Impact']];
const stickers=['💋','💗','💎','👑','💄','✨','🎙️','🎁','🦋','🌹','🎀','❄️','🌟','🩷','🔥','🎉','📸','💫'];
const sounds=[['Rosa pop',0,12],['Luz de luna',1,16],['Pasarela',2,12],['Campanitas',3,1.4],['Notificación',4,.64],['Aplauso suave',5,1.65],['Transición de aire',6,.8],['Cuenta atrás',7,3.3]];
// Original synthesized loops and short effects, stored as ordinary WAV assets.
function wave(index){
 const [name,kind,seconds]=sounds[index],rate=24000,n=Math.round(rate*seconds);
 const bytes=new ArrayBuffer(44+2*n),v=new DataView(bytes);
 const tag=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
 const u=(i,val)=>v.setUint32(i,val,true),s=(i,val)=>v.setUint16(i,val,true);
 tag(0,'RIFF');u(4,36+2*n);tag(8,'WAVEfmt ');u(16,16);s(20,1);s(22,1);u(24,rate);u(28,rate*2);s(32,2);s(34,16);tag(36,'data');u(40,n*2);
 const notes=[[60,67,72,76,69,74,65,67],[69,72,76,79,67,72,74,71],[55,62,65,70,60,67,63,62]][kind];
 const tau=2*Math.PI,osc=(f,t)=>Math.sin(tau*f*t),beat=kind===1?.5:.375;
 let prev=0;
 for(let j=0;j<n;j++){
  const t=j/rate,noise=Math.random()*2-1;prev+=.15*(noise-prev);
  let y=0;
  if(notes){
   const k=Math.floor(t/beat),a=t%beat,low=t%(beat*2);
   const f=440*2**((notes[k%8]-69)/12);
   y=(osc(f,a)+.28*osc(2.003*f,a))*.26*Math.exp(-a*7)*Math.min(1,a*110);
   y+=.28*osc(440*2**((notes[(k>>2)%2*4]-93)/12),low)*Math.sin(Math.PI*low/(beat*2));
   if(kind!==1)y+=.32*osc(46+62*Math.exp(-low*32),low)*Math.exp(-low*14)+.13*noise*Math.exp(-a*44)*(k%2?1:.3);
  }else if(kind===5)y=prev*.8*(1-t/seconds)*(.5+Math.random());
  else if(kind===6)y=prev*Math.sin(Math.PI*t/seconds)**2;
  else{const b=kind===3?.13:kind===4?.18:1,k=Math.floor(t/b),a=t%b,f=kind===7?(k===3?1174:587):[784,988,1175,1568][k%4];
   if(kind===7||k<(kind===3?6:2))y=.42*osc(f,a)*Math.exp(-a*13)*Math.min(1,a*350)}
  v.setInt16(44+2*j,Math.max(-1,Math.min(1,y))*32000*Math.min(1,(seconds-t)*100),true);
 }
 return new File([bytes],name+'.wav',{type:'audio/wav'});
}
function poster(i,w=360,h=480){
 const [name,title,dark,mid,light]=covers[i],c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,w*.76,h);g.addColorStop(0,mid);g.addColorStop(.65,dark);g.addColorStop(1,mid);x.fillStyle=g;x.fillRect(0,0,w,h);
 x.lineWidth=w/360;x.strokeStyle=light;
 for(let j=0;j<7;j++){
  x.globalAlpha=.2+j*.03;x.beginPath();x.ellipse(i%2?0:w*.86,h*.29,w*(.45+j*.06),h*.58,-.65,0,Math.PI*2);x.stroke();
 }
 const r=x.createRadialGradient(w*.08,h*.78,0,w*.08,h*.78,h*.48);r.addColorStop(0,light+'94');r.addColorStop(1,light+'00');x.globalAlpha=.86;x.fillStyle=r;x.fillRect(0,0,w,h);
 x.fillStyle=light;
 for(let k=0;k<29;k++){
  const a=w*((k*.618+.08)%1),b=h*((k*.291+.18)%1),sz=(1+k%5)*w/300;
  if(b>.36*h&&b<.64*h)continue;
  x.beginPath();for(let l=0;l<8;l++){const rad=sz*(l%2?.22:1);x.lineTo(a+Math.cos(l*.7854)*rad,b+Math.sin(l*.7854)*rad)}x.fill();
 }
 x.textAlign='center';x.font='bold '+(w*.034)+'px Arial';x.fillText('D I V A S    A G E N C Y',w/2,h*.21);
 x.strokeRect(.055*w,.055*w,.89*w,.89*h);
 return c;
}
function imageFile(canvas,name){return new Promise((ok,no)=>canvas.toBlob(b=>b?ok(new File([b],name+'.png',{type:'image/png'})):no(Error('No se pudo crear la imagen.')),'image/png'))}
const seconds=s=>s.split(':').reduce((n,v)=>60*n+Number(v.replace(',','.')),0);
const timecode=sec=>{const t=Math.round(sec*1000);return [Math.floor(t/3600000),Math.floor(t/60000)%60,Math.floor(t/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')+','+String(t%1000).padStart(3,'0')};
function parseSubs(data){
 const cues=[];
 for(const part of data.replace(/^\uFEFF/,'').replace(/\r/g,'').split(/\n\s*\n/)){
  const lines=part.trim().split('\n'),i=lines.findIndex(s=>s.includes('-->'));if(i<0)continue;
  const span=lines[i].match(/^((?:\d+:)?\d{1,2}:\d\d[.,]\d{1,3})\s+-->\s+((?:\d+:)?\d{1,2}:\d\d[.,]\d{1,3})/);
  const text=lines.slice(i+1).join('\n').replace(/<[^>]*>/g,'').trim();
  if(!span||!text)throw Error('Hay una línea sin texto o con un tiempo incorrecto.');
  cues.push({text,start:seconds(span[1]),end:seconds(span[2])});
 }
 if(!cues.length)throw Error('Elige un archivo SRT o WebVTT con subtítulos y tiempos.');
 return cues;
}
window.createVideoStudio=function({dialog,V,M,$,esc,stamp,selected,total,refresh,seek,seekSelected,tool,closeTools,perform,stop,commitChange,addFiles,job,download,message,assetList,resetViewing,mobileUX,exportURL}){
 const q=s=>dialog.querySelector(s),phone=()=>mobileUX?.isMobile(),frame=$('dvBody');
 const choose=(key,values,current)=>Object.entries(values).map(([k,v])=>'<option value="'+k+'"'+(k===current?' selected':'')+'>'+v+'</option>').join('');
 const action=(kind,title,icon,attrs='')=>`<button type="button" data-vx="${kind}" ${attrs}>${icon?svg(icon):''}${title}</button>`;
 const iconBtn=(kind,title,icon)=>action(kind,'',icon,`aria-label="${title}" title="${title}"`);
 const heading=(title,hint='')=>'<h3>'+title+'</h3>'+(hint?'<p>'+hint+'</p>':'');
 const shelf=document.createElement('aside');shelf.id='vxShelf';shelf.setAttribute('aria-label','Biblioteca de edición');
 const rail=document.createElement('nav');rail.id='vxRail';rail.setAttribute('aria-label','Recursos de video');
 rail.innerHTML=Object.entries(sections).map(([key,[name]])=>`<button type="button" data-shelf="${key}" aria-controls="vxShelf" aria-label="${name}">${svg(key)}<span>${name}</span></button>`).join('');
 frame.prepend(rail,shelf);
 shelf.innerHTML=`<div class="vx-head"><h2></h2>${iconBtn('close','Cerrar biblioteca','close')}</div><div class="vx-content"></div>`;
 const body=shelf.querySelector('.vx-content');
 const inspector=q('.dv-inspector');
 const strip=document.createElement('div');strip.className='vx-adjust';
 strip.innerHTML=[['clip','Cortar'],['transform','Ajustar'],['cutout','Recorte'],['color','Color'],['text','Texto'],['audio','Audio'],['layers','Capas'],['help','Atajos']].map(([key,label])=>`<button data-dv="${key==='cutout'?'cutout':'tool'}" data-tool="${key}" title="${key==='cutout'?'Quitar fondo':label}">${key==='cutout'?'Fondo':label}</button>`).join('');
 inspector.prepend(strip);
 inspector.querySelector('[data-dv=resetColor]').remove();
 $('dvVolumeLabel').insertAdjacentHTML('afterend',action('detach','Separar audio del clip','audio','id="vxDetach" hidden'));
 $('dvZoom').min=2;$('dvZoom').step=1;
 inspector.querySelector('[data-content=color]').insertAdjacentHTML('beforeend',`<label>Matiz<input type="range" id="vxHue" min="-180" max="180"></label><label>Desenfoque<input type="range" id="vxBlur" min="0" max="15" step=".5"></label>${action('colorReset','Restablecer color')}`);
 inspector.querySelector('[data-content=transform]').insertAdjacentHTML('beforeend',`<label>Modo de mezcla<select id="vxBlend">${choose('blend',{'source-over':'Normal',screen:'Trama',multiply:'Multiplicar',overlay:'Superposición',lighten:'Aclarar',darken:'Oscurecer',difference:'Diferencia','soft-light':'Luz suave'})}</select></label>${action('mirror','Reflejar horizontalmente')}`);
 $('dvTransition').innerHTML=choose('transition',transitions);
 q('.dv-mobile-previewbar').insertAdjacentHTML('afterbegin',action('explore','Recursos','elements','id="dvExplore"'));
 q('.dv-timeline-head h2').insertAdjacentHTML('afterend',`<div class="vx-timeline-tools">${iconBtn('split','Cortar en el punto actual','cut')}${iconBtn('duplicate','Duplicar selección','copy')}${iconBtn('remove','Eliminar selección','remove')}${action('mute','Silenciar')}${action('inspect','Ajustes','settings')}${iconBtn('fit','Ajustar toda la línea de tiempo','fit')}</div>`);
 q('.dv-timeline-guide').textContent='Arrastra los extremos de un clip para recortarlo.';
 q('.dv-brand small').textContent='Editor de videos';
 q('.dv-top-actions [data-dv=library]')?.setAttribute('title','Abrir mis videos');
 const file=document.createElement('input');file.id='vxSubs';file.type='file';file.hidden=true;file.accept='.srt,.vtt';dialog.append(file);
 const activeMedia=()=>['video','image'].includes(selected()?.kind);
 let section='media',listOpen=true,previewAudio,previewUrl,recording,asr,focusedCue='',search='',shelfVersion='',previewKey='';
 let editingCue=false;
 const iconCache=new Map();
 const thumb=i=>{if(!iconCache.has(i))iconCache.set(i,poster(i,200,252).toDataURL('image/jpeg',.9));return iconCache.get(i)};
 const enabled=()=>!dialog.hidden&&!V.busy&&!V.exporting&&!V.keyDraft&&V.project;
 const setFlag=()=>{dialog.dataset.shelf=listOpen?'open':'closed';rail.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(listOpen&&b.dataset.shelf===section)));};
 function close(){listOpen=false;setFlag();pauseSample();endVoice(true);cancelASR()}
 function home(){section='media';search='';listOpen=!phone()&&(innerWidth>=1140||dialog.dataset.inspector!=='open');setFlag();sync(true)}
 function leave(){pauseSample();endVoice(true);cancelASR();if(phone())close();shelfVersion='';focusedCue=''}
 function inspect(name){
  strip.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===name)));
  if(name&&(phone()||innerWidth<1140||name==='cutout'))close();
 }
 function open(name){
  if(!enabled()){if(V.keyDraft)message('Termina el recorte antes de cambiar de herramienta.',true);return}
  if(section!==name){pauseSample();endVoice(true);cancelASR();search='';focusedCue='';body.scrollTop=0}
  if((innerWidth<1140||phone())&&dialog.dataset.inspector==='open')closeTools();
  section=name;listOpen=true;setFlag();sync(true);
  rail.querySelector('[data-shelf="'+name+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function media(){
  const items=assetList();
  return `<div class="vx-row"><button class="dv-primary" data-dv="media">${svg('upload')} Importar</button><button data-dv="overlay">${svg('layers')} Capa</button></div>
  <div class="vx-row"><button data-dv="library">${svg('folder')} Mis videos</button><button data-dv="new">${svg('add')} Nuevo</button></div>
  ${items.length?heading('En este video','Toca una miniatura para reutilizar el archivo.')+`<div class="vx-grid">${items.map(a=>`<article class="vx-asset" draggable="true" data-asset="${a.id}"><button data-vx="reuse" data-key="${a.id}" title="${esc(a.name)}">${a.thumb?`<img src="${esc(a.thumb)}" alt="">`:svg('audio')}<small>${esc(a.name)}</small></button>${a.kind!=='audio'?action('over','Capa','add','data-key="'+a.id+'"'):''}</article>`).join('')}</div>`:
   `<div class="vx-upload">${svg('media')}<b>¿Cómo empiezo?</b><p><strong>Importar</strong> añade una foto o video al final.</p><p><strong>Capa</strong> coloca un logo o imagen encima del video.</p></div>`}
  ${dialog.dataset.canCapture==='true'?'<button data-dv="animateFlyer">Animar mi flyer abierto</button>':''}
  <details class="backups"><summary>Copias de seguridad</summary><p>Para seguir en otro dispositivo, descarga una copia y elige Restaurar allí.</p><div class="vx-row"><button data-dv="backup">Respaldar</button><button data-dv="restore">Restaurar</button></div></details>
  <p>Tus videos se guardan en este navegador.</p>`;
 }

 function captionBody(p,script){
  const list=p.captions||[];
  const line=(c,i)=>`<article class="vx-cue" data-cue="${c.id}">
   <div class="vx-row">${action('jump',stamp(c.start),'play') }<span>${i+1}</span>${iconBtn('dropCue','Quitar subtítulo '+(i+1),'remove')}</div>
   ${script?'':`<div class="vx-row"><label>Inicio (s)<input data-field="start" type="number" min="0" step=".01" value="${c.start}"></label><label>Fin (s)<input data-field="end" type="number" min=".01" step=".01" value="${c.end}"></label></div>`}
   <textarea aria-label="Subtítulo ${i+1}" rows="2" data-field="text" maxlength="360">${esc(c.text)}</textarea>
   ${script?action('cutCue','Cortar este fragmento','cut'):''}</article>`;
  return (script?`${heading('Voz a texto','Selecciona un clip o una pista de voz. La transcripción se procesa en tu dispositivo. La primera vez descarga el modelo Whisper desde Hugging Face y el lector desde jsDelivr.')}
    ${action(asr?'stopASR':'transcribe',asr?'Cancelar análisis':'Transcribir en español','mic','class="dv-primary"')}
    <p id="vxSpeechState" role="status">${asr?'Procesando…':'Elige una grabación con voz clara y revisa cada frase.'}</p>`:
    `${action('newCue','Añadir en el cabezal','add','class="dv-primary"')}${action('switchScript','Subtítulos automáticos','mic')}
    <div class="vx-row"><label>Estilo<select data-set="subtitleStyle">${choose('',{classic:'Blanco',box:'Fondo negro',pink:'Divas',gold:'Dorado'},p.subtitleStyle)}</select></label><label>Altura<select data-set="subtitleY">${choose('',{18:'Arriba',50:'Centro',81:'Abajo'},String(p.subtitleY))}</select></label></div>`)
    +`<div class="vx-row">${action('readSubs','Abrir SRT / VTT')}${action('saveSubs','Guardar SRT','',list.length?'':'disabled')}</div>
    ${heading(list.length?list.length+' frases':'Sin subtítulos',script?'Toca un tiempo para saltar al clip. Cortar elimina ese tramo de la secuencia y reajusta los tiempos.':'Edita el texto y los segundos. Aparecerá sobre tu video al exportar.')}
    ${list.map(line).join('')}`;
 }
 function choices(c,a){
  const key={filters:'filter',effects:'effect',transitions:'transition'}[section];
  const values={filters:looks,effects,transitions}[section];
  const time=c?.transitionTime||.5;
  return `<p>${activeMedia()?esc(c.name):'Selecciona una foto o un clip en la línea de tiempo.'}</p>
   ${section==='transitions'?`<label>Duración en segundos<input type="number" min=".1" max="2" step=".1" data-set="transitionTime" value="${time}"></label><p>Elige la escena que entra. Si es la primera, aparece sobre el fondo.</p>`:''}
   ${section==='effects'?`<label>Intensidad<input type="range" min="0" max="1" step=".05" data-set="strength" value="${c?.strength??.8}"></label>`:''}
   <input type="search" id="vxSearch" aria-label="Buscar en ${sections[section][0]}" placeholder="Buscar…" value="${esc(search)}">
   <div class="vx-grid">${Object.entries(values).map(([k,v])=>`<button class="vx-preset" data-key="${k}" data-vx="${key}" data-search="${v}" aria-pressed="${c?.[key]===k}" ${activeMedia()?'':'disabled'}><span class="vx-sample" data-effect="${k}"><img draggable="false" alt="" src="${esc(a?.thumb||'assets/portada/en-vivo-movil.webp')}"></span>${v}</button>`).join('')}</div>
   ${activeMedia()?action('applyAll','Aplicar a todas las escenas','','data-key="'+key+'"'):''}`;
 }
 function content(){
  const p=V.project,c=selected(),a=V.assets.get(c?.assetId);
  switch(section){
   case 'media':return media();
   case 'templates':return heading('Elige una portada','Toca un diseño para añadirlo al final. Después cambia el título.')+`<div class="vx-grid">${covers.map(([name,text,,,light,,font],i)=>`<button class="vx-preset" data-vx="poster" data-key="${i}"><span class="vx-poster"><img src="${thumb(i)}" alt=""><b style="font-family:${font};color:${light}">${text}</b></span>${name}</button>`).join('')}</div>`;
   case 'elements':return heading('Stickers','Toca una figura y muévela en la vista previa.')+`<div class="vx-stickers">${stickers.map((s,i)=>action('sticker',s,null,'data-key="'+i+'"')).join('')}</div>`+heading('Fondos')+`<div class="vx-grid">${covers.map(([n],i)=>`<button class="vx-preset" data-vx="backdrop" data-key="${i}"><img src="${thumb(i)}" alt="">${n}</button>`).join('')}</div>`;
   case 'text':return heading('Añadir texto','Los títulos se crean como capas editables.')+titles.map(([label,,style,font],i)=>`<button class="vx-title vx-${style}" data-vx="title" data-key="${i}" style="font-family:${font}">${label}</button>`).join('')+'<button data-dv="tool" data-tool="text">Editar selección</button>';
   case 'audio':return `<div class="vx-row"><button data-dv="audio" class="dv-primary">Música</button><button data-dv="audioTrack">Pista de audio</button></div>${c?.kind==='video'?action('detach','Separar audio del clip','audio'):''}${action('voice',recording?'Detener y añadir voz':'Grabar voz','mic') }<button data-dv="tool" data-tool="audio">Volumen y fundidos</button>
    ${heading('Sonidos Divas','Reproduce una muestra o pulsa + para añadirla como pista.')}
    <input type="search" id="vxSearch" aria-label="Buscar música" placeholder="Buscar música o efectos" value="${esc(search)}">
    ${sounds.map(([name,,d],i)=>`<div class="vx-sound" data-search="${name}">${action('listen',name,'play','data-key="'+i+'"')}<small>${d} s</small>${action('sound','','add','data-key="'+i+'" aria-label="Añadir '+name+'"')}</div>`).join('')}`;
   case 'captions':case 'script':return captionBody(p,section==='script');
   case 'filters':case 'effects':case 'transitions':return choices(c,a);
   case 'brand':return heading('Divas Agency','Inserta una marca sobre tu video. Las capas se guardan con tu proyecto.')+`<button class="vx-logo" data-vx="logo"><img src="assets/portada/divas.webp" alt="Divas Agency">Añadir logo</button>
   <button data-dv="overlay">Cargar mi propio logo</button>
   ${heading('Paleta Divas','Aplica un color al texto seleccionado o al fondo si no hay texto.')}
   <div class="vx-palette">${['#bb1458','#f985b7','#ffe0ee','#d5af73','#311724','#ffffff'].map(h=>`<button style="background:${h}" data-vx="brandColor" data-key="${h}" title="${h}" aria-label="Color ${h}"></button>`).join('')}</div>
   ${action('signature','Firma @divass_agency','text')}${action('live','Etiqueta EN VIVO','add')}
   ${heading('Formatos rápidos')}<div class="vx-row">${['9:16','1:1','16:9'].map(k=>action('ratio',k,null,'data-key="'+k+'"')).join('')}</div>`;
  }
 }
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function filterBody(){for(const item of body.querySelectorAll('[data-search]'))item.hidden=!norm(item.dataset.search).includes(norm(search))}
 let filters;
 import(new URL('./divas-video-render.mjs?v=59',exportURL).href)
  .then(m=>{filters=m.looks;if(section==='filters'&&listOpen&&V.project)sync(true)}).catch(()=>{});
 function sync(force=false){
  const p=V.project;if(!p)return;
  const c=selected();
  if(!phone()&&c&&innerWidth<1140&&dialog.dataset.inspector==='open')close();
  for(const b of strip.children){
   const k=b.dataset.tool;
   b.disabled=!['layers','help','audio','text'].includes(k)&&(!c||['color','cutout'].includes(k)&&!activeMedia()||k==='transform'&&c.kind==='audio');
  }
  for(const [name,key] of [['vxBlend','blend'],['vxHue','hue'],['vxBlur','blur']])$(name).value=c?.[key]??(key==='blend'?'source-over':0);
  q('[data-vx=mirror]').setAttribute('aria-pressed',String(!!c?.mirror));
  const mute=q('.vx-timeline-tools [data-vx=mute]');mute.hidden=!['audio','video'].includes(c?.kind);mute.textContent=c?.volume===0?'Activar audio':'Silenciar';
  for(const b of q('.vx-timeline-tools').children)b.disabled=!['fit','inspect'].includes(b.dataset.vx)&&(!c||!!c.locked);
  $('vxDetach').hidden=c?.kind!=='video';
  $('vxDetach').disabled=!!c?.locked;
  const rows=$('dvLayers');
  for(const track of p.audio)waveform(track,rows.querySelector('.dv-layer-bar[data-id="'+track.id+'"]'));
  for(const b of rows.querySelectorAll('button.dv-scene')){
   const thumb=b.querySelector('img')?.getAttribute('src');
   if(thumb?.startsWith('data:image/jpeg;base64,'))b.style.backgroundImage='linear-gradient(#12061529,#12061588), url("'+thumb+'")';
  }
  if(p.captions?.length){
   const tr=document.createElement('div');tr.className='dv-layer-track vx-caption-track';
   tr.innerHTML='<div class="dv-track-label"><span>Subtítulos</span></div><div class="dv-track-lane">'+p.captions.map(cue=>`<button data-vx="jump" data-cue="${cue.id}" title="${esc(cue.text)}" style="left:${cue.start*V.zoom}px;width:${Math.max(4,(cue.end-cue.start)*V.zoom)}px">${esc(cue.text)}</button>`).join('')+'</div>';
   rows.querySelector('.vx-caption-track')?.remove();rows.prepend(tr);
  }
  if(!listOpen)return;
  const key=[p.id,V.revision,V.selected,section,!!asr,!!recording].join('|');
  if(editingCue&&!force){shelfVersion=key;return}
  if(!force&&key===shelfVersion)return;
  shelfVersion=key;shelf.querySelector('h2').textContent=sections[section][0];
  const scroll=body.scrollTop;body.innerHTML=content();filterBody();body.scrollTop=scroll;
  if(section==='transitions')for(const b of body.querySelectorAll('.vx-sample'))b.style.setProperty('--vx-before','url('+thumb(5)+')');
  if(section==='filters'&&filters)for(const b of body.querySelectorAll('[data-key].vx-preset'))b.querySelector('img').style.filter=filters[b.dataset.key];
  if(focusedCue)body.querySelector('[data-cue="'+focusedCue+'"]')?.classList.add('vx-active');
 }
 // Una pista separada comparte el archivo de origen y conserva el recorte y la velocidad.
 async function detachAudio(){
  const c=visual(),p=V.project;
  if(c.kind!=='video')throw Error('Selecciona un clip de video.');
  if(p.audio.length>=M.LIMITS.audio)throw Error('Ya hay cuatro pistas. Elimina una antes de separar el sonido.');
  const row=M.rows(p).find(r=>r.scene.id===c.id),a=V.assets.get(c.assetId);
  stop();
  await job(async()=>{
   const {Input,ALL_FORMATS,BlobSource}=await import(new URL('vendor/mediabunny/mediabunny.min.mjs',exportURL).href);
   const input=new Input({formats:ALL_FORMATS,source:new BlobSource(a.blob)});
   try{if(!await input.getPrimaryAudioTrack())throw Error('El clip seleccionado no tiene una pista de sonido.')}
   finally{input.dispose()}
   if(V.project!==p||dialog.hidden)return;
   const item=Object.assign(M.audioLayer(a,row.start),{name:'Audio · '+a.name,in:c.in,out:c.out,volume:c.volume||1,rate:c.rate,fadeIn:c.fadeIn,fadeOut:c.fadeOut});
   if(!commitChange(()=>{p.audio.push(item);c.volume=0}))return;
   V.selected=item.id;resetViewing();refresh();tool('audio',true,true);await seekSelected();
   message('Audio separado. El video quedó silenciado y puedes mover la nueva pista.');
  });
 }
 const peaks=new WeakMap();
 function waveform(track,b){
  const file=V.assets.get(track.assetId);
  if(!b||!file||file.duration>180||!window.OfflineAudioContext)return;
  if(!peaks.has(file))peaks.set(file,(async()=>{
   const buffer=await new OfflineAudioContext(1,1,16000).decodeAudioData(await file.blob.arrayBuffer());
   const out=new Float32Array(Math.ceil(buffer.length/160));
   for(let k=0;k<buffer.numberOfChannels;k++){
    const data=buffer.getChannelData(k);
    for(let j=0;j<data.length;j++){const i=Math.floor(j/160);out[i]=Math.max(out[i],Math.abs(data[j]))}
   }
   return out;
  })().catch(()=>null));
  peaks.get(file).then(data=>{
   if(!data||!b.isConnected||b.querySelector('canvas'))return;
   const w=Math.ceil(Math.min(2048,Math.max(24,M.duration(track)*V.zoom)));
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=24;canvas.setAttribute('aria-hidden','true');
   const ctx=canvas.getContext('2d');ctx.fillStyle='#1a998e';
   const at=x=>Math.floor((track.in+x/w*(track.out-track.in))*100);
   for(let x=0;x<w;x+=2){
    let v=0;for(let j=at(x);j<Math.max(at(x)+1,at(x+2));j++)v=Math.max(v,data[j]||0);
    const h=Math.max(1,Math.round(Math.sqrt(v)*23));ctx.fillRect(x,12-h/2,1,h);
   }
   b.prepend(canvas);
  });
 }
 const setTime=async t=>{stop();V.time=Math.min(Math.max(0,t),total());await seek()};
 async function change(fn,group){
  stop();if(!commitChange(fn,group))return false;
  await seek();return true;
 }
 function visual(){
  const c=selected();if(!c||!activeMedia())throw Error('Selecciona una foto o un video.');
  if(c.locked)throw Error('Desbloquea primero la capa.');
  return c;
 }
 async function style(key,value){
  const c=visual();
  if(await change(()=>{c[key]=value},key+c.id)){
   const row=M.rows(V.project).find(r=>r.scene.id===c.id);
   if(row&&(key==='transition'||key==='transitionTime'))await setTime(row.start+Math.min(.16,(selected().transitionTime||.5)*.4,M.duration(c)*.25));
   else if(row&&(V.time<row.start||V.time>=row.end))await seekSelected();
  }
 }
 function pauseSample(){
  if(previewAudio){previewAudio.pause();previewAudio=null}
  if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;previewKey='';
  for(const b of body.querySelectorAll('[data-vx=listen]')){b.setAttribute('aria-pressed','false');b.querySelector('svg').outerHTML=svg('play')}
 }
 async function listen(k,b){
  const same=previewKey===k;pauseSample();if(same)return;stop();previewKey=k;
  previewUrl=URL.createObjectURL(wave(+k));previewAudio=new Audio(previewUrl);previewAudio.onended=pauseSample;
  b.querySelector('svg').outerHTML=svg('pause');b.setAttribute('aria-pressed','true');
  try{await previewAudio.play()}catch{pauseSample();message('No se pudo reproducir la muestra.',true)}
 }
 function endVoice(cancel=false){
  if(!recording)return;
  const r=recording;recording=null;r.cancel=cancel;clearTimeout(r.timer);
  if(r.rec?.state==='recording')r.rec.stop();r.stream?.getTracks().forEach(t=>t.stop());
 }
 async function voice(){
  if(recording){endVoice();sync(true);return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Tu navegador no permite grabar voz aquí.');
  stop();pauseSample();const r={id:V.project.id,owner:V.owner,at:V.time};recording=r;
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(recording!==r||!enabled()){stream.getTracks().forEach(t=>t.stop());if(recording===r)endVoice(true);return}
   r.stream=stream;const rec=new MediaRecorder(stream),parts=[];r.rec=rec;
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   rec.onstop=()=>{if(r.cancel||!enabled()||r.owner!==V.owner||r.id!==V.project.id)return;V.time=r.at;const type=rec.mimeType.split(';')[0];job(()=>addFiles([new File(parts,'Mi voz.'+type.split('/')[1],{type})],'track'))};
   rec.start();r.timer=setTimeout(()=>{if(recording===r){endVoice();sync(true)}},Math.min(30,M.LIMITS.seconds-V.time)*1000);sync(true);message('Grabando voz. Pulsa Detener para terminar. Máximo 30 segundos.');
  }catch(e){endVoice(true);sync(true);throw Error('No se pudo acceder al micrófono. Revisa el permiso del navegador.')}
 }
 async function addText(i,override){
  const [,name,style,font,motion,size,color]=titles[i],t=M.textLayer(Math.min(179.7,V.time));
  Object.assign(t,{title:override||name,titleStyle:style,titleFont:font,titleMotion:motion,titleSize:size,titleColor:color,name:override||name});
  t.duration=Math.min(5,Math.max(.25,(total()||5)-t.start),180-t.start);
  if(override){t.transform.y=override.startsWith('@')?.87:.13;t.titleSize=5;t.duration=Math.max(t.duration,total()-t.start)}
  if(await insert(t,'layers')===false)return;tool('text');$('dvTitle').focus();$('dvTitle').select();
 }
 async function insert(item,key){
  stop();if(!commitChange(()=>V.project[key].push(item)))return false;
  V.selected=item.id;resetViewing();refresh();await seekSelected();if(phone())close();else tool(item.kind==='text'?'text':item.kind==='audio'?'audio':'clip',true,true);
 }
 async function reuse(id,asLayer){
  const a=V.assets.get(id);if(!a)throw Error('Vuelve a importar el recurso.');
  const key=a.kind==='audio'?'audio':asLayer?'layers':'scenes',c=key==='audio'?M.audioLayer(a,V.time):asLayer?M.layer(a,V.time):M.scene(a);
  if(a.kind==='video'||a.kind==='audio')c.out=Math.min(a.duration,180-(c.start||0));
  c.transition='cut';await insert(c,key);
 }
 async function addPoster(i,withTitle){
  const p=V.project,[w,h]=M.formats[p.ratio];
  if(phone())close();
  await job(async()=>{
   const file=await imageFile(poster(i,w,h),covers[i][0]);
   if(dialog.hidden||V.project!==p)return;
   await addFiles([file]);const c=selected();if(!c)return;
   if(withTitle){
    const [,text,,,color,style,font]=covers[i];
    commitChange(()=>Object.assign(c,{title:text,titleStyle:style,titleColor:color,titleFont:font,titleMotion:'rise',titleSize:Math.min(10,125/text.length),titlePosition:'center',motion:'zoom',effect:'glitter',strength:.42}));
    tool('text');$('dvTitle').focus();$('dvTitle').select();
   }
   await seekSelected();
  });
 }
 async function stampLayer(type,k){
  const p=V.project,end=total();
  if(phone())close();
  await job(async()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');
  if(type==='logo'){
   const logo=new Image();logo.src='assets/portada/divas.webp';await logo.decode();
   const h=512*logo.height/logo.width;ctx.drawImage(logo,0,(512-h)/2,512,h);
  }else{ctx.font='365px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(stickers[k],256,270)}
  const f=await imageFile(canvas,type==='logo'?'Divas Agency':'Sticker '+(k+1));if(dialog.hidden||p!==V.project)return;
  await addFiles([f],'layer');const c=selected();
  commitChange(()=>{
   c.transform.scale=type==='logo'?.28:.23;
   if(type==='logo'){c.transform.x=.79;c.transform.y=.15}
   if(end>c.start)c.duration=Math.max(.25,Math.min(type==='logo'?end:5,end-c.start));
   c.animation.end={...c.transform};
  });
  if(!phone())tool('transform',true,true);
  await seekSelected();
  });
 }

 // El proceso de voz no tiene acceso al DOM del editor, la sesión ni a sus archivos.
 function cancelASR(){
  if(!asr)return;
  clearTimeout(asr.timer);asr.port?.close();asr.frame?.remove();asr=null;shelfVersion='';
 }
 async function transcribe(){
  const c=selected(),p=V.project;
  if(!['video','audio'].includes(c?.kind))throw Error('Selecciona en la línea de tiempo un video o una pista con voz.');
  const row=[...M.rows(p),...M.audioRows(p)].find(r=>r.scene.id===c.id),asset=V.assets.get(c.assetId);
  if(!row||!asset)throw Error('Abre de nuevo el clip.');
  if(asset.duration>300)throw Error('Para transcribir, utiliza un archivo original de hasta 5 minutos.');
  if(asr)return;
  stop();const info={revision:V.revision,id:p.id};asr=info;sync(true);
  const fail=()=>{if(asr===info){cancelASR();sync(true);message('No se pudo leer la voz o descargar el modelo. Puedes abrir un SRT o añadir las frases a mano.',true)}};
  try{
   const audio=await new OfflineAudioContext(1,1,16000).decodeAudioData(await asset.blob.arrayBuffer());
   if(asr!==info)return;
   const first=Math.round(c.in*16000),last=Math.min(audio.length,Math.round(c.out*16000));
   const data=new Float32Array(last-first);
   for(let i=0;i<audio.numberOfChannels;i++){
    const samples=audio.getChannelData(i);
    for(let j=0;j<data.length;j++)data[j]+=samples[first+j]/audio.numberOfChannels;
   }
   const frame=document.createElement('iframe');info.frame=frame;frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
   const channel=new MessageChannel();info.port=channel.port1;
   info.timer=setTimeout(fail,300000);
   channel.port1.onmessage=async e=>{
    if(asr!==info)return;
    if(e.data==='loaded'){const status=$('vxSpeechState');if(status)status.textContent='Escuchando el clip…';return}
    if(!Array.isArray(e.data))return fail();
    cancelASR();sync(true);
    if(!enabled()||V.revision!==info.revision||V.project.id!==info.id){message('El proyecto cambió. Vuelve a transcribir el clip.',true);return}
    const time=t=>Math.min(row.end,row.start+Math.max(0,Number(t))/M.rate(c));
    const lines=e.data.slice(0,600).map(s=>({id:M.uid(),text:String(s?.text||'').trim(),start:time(s?.timestamp?.[0]??0),end:time(s?.timestamp?.[1]??dataLength)})).filter(s=>s.text&&s.end>s.start);
    if(!lines.length){message('No detecté voz clara en este tramo.',true);return}
    const current=V.project,keep=current.captions.filter(t=>t.end<=row.start||t.start>=row.end);
    if(keep.length<current.captions.length&&!confirm('¿Reemplazar los subtítulos de este tramo por la transcripción?'))return;
    if(await change(()=>current.captions=keep.concat(lines)))open('captions');
   };
   const dataLength=data.length/16000;
   frame.onload=()=>{if(asr===info)frame.contentWindow.postMessage(data,'*',[channel.port2,data.buffer])};
   frame.srcdoc=`<!doctype html><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; connect-src https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'none'"><script>
   addEventListener('message',async e=>{
    const port=e.ports[0];if(!port||e.source!==parent)return;
    try{
     const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js');
     env.allowLocalModels=false;env.useBrowserCache=false;env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
     const engine=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{quantized:true});
     port.postMessage('loaded');
     const result=await engine(e.data,{language:'spanish',task:'transcribe',chunk_length_s:25,stride_length_s:4,return_timestamps:true});
     port.postMessage(result.chunks);
    }catch{port.postMessage('failed')}
   },{once:true});<\/script>`;
   document.body.append(frame);
  }catch{fail()}
 }
 async function cutCue(cue){
  const p=V.project;
  if(p.layers.length||p.audio.length||p.music)throw Error('Para mantener sincronizadas las capas, corta por frase antes de añadir música o superposiciones.');
  const row=M.timeline(p).find(r=>r.start<=cue.start&&r.end>=cue.end);
  if(!row||row.scene.kind!=='video'||row.scene.locked)throw Error('La frase debe quedar dentro de un solo clip de video desbloqueado.');
  const c=row.scene,left=cue.start-row.start,right=row.end-cue.end;
  if((left>0&&left<.25)||(right>0&&right<.25)||(!left&&!right&&p.scenes.length===1))throw Error('Ajusta los tiempos para conservar al menos 0,25 segundos en cada fragmento.');
  if(!confirm('¿Eliminar del video la frase «'+cue.text.slice(0,90)+'» y sus imágenes? Puedes deshacer el corte.'))return;
  const keep=[];
  if(left)keep.push({...c,out:M.sourceTime(c,left)});
  if(right)keep.push({...c,id:left?M.uid():c.id,in:M.sourceTime(c,cue.end-row.start),transition:'cut'});
  const at=t=>t<=cue.start?t:Math.max(cue.start,t-(cue.end-cue.start));
  const idx=p.scenes.indexOf(c);
  if(await change(()=>{
   p.scenes.splice(idx,1,...keep);
   p.captions=p.captions.filter(x=>x.id!==cue.id).map(t=>({...t,start:at(t.start),end:at(t.end)})).filter(t=>t.end-t.start>.01);
  })){
   V.selected=V.project.scenes[Math.min(idx,V.project.scenes.length-1)].id;refresh();await setTime(cue.start);
  }
 }
 async function act(b){
  const k=b.dataset.vx,key=b.dataset.key,p=V.project,c=selected();
  if(k==='close')return close();
  if(!enabled())return;
  if(k==='templates')return open('templates');
  if(k==='explore')return listOpen?close():open(section);
  if(k==='inspect')return c?tool(c.kind==='audio'?'audio':c.kind==='text'?'text':'clip'):open('media');
  if(['split','duplicate','remove'].includes(k))return perform(k,b);
  if(k==='mute'&&c&&!c.locked)return change(()=>c.volume=c.volume?0:1);
  if(k==='fit'){
   const zoom=$('dvZoom');zoom.value=Math.max(+zoom.min,Math.min(+zoom.max,Math.floor(($('dvTimelineScroll').clientWidth-96)/Math.max(8,total()))));zoom.dispatchEvent(new Event('input'));return;
  }
  if(k==='colorReset'){const item=visual();return change(()=>Object.assign(item,{filter:'none',hue:0,blur:0,adjust:{brightness:0,contrast:0,saturation:0}}))}
  if(k==='mirror')return style('mirror',!c?.mirror);
  if(['filter','effect','transition'].includes(k))return style(k,key);
  if(k==='applyAll'){
   const item=visual();
   if(!p.scenes.length)throw Error('Añade una escena a la secuencia.');
   return change(()=>p.scenes.filter(s=>!s.locked).forEach(s=>{
    s[key]=item[key];if(key==='effect')s.strength=item.strength;if(key==='transition')s.transitionTime=item.transitionTime;
   }));
  }
  if(k==='title')return addText(+key);
  if(k==='signature')return addText(1,'@divass_agency');
  if(k==='live')return addText(2,'EN VIVO');
  if(k==='logo'||k==='sticker')return stampLayer(k,+key);
  if(k==='brandColor'){
   if(c?.title&&c.locked)throw Error('Desbloquea la selección.');
   return change(()=>{if(c?.title)c.titleColor=key;else p.background=key});
  }
  if(k==='ratio')return change(()=>M.changeRatio(p,key,assetList()));
  if(k==='poster'||k==='backdrop')return addPoster(+key,k==='poster');
  if(k==='listen')return listen(key,b);
  if(k==='sound'){pauseSample();if(phone())close();return job(()=>addFiles([wave(+key)],'track'))}
  if(k==='voice')return voice();
  if(k==='detach')return detachAudio();
  if(k==='reuse'||k==='over')return reuse(key,k==='over');
  if(k==='switchScript')return open('script');
  if(k==='stopASR'){cancelASR();sync(true);return}
  if(k==='transcribe')return transcribe();
  if(k==='saveSubs'){
   const s=p.captions.map((t,i)=>[i+1,timecode(t.start)+' --> '+timecode(t.end),t.text].join('\r\n')).join('\r\n\r\n');
   return download(new Blob([s+'\r\n'],{type:'application/x-subrip;charset=utf-8'}),'Subtitulos.srt');
  }
  if(!total())throw Error('Añade una escena antes de subtitular.');
  if(k==='readSubs'){file.click();return}
  if(k==='newCue'){
   const start=Math.min(Math.round(V.time*1000)/1000,Math.max(0,total()-.25)),id=M.uid();
   focusedCue=id;
   if(await change(()=>p.captions.push({id,start,end:Math.min(start+2,total()),text:'Nuevo subtítulo'}))){
    const field=body.querySelector('.vx-active textarea');field?.focus();field?.select();
   }
   return;
  }
  const id=b.closest('[data-cue]')?.dataset.cue,t=p.captions.find(a=>a.id===id);if(!t)return;
  if(k==='dropCue')return change(()=>p.captions=p.captions.filter(a=>a.id!==id));
  if(k==='cutCue')return cutCue(t);
  if(k==='jump'){
   focusedCue=id;await setTime(t.start);
   if(!listOpen||!['captions','script'].includes(section))open('captions');else sync(true);
   body.querySelector('.vx-active')?.scrollIntoView({block:'nearest'});
  }
 }
 const fail=e=>message(e.message||'No se pudo completar la edición.',true);
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.shelf)return open(b.dataset.shelf);
  if(b.dataset.vx){act(b).catch(fail);return}
  if(b.dataset.dv==='library'||(phone()&&(shelf.contains(b)||b.dataset.dv==='mTool')))close();
 });
 body.addEventListener('input',e=>{if(e.target.id==='vxSearch'){search=e.target.value;filterBody()}});
 dialog.addEventListener('change',e=>{
  const field=e.target,{set,field:prop}=field.dataset;if(!enabled())return;
  const p=V.project;
  if(set==='subtitleStyle'||set==='subtitleY')change(()=>p[set]=field.value).catch(fail);
  if(set==='strength'||set==='transitionTime')style(set,+field.value).catch(fail);
  if(field.id==='vxHue'||field.id==='vxBlur')style(field.id==='vxHue'?'hue':'blur',+field.value).catch(fail);
  if(field.id==='vxBlend')style('blend',field.value).catch(fail);
  if(prop){
   const cue=p.captions.find(t=>t.id===field.closest('[data-cue]').dataset.cue);if(!cue)return;
   const value=prop==='text'?field.value.trim():Number(field.value);
   if(!field.value.trim()||prop==='start'&&(value<0||value>=cue.end)||prop==='end'&&(value<=cue.start||value>total()+.001)){
    field.value=cue[prop];message('Revisa el texto y los tiempos de la frase.',true);return;
   }
   focusedCue=cue.id;
   editingCue=true;
   try{change(()=>cue[prop]=value).catch(fail)}finally{editingCue=false}
   const row=field.closest('[data-cue]');
   if(prop==='start')row.querySelector('[data-vx=jump]').innerHTML=svg('play')+stamp(value);
   if(prop==='text')field.value=value;
  }
 });
 file.addEventListener('change',async()=>{
  const f=file.files[0],p=V.project;file.value='';if(!f||!enabled())return;
  try{
   if(f.size>1024*1024)throw Error('Usa un archivo de subtítulos de hasta 1 MB.');
   const list=parseSubs(await f.text());if(!enabled()||p!==V.project)return;
   if(list.some(x=>x.end>total()+.001||x.end<=x.start||x.text.length>360))throw Error('Revisa que las frases no superen la duración del proyecto ni los 360 caracteres.');
   if(p.captions.length&&!confirm('¿Reemplazar los subtítulos actuales?'))return;
   if(await change(()=>p.captions=list))message('Subtítulos importados. Puedes editar cada frase.');
  }catch(e){fail(e)}
 });
 const dragType='application/x-divas-clip';
 body.addEventListener('dragstart',e=>{const asset=e.target.closest('[data-asset]');if(asset)e.dataTransfer.setData(dragType,asset.dataset.asset)});
 for(const zone of [q('.dv-preview-wrap'),$('dvTimeline')]){
  zone.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes(dragType))e.preventDefault()});
  zone.addEventListener('drop',e=>{const id=e.dataTransfer.getData(dragType);if(!id||!enabled())return;e.preventDefault();reuse(id,zone!==$('dvTimeline')).catch(fail)});
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseSample();if(recording){endVoice(true);if(enabled())sync(true)}}});
 return {home,leave,inspect,sync,busy(on){rail.inert=on;shelf.inert=on;if(on)pauseSample()}};
};
})();
