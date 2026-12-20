/* Divas Video: browser-local editing, real media export, isolated from flyer state. */
(function(){
 'use strict';
 const M=window.DivasVideoModel;if(!M)return;
 const MOBILE_QUERY=window.DivasVideoMobile?.query||'(max-width:760px)';
 const exportURL=new URL('./divas-video-export.mjs?v=59',document.currentScript.src).href;
 const renderURL=new URL('./divas-video-render.mjs?v=59',document.currentScript.src).href;
 const scrubURL=new URL('./divas-video-scrub.mjs?v=47',document.currentScript.src).href;
 let studio,exportModule,renderer,mobileUX,route,entryFocus,entryLabel,scrubModule,scrubEngine,queuedSeek,seekFlight;
 let pausedFrames=new Map();
 let renderModule=import(renderURL);
 const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const V={bridge:null,project:null,assets:new Map(),players:new Map(),owner:null,epoch:0,selected:null,history:[],future:[],lastEdit:null,picking:false,original:false,isolate:false,endPose:false,zoom:32,time:0,playing:false,starting:false,playback:0,raf:0,clock:0,start:0,active:null,busy:false,exporting:false,cancelled:false,dirty:false,revision:0,savedVersion:0,saveTask:null,timer:0,ctx:null,master:null,destination:null,monitor:null,sources:new Map(),wake:null,operation:0,keyDraft:null,compare:'after',compareSplit:.5,cutoutActive:false};
 let dbPromise,projectChannel;
 try{projectChannel=new BroadcastChannel('divas-video-projects');projectChannel.onmessage=e=>{if(e.data?.owner===owner())V.bridge?.projectsChanged?.();};}catch{}
 function projectsChanged(){V.bridge?.projectsChanged?.();try{projectChannel?.postMessage({owner:owner()});}catch{}}
 // Summaries never load media blobs or initialize the editor. Query only this account's keys.
 async function summaries(){
  const expected=owner(),d=await db(),prefix=expected+':';
  const records=await new Promise((resolve,reject)=>{const r=d.transaction('summaries').objectStore('summaries').getAll(IDBKeyRange.bound(prefix,prefix+'\uffff'));r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  if(expected!==owner())throw Error('La cuenta cambió. Actualiza Mis proyectos.');
  return records.filter(p=>p.owner===expected);
 }
 const id='divasVideoDialog',selected=()=>[...V.project?.scenes||[],...V.project?.layers||[],...V.project?.audio||[]].find(c=>c.id===V.selected),total=()=>V.project?M.total(V.project):0;
 const owner=()=>String(V.bridge?.session()?.owner||'local');
 const guard=epoch=>{if(epoch!==V.epoch||V.owner!==owner())throw Error('La cuenta cambió. Abre nuevamente tus videos.');};
 const stamp=s=>{const t=Math.max(0,s);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t%1*10);};
 const preciseTime=s=>{const t=Math.round(Math.max(0,s)*100);return Math.floor(t/6000)+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0');};
 const usedIds=M.usedIds;
 function assetList(p=V.project){const ids=usedIds(p);return [...V.assets.values()].filter(a=>ids.has(a.id));}
 function message(text,error=false){$('dvMessage').textContent=text;$('dvMessage').classList.toggle('dv-error',error);mobileUX?.notify(error);}
 function size(exporting=false){const [w,h]=M.formats[V.project.ratio],edge=exporting?V.project.quality:V.playing?360:matchMedia(MOBILE_QUERY).matches?540:720;const f=edge/Math.min(w,h);return {w:Math.round(w*f/2)*2,h:Math.round(h*f/2)*2};}
 function makeUI(){
  if($(id))return;
  const dialog=document.createElement('main');dialog.hidden=true;dialog.tabIndex=-1;dialog.id=id;dialog.className='dv-shell';dialog.dataset.panel='preview';dialog.setAttribute('aria-label','Divas Video');
  dialog.innerHTML=`<div class="dv-layout">
   <header class="dv-topbar"><div class="dv-brand"><strong>Divas <span>Video</span></strong><small>Estudio de vídeo</small></div><label class="dv-name"><input id="dvName" aria-label="Nombre del video" maxlength="80" value="Mi video Divas"></label><button class="dv-close" data-dv="close" aria-label="Volver">←</button><div class="dv-top-actions"><button data-dv="undo" aria-label="Deshacer" title="Deshacer · Ctrl Z">↶</button><button data-dv="redo" aria-label="Rehacer" title="Rehacer · Ctrl Shift Z">↷</button><button data-dv="library">Mis videos</button><button data-dv="save">Guardar</button><span class="dv-save-status" id="dvSaveStatus" role="status">En este dispositivo</span><button class="dv-primary" data-dv="export" id="dvExport">Exportar</button></div></header>
   <div class="dv-progress" id="dvProgress" hidden><span id="dvProgressText">Preparando…</span><progress id="dvProgressBar" max="100" value="0"></progress><button data-dv="cancel">Cancelar</button></div>
   <div class="dv-quickbar"><button class="dv-cutout-entry" data-dv="cutout">✦ Quitar fondo</button><button data-dv="overlay">+ Capa</button><button data-dv="addText">T Texto</button><button data-dv="layers">☷ Capas</button><button data-dv="animateFlyer">✧ Animar flyer</button></div>
   <div class="dv-targetbar"><label for="dvTarget">Editando</label><select id="dvTarget" aria-label="Elemento que estás editando"></select><span id="dvTargetStatus"></span><button data-dv="toLayer" id="dvToLayer" title="Mostrar este clip al mismo tiempo que los demás" hidden>Superponer</button><button data-dv="toSequence" id="dvToSequence" title="Reproducir este elemento como un clip de la secuencia" hidden>En secuencia</button><button data-dv="endCutout" id="dvCutoutDone" aria-label="Volver a las herramientas" hidden>Listo</button><button data-dv="reveal" id="dvReveal" hidden>Ver esta capa</button></div>
   <div class="dv-body" id="dvBody"><div class="dv-stage"><div class="dv-stage-head"><label>Formato <select id="dvRatio"><option value="auto">Según el primer archivo</option><option value="9:16">9:16 · Reel</option><option value="1:1">1:1</option><option value="16:9">16:9</option></select></label><small id="dvDimensions"></small><button data-dv="cleanPreview" aria-pressed="false" title="Ocultar controles de selección">Vista limpia</button></div><div id="dvMediaTools" class="dv-media-tools" role="group" aria-label="Encuadrar la selección" hidden><span>Encuadre</span><button data-dv="frame" data-fit="contain" title="Mostrar toda la imagen, sin cortar">Completa</button><button data-dv="frame" data-fit="cover" title="Cubrir el lienzo recortando los bordes, sin estirar">Llenar</button><button data-dv="frame" data-fit="adaptive" title="Imagen completa con una copia suave de fondo">Adaptar</button><button data-dv="asBackground" id="dvAsBackground" title="Poner esta foto detrás y durante todo el vídeo">Usar como fondo</button><button data-dv="openTransform" title="Mover, cambiar tamaño y girar">Mover</button></div><div id="dvCompareBar" class="dv-compare-bar" hidden><div class="dv-compare-modes" role="group" aria-label="Comparación del recorte"><button data-dv="compareBefore" aria-pressed="false">Antes</button><button data-dv="compareAfter" aria-pressed="true">Después</button><button data-dv="compareSplit" aria-pressed="false">Comparar</button><button data-dv="isolate" aria-pressed="false">Transparencia</button></div><div class="dv-compare-confirm" id="dvKeyConfirm" hidden><span>Vista previa · sin aplicar</span><button data-dv="cancelKey">Cancelar</button><button class="dv-primary" data-dv="confirmKey">Confirmar recorte</button></div></div><div class="dv-preview-wrap"><div class="dv-compare-labels" id="dvCompareLabels" hidden><span>Antes</span><span>Después</span></div><canvas id="dvCanvas" tabindex="0" width="360" height="640" aria-label="Vista previa del video"></canvas><input id="dvCompareSplit" class="dv-compare-slider" type="range" min="2" max="98" value="50" aria-label="División antes y después" hidden><div class="dv-pick-banner" id="dvPickBanner" hidden>Toca el color que quieres quitar <button data-dv="cancelPick">Cancelar</button></div><div class="dv-empty" id="dvEmpty"><strong>Dale movimiento a tu idea</strong><p>Añade un clip, un flyer o un texto. Después combina tus capas.</p></div><div class="dv-canvas-tools" id="dvCanvasTools" hidden><button data-dv="lock" aria-label="Bloquear o desbloquear capa">♧</button><button data-dv="duplicate" aria-label="Duplicar elemento seleccionado" title="Duplicar · Ctrl D"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg></button><button data-dv="remove" aria-label="Eliminar elemento seleccionado" title="Eliminar · Supr / Retroceso">×</button></div></div><div class="dv-transport"><button data-dv="rewind" aria-label="Ir al inicio">↤</button><button data-dv="play" id="dvPlay" aria-label="Reproducir">▶</button><input id="dvSeek" type="range" min="0" max="5" step="0.01" value="0" aria-label="Posición en el video"><span class="dv-time" id="dvTime">0:00.0 / 0:00.0</span></div></div>
   <div class="dv-mobile-tabs" role="tablist" aria-label="Herramientas de video"><button role="tab" data-dv="panel" data-panel="preview" aria-selected="true">Lienzo</button><button role="tab" data-dv="panel" data-panel="scene" aria-selected="false">Editar capa</button><button role="tab" data-dv="panel" data-panel="audio" aria-selected="false">Audio</button></div>
   <aside class="dv-inspector" aria-label="Ajustes del video" data-tool="clip"><div class="dv-tool-tabs" role="tablist" aria-label="Ajustes de la capa"><button role="tab" data-dv="tool" data-tool="clip" aria-selected="true">Tiempo</button><button role="tab" data-dv="tool" data-tool="cutout" aria-selected="false">Fondo</button><button role="tab" data-dv="tool" data-tool="transform" aria-selected="false">Mover</button><button role="tab" data-dv="tool" data-tool="text" aria-selected="false">Texto</button><button role="tab" data-dv="tool" data-tool="color" aria-selected="false">Color</button><button role="tab" data-dv="tool" data-tool="audio" aria-selected="false">Audio</button><button role="tab" data-dv="tool" data-tool="layers" aria-selected="false">Capas</button></div>
   <div class="dv-scene-fields dv-fields"><div class="dv-selected-heading"><h2 id="dvSceneName">Selecciona una escena o capa</h2><button data-dv="hideLayer" aria-label="Ocultar o mostrar capa">◉</button></div>
   <section class="dv-fields dv-tool-content" data-content="clip"><div class="dv-clip-tools"><button data-dv="left" aria-label="Mover escena antes" title="Antes / detrás">←</button><button data-dv="right" aria-label="Mover escena después" title="Después / delante">→</button><button data-dv="duplicate">Duplicar</button><button data-dv="remove" class="dv-danger">Eliminar</button></div><label id="dvStartLabel">Aparece en (segundos)<input id="dvStart" type="number" min="0" max="180" step="0.1"></label><label id="dvDurationLabel">Dura (segundos)<input id="dvDuration" type="number" min="0.25" max="180" step="0.1" value="5"></label><div class="dv-row" id="dvTrim" hidden><label>Recortar desde (s)<input id="dvIn" type="number" min="0" step="0.1"></label><label>Hasta (s)<input id="dvOut" type="number" min="0.1" step="0.1"></label></div><button data-dv="split">✂ Dividir aquí</button><label>Entrada y salida<select id="dvTransition"><option value="fade">Fundido suave</option><option value="cut">Directa</option></select></label><p class="dv-hint">Arrastra cualquier clip a otra fila para superponerlo. Hacia los lados cambias el tiempo; sus extremos recortan la duración.</p></section>
   <section class="dv-fields dv-tool-content" data-content="cutout"><div class="dv-feature-heading"><span>✦</span><h3>Quitar fondo</h3></div><p class="dv-hint">1. Elige el color. 2. Compara sobre la cuadrícula. 3. Confirma el recorte.</p><p id="dvKeyStatus" class="dv-key-status" role="status">El recorte solo afecta al elemento indicado arriba.</p><div class="dv-cutout-actions"><button class="dv-primary" data-dv="pickColor" title="Toca el color que quieres quitar en el video">◎ Elegir color</button><button data-dv="autoColor" title="Detectar el color de un fondo uniforme">✧ Automático</button></div><div class="dv-swatches"><button data-dv="keyColor" data-color="#00ff00" style="--swatch:#00ff00" aria-label="Quitar verde"><span></span>Verde</button><button data-dv="keyColor" data-color="#0000ff" style="--swatch:#0000ff" aria-label="Quitar azul"><span></span>Azul</button><button data-dv="keyColor" data-color="#ffffff" style="--swatch:#ffffff" aria-label="Quitar blanco"><span></span>Blanco</button><button data-dv="keyColor" data-color="#000000" style="--swatch:#000000" aria-label="Quitar negro"><span></span>Negro</button></div><label class="dv-key-scope">Qué quieres quitar<select id="dvKeyScope"><option value="exterior">Solo el fondo exterior · protege detalles</option><option value="all">Ese color en toda la imagen · chroma</option></select></label><label class="dv-check"><input id="dvKeyEnabled" type="checkbox">Quitar este color</label><label>Color elegido<input id="dvKeyColor" type="color" value="#00ff00"></label><label>Tolerancia del color <output id="dvKeyToleranceValue"></output><input id="dvKeyTolerance" type="range" min="0.005" max="0.8" step="0.005"></label><label>Suavizar bordes <output id="dvKeySoftnessValue"></output><input id="dvKeySoftness" type="range" min="0.005" max="0.4" step="0.005"></label><label>Limpiar el borde <input id="dvKeySpill" type="range" min="0" max="1" step="0.01"></label><button data-dv="resetKey">Restablecer fondo</button><p class="dv-hint">Solo el fondo exterior conserva los blancos encerrados dentro del logo. Si el blanco del dibujo toca el fondo, puede necesitar retoque manual. La cuadrícula indica transparencia; el original se conserva.</p></section>
   <section class="dv-fields dv-tool-content" data-content="transform"><p class="dv-hint">Arrastra en el lienzo para mover. Las esquinas cambian el tamaño sin deformar.</p><label>Encuadre<select id="dvFit"><option value="contain">Imagen completa</option><option value="cover">Llenar · recorta bordes</option><option value="adaptive">Adaptar · fondo suave</option></select></label><label>Forma de la capa<select id="dvMask"><option value="none">Original</option><option value="circle">Círculo</option><option value="rounded">Esquinas redondeadas</option></select></label><div class="dv-row"><label>Horizontal (%)<input id="dvX" type="number" min="-100" max="200" step="1"></label><label>Vertical (%)<input id="dvY" type="number" min="-100" max="200" step="1"></label></div><label>Tamaño sin deformar (%)<input id="dvScale" type="range" min="5" max="400" step="1"><output id="dvScaleValue"></output></label><div class="dv-row"><label>Girar (°)<input id="dvRotation" type="number" min="-360" max="360" step="1"></label><label>Opacidad (%)<input id="dvOpacity" type="number" min="0" max="100" step="1"></label></div><button data-dv="resetTransform">Centrar y ajustar</button><label>Movimiento rápido<select id="dvMotion"><option value="none">Quieto</option><option value="zoom">Acercamiento</option><option value="pan">Desplazamiento</option></select></label><label class="dv-check"><input id="dvAnimation" type="checkbox">Animar de inicio a final</label><div class="dv-row"><button data-dv="poseStart" aria-pressed="true">Editar inicio</button><button data-dv="poseEnd" aria-pressed="false">Editar final</button></div><p class="dv-hint">Activa la animación y cambia la posición o tamaño del final. Divas crea el movimiento entre ambos puntos.</p></section>
   <section class="dv-fields dv-tool-content" data-content="text"><label>Tu mensaje<textarea id="dvTitle" rows="3" maxlength="500" placeholder="Escribe tu mensaje…"></textarea></label><div class="dv-row"><label>Estilo<select id="dvTitleStyle"><option value="gold">Dorado Divas</option><option value="glow">Glow</option><option value="neon">Neón</option><option value="plate">Fondo oscuro</option><option value="plain">Limpio</option></select></label><label>Letra<select id="dvTitleFont"><option>Arial</option><option>Georgia</option><option>Impact</option><option>Trebuchet MS</option></select></label></div><div class="dv-row"><label>Color<input id="dvTitleColor" type="color" value="#ffffff"></label><label>Tamaño<input id="dvTitleSize" type="number" min="2" max="30" step="0.5" value="6"></label></div><label>Ubicación<select id="dvTitlePosition"><option value="bottom">Abajo</option><option value="center">Centro</option><option value="top">Arriba</option></select></label><label>Animación del texto<select id="dvTitleMotion"><option value="fade">Suave</option><option value="rise">Desde abajo</option><option value="pop">Aparición con zoom</option><option value="none">Sin animación</option></select></label><input id="dvTitleAnimate" type="checkbox" hidden checked><p class="dv-hint">«T Texto» crea mensajes con su propio tiempo. El glow conserva un frente nítido.</p></section>
   <section class="dv-fields dv-tool-content" data-content="color"><label>Luz<input id="dvBrightness" type="range" min="-0.5" max="0.5" step="0.01"></label><label>Contraste<input id="dvContrast" type="range" min="-0.8" max="1" step="0.01"></label><label>Color<input id="dvSaturation" type="range" min="-1" max="1" step="0.01"></label><button data-dv="resetColor">Restablecer color</button></section></div>
   <section class="dv-layer-fields dv-fields dv-tool-content" data-content="layers"><h2>Delante y detrás</h2><p class="dv-hint">Arriba = delante. Arrastra por ⋮⋮ o usa los botones. El tiempo no cambia.</p><div id="dvLayerStack"></div><div class="dv-row"><button data-dv="forward">↑ Delante</button><button data-dv="backward">↓ Detrás</button></div><p id="dvStackHint" class="dv-hint"></p></section>
   <div class="dv-audio-fields dv-fields dv-tool-content" data-content="audio"><h2>Audio de la selección</h2><label id="dvVolumeLabel" hidden>Volumen<input id="dvVolume" type="range" min="0" max="1" step="0.01" value="1"></label><div id="dvTrackFields" class="dv-fields" hidden><div class="dv-row"><label>Aparece (s)<input id="dvTrackStart" type="number" min="0" max="180" step="0.1"></label><label>Desde el archivo (s)<input id="dvTrackIn" type="number" min="0" step="0.1"></label></div><label>Hasta el archivo (s)<input id="dvTrackOut" type="number" min="0.1" step="0.1"></label><button data-dv="remove">Eliminar pista</button></div><div class="dv-row"><label>Entrada suave (s)<input id="dvFadeIn" type="number" min="0" max="20" step="0.1"></label><label>Salida suave (s)<input id="dvFadeOut" type="number" min="0" max="20" step="0.1"></label></div><button data-dv="audioTrack">+ Pista de voz o sonido</button><hr class="dv-divider"><h3>Música de fondo</h3><button data-dv="audio">+ Elegir música</button><p id="dvAudioName" class="dv-audio-name">Sin música</p><div id="dvMusicFields" class="dv-fields" hidden><label>Empezar desde el archivo (s)<input id="dvAudioOffset" type="number" min="0" step="0.1" value="0"></label><label>Volumen de música<input id="dvAudioVolume" type="range" min="0" max="1" step="0.01" value="0.3"></label><label class="dv-check"><input id="dvAudioLoop" type="checkbox">Repetir música</label><button data-dv="removeAudio">Quitar música</button></div><hr class="dv-divider"><h3>Salida</h3><label>Calidad<select id="dvQuality"><option value="720">HD · 720p</option><option value="1080">Full HD · 1080p</option></select></label><label>Color de fondo<input id="dvBackground" type="color" value="#201424"></label><p class="dv-hint" id="dvExportHint"></p></div></aside></div>
   <div class="dv-timeline" id="dvTimeline"><div class="dv-timeline-head"><h2>Capas y tiempo <span id="dvCount"></span></h2><button class="dv-toggle-timeline" data-dv="toggleTimeline" aria-expanded="true">Capas ▾</button><label class="dv-zoom">Zoom <input id="dvZoom" type="range" min="12" max="100" step="4" value="32" aria-label="Zoom de línea de tiempo"></label><button data-dv="capture">+ Flyer</button><button data-dv="media" class="dv-primary">+ Fotos / clips</button></div><p class="dv-timeline-guide">↕ Cambia de fila <span>↔ Cambia el tiempo · Suelta sobre la secuencia para unir clips</span></p><div class="dv-timeline-scroll" id="dvTimelineScroll"><div id="dvRuler" class="dv-ruler"></div><div id="dvLayers" aria-label="Capas ordenadas de delante hacia detrás"></div><div class="dv-playhead" id="dvPlayhead"></div></div></div>
   <div class="dv-footer"><p id="dvMessage" role="status" aria-live="polite">Guardado automático en este navegador. Usa Respaldo para llevarlo a otro dispositivo.</p><button data-dv="backup">Respaldo</button><button data-dv="restore">Abrir respaldo</button></div>
   <section class="dv-library" id="dvLibrary" aria-label="Mis videos" hidden><div class="dv-library-top"><h2>Mis videos en este dispositivo</h2><button data-dv="new" class="dv-primary">+ Nuevo video</button><button data-dv="restore">Abrir respaldo</button><button data-dv="hideLibrary">Volver</button></div><p class="dv-library-note">Guardados aquí, separados por cuenta. Usa Respaldo para llevarlos a otro equipo.</p><div class="dv-projects" id="dvProjects"></div></section>
   <div class="dv-drag-preview" id="dvDragPreview" role="status" hidden></div><input type="file" id="dvFiles" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime" multiple hidden><input type="file" id="dvOverlayFiles" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime" multiple hidden><input type="file" id="dvAudioFile" accept="audio/*" hidden><input type="file" id="dvTrackFile" accept="audio/*" hidden><input type="file" id="dvBackupFile" accept=".divasvideo" hidden>
  </div>`;
  document.body.appendChild(dialog);
  organizeTools(dialog);
  mobileUX=window.DivasVideoMobile?.mount({dialog,state:V,selected,total,closeTools});
  studio=window.createVideoStudio?.({dialog,V,M,$,esc,stamp,selected,total,refresh,seek,seekSelected,tool,closeTools,perform,stop,commitChange,addFiles,job,download,message,assetList,resetViewing,mobileUX,exportURL});
  installGestures();
  new ResizeObserver(fitPreview).observe($(id).querySelector('.dv-preview-wrap'));
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-dv]');if(b){e.stopPropagation();if(V.suppressClick){V.suppressClick=false;return;}perform(b.dataset.dv,b).catch(err=>message(err.message,true));}});
  dialog.addEventListener('keydown',keyboard);
  document.addEventListener('keydown',e=>{if(!dialog.hidden&&!document.querySelector('dialog[open]')&&!dialog.contains(e.target))keyboard(e);},true);
  $('dvRate').addEventListener('change',()=>edit('Rate'));
  const ruler=$('dvRuler');let scrubbing=null;
  const scrub=e=>{V.time=Math.min(total(),Math.max(0,(e.clientX-ruler.getBoundingClientRect().left-88)/V.zoom));transport();seek().catch(err=>message(err.message,true));};
  ruler.addEventListener('pointerdown',e=>{if(e.button!==0||V.busy||V.exporting||V.keyDraft||!total())return;e.preventDefault();stop();scrubbing=e.pointerId;ruler.setPointerCapture(e.pointerId);scrub(e);});
  ruler.addEventListener('pointermove',e=>{if(scrubbing===e.pointerId)scrub(e);});
  ruler.addEventListener('lostpointercapture',()=>scrubbing=null);
  $('dvTarget').addEventListener('change',()=>{if(V.keyDraft){$('dvTarget').value=V.selected;message('Confirma o cancela el recorte antes de cambiar de elemento.',true);return;}perform('select',{dataset:{id:$('dvTarget').value}}).catch(e=>message(e.message,true));});
  $('dvCompareSplit').addEventListener('input',()=>{V.compareSplit=+$('dvCompareSplit').value/100;draw();});
  $('dvSeek').addEventListener('input',()=>{if(V.exporting)return;const t=+$('dvSeek').value;stop();V.time=t;transport();seek().catch(err=>message(err.message,true));});
  for(const name of ['Name','Ratio','Quality','Background','Duration','In','Out','Fit','Motion','Transition','Volume','Title','TitlePosition','TitleStyle','TitleColor','TitleSize','TitleAnimate','AudioOffset','AudioVolume','AudioLoop','Start','KeyEnabled','KeyScope','KeyColor','KeyTolerance','KeySoftness','KeySpill','X','Y','Scale','Rotation','Opacity','Animation','TitleFont','TitleMotion','Mask','Brightness','Contrast','Saturation','TrackStart','TrackIn','TrackOut','FadeIn','FadeOut']){
   $('dv'+name).addEventListener(name==='Title'||name==='Name'||$('dv'+name).type==='range'?'input':'change',()=>edit(name));
  }
  $('dvFiles').addEventListener('change',()=>job(()=>addFiles([...$('dvFiles').files])).finally(()=>$('dvFiles').value=''));
  $('dvZoom').addEventListener('input',()=>{V.zoom=+$('dvZoom').value;renderTimeline();transport();});
  $('dvOverlayFiles').addEventListener('change',()=>job(()=>addFiles([...$('dvOverlayFiles').files],'layer')).finally(()=>$('dvOverlayFiles').value=''));
  $('dvTrackFile').addEventListener('change',()=>job(()=>addFiles([...$('dvTrackFile').files],'track')).finally(()=>$('dvTrackFile').value=''));
  $('dvAudioFile').addEventListener('change',()=>job(()=>addFiles([...$('dvAudioFile').files],true)).finally(()=>$('dvAudioFile').value=''));
  $('dvBackupFile').addEventListener('change',()=>job(()=>restore($('dvBackupFile').files[0])).finally(()=>$('dvBackupFile').value=''));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&V.playing){if(V.exporting){V.cancelled=true;message('La exportación se interrumpió al cambiar de pestaña. Vuelve a exportar manteniendo Divas visible.',true);}stop();}});
  window.addEventListener('pagehide',()=>{V.cancelled=true;stop();});
  window.addEventListener('beforeunload',e=>{if(V.dirty||V.exporting||V.keyDraft){e.preventDefault();e.returnValue='';}});
 }
 const TOOL_NAMES={media:'Tus medios',clip:'Cortar y velocidad',cutout:'Quitar fondo',transform:'Tamaño y posición',text:'Texto y estilo',color:'Color y luz',audio:'Audio y música',layers:'Orden de las capas',help:'Atajos de teclado',project:'Tu proyecto',selection:'Más opciones'};
 function organizeTools(dialog){
  const rail=dialog.querySelector('.dv-quickbar');rail.className='dv-tool-rail';rail.setAttribute('aria-label','Herramientas del estudio');rail.setAttribute('role','tablist');
  const paths={media:'M3 4h18v16H3z M3 15l5-5 4 4 3-3 6 6 M15 8h.01',clip:'M4 4h16v16H4z M8 4v16 M16 4v16 M4 8h4 M4 16h4 M16 8h4 M16 16h4',cutout:'M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z',transform:'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M3 3l6 6 M21 3l-6 6 M3 21l6-6 M21 21l-6-6',text:'M4 5V3h16v2 M12 3v18 M8 21h8',color:'M12 3a9 9 0 1 0 0 18c3 0 2-4 5-4h2c5-5 1-14-7-14z M7 9h.01 M12 6h.01 M17 9h.01',audio:'M9 18V5l11-2v13 M9 8l11-2 M9 18c0 4-6 4-6 1s6-4 6-1 M20 16c0 4-6 4-6 1s6-4 6-1',layers:'M12 3L2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',help:'M9 8a3 3 0 1 1 4 3c-1 1-1 2-1 3 M12 18h.01'};
  rail.innerHTML=Object.entries({media:'Medios',text:'Texto',cutout:'Quitar fondo',transform:'Transformar',clip:'Cortar',color:'Color',audio:'Audio',layers:'Capas',help:'Atajos'}).map(([key,label])=>`<button role="tab" data-dv="${key==='cutout'?'cutout':'tool'}" ${key==='cutout'?'':'data-tool="'+key+'"'} title="${TOOL_NAMES[key]}" aria-label="${label}" aria-selected="${key==='clip'}" class="${key==='cutout'?'dv-cutout-entry':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg><span>${label}</span></button>`).join('');
  rail.insertAdjacentHTML('beforeend','<button data-dv="moreTools" class="dv-more-tools" aria-label="Ver más herramientas"><span aria-hidden="true">›</span><small>Más</small></button>');rail.addEventListener('scroll',()=>{const end=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-10,b=rail.querySelector('.dv-more-tools');b.querySelector('span').textContent=end?'‹':'›';b.querySelector('small').textContent=end?'Volver':'Más';b.setAttribute('aria-label',end?'Volver a las primeras herramientas':'Ver más herramientas');});
  const mobile=matchMedia(MOBILE_QUERY),relocate=()=>{for(const name of ['dvToLayer','dvToSequence'])dialog.querySelector('.dv-clip-tools').append($(name));if(mobile.matches)dialog.querySelector('.dv-layout').insertBefore(rail,dialog.querySelector('.dv-footer'));else $('dvBody').prepend(rail);};relocate();mobile.addEventListener('change',relocate);dialog.querySelector('.dv-tool-tabs').remove();dialog.querySelector('.dv-mobile-tabs').remove();
  const inspector=dialog.querySelector('.dv-inspector');inspector.insertAdjacentHTML('afterbegin',`<header class="dv-inspector-head"><h2 id="dvToolTitle">Tiempo y recorte</h2><button data-dv="closeInspector" aria-label="Cerrar ajustes y ver el lienzo">×</button></header><div class="dv-context-create"><button data-dv="addText" class="dv-primary">＋ Crear un texto independiente</button></div><section class="dv-fields dv-tool-content dv-media-content" data-content="media"><h3>Empieza con tus archivos</h3><button class="dv-primary" data-dv="media">＋ Fotos o vídeos</button><button data-dv="overlay">＋ Imagen o vídeo como capa</button><button data-dv="animateFlyer">Añadir mi flyer como escena</button><p class="dv-hint">Arrastra archivos desde tu equipo al lienzo para superponerlos o a la secuencia para unirlos.</p><hr class="dv-divider"><button data-dv="backup">Descargar respaldo editable</button><button data-dv="restore">Abrir respaldo</button></section><section class="dv-fields dv-tool-content dv-shortcuts" data-content="help"><p>Selecciona una capa en el lienzo o en la línea de tiempo.</p><dl><dt>Supr / Retroceso</dt><dd>Eliminar selección</dd><dt>Ctrl / ⌘ D</dt><dd>Duplicar</dd><dt>Ctrl / ⌘ Z</dt><dd>Deshacer</dd><dt>Ctrl / ⌘ Shift Z</dt><dd>Rehacer</dd><dt>Ctrl / ⌘ S</dt><dd>Guardar avance</dd><dt>Flechas / Shift + flechas</dt><dd>Mover 1 / 10 píxeles</dd><dt>Espacio</dt><dd>Reproducir / pausar</dd><dt>, / .</dt><dd>Fotograma anterior / siguiente</dd><dt>S</dt><dd>Dividir en el cursor</dd><dt>Esc</dt><dd>Cancelar recorte o deseleccionar</dd></dl><p class="dv-hint">Mientras escribes, las teclas editan el texto. Las capas bloqueadas no se borran ni se mueven.</p></section>`);
  const targets=dialog.querySelector('.dv-targetbar');dialog.querySelector('[data-content=layers]').prepend(targets);
  dialog.querySelectorAll('.dv-timeline-head [data-dv=media],.dv-timeline-head [data-dv=capture]').forEach(b=>b.remove());
  const clip=dialog.querySelector('[data-content=clip]'),split=clip.querySelector('[data-dv=split]');
  const cutting=document.createElement('div');cutting.className='dv-cut-controls';
  cutting.innerHTML='<small>EN EL CABEZAL</small><div class="dv-cut-actions"><button data-dv="trimStart">Empezar aquí</button><button data-dv="trimEnd">Terminar aquí</button></div><div class="dv-frame-step" role="group" aria-label="Mover el cabezal un fotograma"><button data-dv="prevFrame" aria-label="Fotograma anterior">‹ Fotograma</button><button data-dv="nextFrame" aria-label="Fotograma siguiente">Fotograma ›</button></div><label id="dvSpeedField">Velocidad<select id="dvRate" aria-label="Velocidad del clip"></select></label>';
  cutting.querySelector('select').append(...M.speeds.map(n=>new Option(String(n).replace('.',',')+'×'+(n===1?' · Normal':''),n)));
  cutting.querySelector('.dv-cut-actions').prepend(split);clip.prepend(cutting);
  const projectButton=document.createElement('button');projectButton.className='dv-project-settings';projectButton.dataset.dv='tool';projectButton.dataset.tool='project';projectButton.textContent='Proyecto';projectButton.title='Nombre, formato y respaldos';dialog.querySelector('.dv-top-actions').prepend(projectButton);
  // Avoid multiple prominent import/backup buttons around the canvas.
  dialog.querySelector('.dv-footer [data-dv=backup]').remove();dialog.querySelector('.dv-footer [data-dv=restore]').remove();
 }
 function escapeSelection(){if(V.keyDraft){cancelKey();return;}if(V.picking){V.picking=false;draw();return;}V.selected=null;resetViewing();closeTools();refresh();}
 function keyboard(e){
  e.stopPropagation();if(e.isComposing||!V.project||V.busy||V.exporting||!$('dvLibrary').hidden)return;
  const writing=e.target.closest('input,textarea,select,[contenteditable="true"],[role="textbox"]'),mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
  let action=null;if(mod&&key==='s')action='save';else if(writing)return;else if(e.altKey)return;
  else if(mod&&key==='z')action=e.shiftKey?'redo':'undo';else if(mod&&key==='y')action='redo';else if(mod&&key==='d')action='duplicate';
  else if(!mod&&['delete','backspace'].includes(key))action='remove';else if(!mod&&e.code==='Space')action='play';else if(!mod&&[',','.'].includes(key))action=key===','?'prevFrame':'nextFrame';else if(!mod&&key==='s')action='split';
  else if(key==='escape'){e.preventDefault();escapeSelection();return;}
  else if(!mod&&key.startsWith('arrow')){const c=selected();if(!c||c.kind==='audio')return;e.preventDefault();if(c.locked||V.keyDraft){message(c.locked?'Desbloquea la capa para moverla.':'Confirma o cancela el recorte primero.',true);return;}stop();const [w,h]=M.formats[V.project.ratio],pixels=e.shiftKey?10:1,axis=['arrowleft','arrowright'].includes(key)?'x':'y',direction=['arrowleft','arrowup'].includes(key)?-1:1;commitChange(()=>{const pose=V.endPose?c.animation.end:c.transform;pose[axis]+=direction*pixels/(axis==='x'?w:h);},'nudge:'+c.id);return;}
  if(action){e.preventDefault();if(['remove','duplicate','split'].includes(action)&&!selected())return;perform(action).catch(err=>message(err.message,true));}
 }
 async function job(fn){if(V.busy||V.exporting)return;V.busy=true;setBusy();try{await fn();}catch(e){message(e.message||'No se pudo completar. Inténtalo otra vez.',true);}finally{V.busy=false;setBusy();}}
 function setBusy(){if(!$(id))return;const on=V.busy||V.exporting;$('dvBody').inert=on;$('dvTimeline').inert=on||!!V.keyDraft;studio?.busy(on);$('dvTarget').disabled=on||!!V.keyDraft;$(id).querySelectorAll('.dv-topbar button,.dv-topbar input,.dv-quickbar button,.dv-footer button,.dv-library button').forEach(b=>b.disabled=on);$('dvProgress').hidden=!V.exporting;exportInfo();historyButtons();if(V.project){updatePlacement();cutControls();mobileUX?.sync();}}
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('divas-video-v1',1);r.onupgradeneeded=()=>{for(const s of ['projects','summaries'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'key'});};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result);};r.onerror=()=>{dbPromise=null;reject(Error('No se pudo abrir el guardado de este navegador. Descarga un respaldo.'));};r.onblocked=()=>reject(Error('Cierra otras pestañas de Divas e inténtalo otra vez.'));});return dbPromise;
 }
 async function getRecord(key,store='projects'){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction(store).objectStore(store).get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
 function savedLabel(){if(!V.project)return;$('dvSaveStatus').textContent=V.dirty?'Cambios sin guardar':'En este dispositivo';$('dvSaveStatus').classList.toggle('dv-error',V.dirty);mobileUX?.sync();}
 function changed(){V.dirty=true;V.revision++;savedLabel();clearTimeout(V.timer);V.timer=setTimeout(()=>save().catch(e=>message(e.message,true)),900);}
 async function save(){
  if(!V.project||!V.dirty)return;
  if(V.saveTask){await V.saveTask;if(V.dirty)return save();return;}
  const task=(async()=>{
  const epoch=V.epoch,revision=V.revision,project=structuredClone(V.project),assets=assetList(project),key=V.owner+':'+project.id,expected=V.savedVersion,d=await db();guard(epoch);
  const image=assets.find(a=>a.id===project.scenes[0]?.assetId)?.thumb||'';
  const record={key,owner:V.owner,project,assets,version:expected+1,created:Date.now(),modified:Date.now()};
  const summary={key,owner:V.owner,id:project.id,name:project.name,modified:record.modified,scenes:project.scenes.length,seconds:M.total(project),thumb:image,ratio:project.ratio,created:record.created};
  await new Promise((resolve,reject)=>{let problem;const tx=d.transaction(['projects','summaries'],'readwrite'),s=tx.objectStore('projects'),r=s.get(key);
   r.onsuccess=()=>{if((r.result?.version||0)!==expected){problem=Error('Este video cambió en otra pestaña. Descarga un respaldo o usa Guardar copia para conservar tus cambios.');tx.abort();return;}record.created=r.result?.created||r.result?.modified||record.created;summary.created=record.created;s.put(record);tx.objectStore('summaries').put(summary);};
   tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(problem||Error('No se pudo guardar en este dispositivo. Revisa el espacio disponible y descarga un respaldo.'));
  });
  guard(epoch);V.savedVersion=expected+1;route?.sync(project.id);if(V.revision===revision)V.dirty=false;savedLabel();projectsChanged();})();
  V.saveTask=task;try{await task;}finally{if(V.saveTask===task)V.saveTask=null;}
 }
 async function listProjects(){
  const records=(await summaries()).sort((a,b)=>b.modified-a.modified);
  $('dvProjects').innerHTML=records.length?records.map(p=>`<article class="dv-project">${p.thumb?`<img src="${esc(p.thumb)}" alt="" loading="lazy">`:''}<h3>${esc(p.name)}</h3><small>${p.scenes} escenas · ${stamp(p.seconds)} · ${new Date(p.modified).toLocaleDateString('es-CL')}</small><div class="dv-project-buttons"><button data-dv="load" data-id="${esc(p.id)}">Abrir</button><button data-dv="delete" data-id="${esc(p.id)}" class="dv-danger">Eliminar</button></div></article>`).join(''):'<p>Aún no hay videos guardados. Crea el primero con tus fotos, clips o un flyer.</p>';
 }
 function disposePlayers(){for(const p of V.players.values()){if(p.el.pause)p.el.pause();p.el.removeAttribute?.('src');if(p.el.load)p.el.load();URL.revokeObjectURL(p.url);}V.players.clear();for(const s of V.sources.values()){try{s.source.disconnect();s.gain.disconnect();}catch{}}V.sources.clear();V.active=null;}
 function discard(){studio?.leave();queuedSeek=null;pausedFrames.clear();scrubEngine?.retain(new Set());V.keyDraft=null;V.cutoutActive=false;V.compare='after';V.history=[];V.future=[];V.lastEdit=null;V.picking=false;V.original=false;V.isolate=false;stop();clearTimeout(V.timer);disposePlayers();V.assets.clear();V.project=null;V.selected=null;V.time=0;V.dirty=false;V.revision=0;V.savedVersion=0;}
 async function open({deferRoute=false,fromPanel=false}={}){
  if(V.keyDraft)throw Error('Confirma o cancela el recorte antes de abrir otro proyecto.');
  if(V.busy||V.exporting)throw Error('Espera a que termine la operación del video.');
  makeUI();if(!renderer){try{const {Renderer}=await renderModule;renderer=new Renderer(M,$('dvCanvas'));}catch(e){renderModule=import(renderURL);throw Error('No se pudo cargar el motor de video. Recarga la página e inténtalo de nuevo.');}}await V.bridge.ready?.();if(V.bridge.session()?.blocked)throw Error('Termina la ayuda compartida antes de abrir el editor de video.');
  if(V.owner!==owner()){discard();V.owner=owner();V.epoch++;}
  if(!V.project){V.project=M.blank();V.selected=null;}
  const root=$(id);if(root.hidden){entryFocus=document.activeElement;route?.enter();entryLabel=V.bridge.enter?.(fromPanel)||'Mis proyectos';root.hidden=false;root.focus({preventScroll:true});}
  root.dataset.canCapture=String(!!V.bridge.canCapture?.());root.dataset.returnTo=entryLabel;
  $('dvLibrary').hidden=true;refresh();if(!deferRoute)route?.sync(V.savedVersion?V.project.id:null);
  mobileUX?.home();if(!mobileUX?.isMobile()){if(total())tool(selected()?.kind==='audio'?'audio':'clip',true,true);else closeTools();}
  studio?.home();
  const back=root.querySelector('.dv-close');back.setAttribute('aria-label','Volver a '+entryLabel);back.title='Volver a '+entryLabel;requestAnimationFrame(fitPreview);
 }
 async function close(fromHistory=false,toProjects=false){if(V.keyDraft){message('Confirma o cancela el recorte antes de salir.',true);return false;}if(V.busy||V.exporting)return false;stop();studio?.leave();try{await save();$(id).hidden=true;route?.leave(fromHistory);await V.bridge.leave?.(toProjects);if(!toProjects){const current=entryFocus?.isConnected?entryFocus:entryFocus?.dataset.action?document.querySelector('#workspace [data-action="'+CSS.escape(entryFocus.dataset.action)+'"]'):null;
   const target=current?.getClientRects().length?current:document.querySelector('body > section:not([hidden]) button:not([disabled]), #workspace:not([hidden]) #projectName');target?.focus({preventScroll:true});}entryFocus=null;return true;}catch(e){message(e.message+' Pulsa Respaldo antes de salir.',true);return false;}}
 async function newProject(){stop();await save();discard();V.project=M.blank();route?.sync(null);refresh();$('dvLibrary').hidden=true;message('Añade fotos o clips para comenzar.');if(mobileUX?.isMobile())mobileUX.home();else closeTools();}
 async function openProject(projectId){
  await open({deferRoute:true});V.busy=true;setBusy();try{await loadProject(projectId);}catch(e){route?.sync(V.savedVersion?V.project?.id:null);message(e.message,true);throw e;}finally{V.busy=false;setBusy();}
 }
 async function storedProject(projectId){
  const expected=owner(),epoch=V.epoch;
  if(V.project?.id===projectId&&V.owner===expected)await save();
  const record=await getRecord(expected+':'+projectId);
  if(expected!==owner()||epoch!==V.epoch)throw Error('La cuenta cambió. Actualiza Mis proyectos.');
  if(!record||record.owner!==expected)throw Error('Este video ya no está disponible en este dispositivo.');
  return record;
 }
 async function downloadProject(projectId){const record=await storedProject(projectId);await download(backupBlob(record.project,record.assets),filename(record.project.name)+'.divasvideo');}
 async function deleteProject(projectId){
  if(V.busy||V.exporting)throw Error('Espera a que termine la operación del video.');
  const record=await storedProject(projectId),expected=owner(),epoch=V.epoch;
  if(!confirm('¿Eliminar «'+record.project.name+'» de este dispositivo? Descarga un respaldo antes si quieres conservarlo.'))return false;
  const d=await db();if(expected!==owner()||epoch!==V.epoch)throw Error('La cuenta cambió. Actualiza Mis proyectos.');
  await new Promise((resolve,reject)=>{let problem;const tx=d.transaction(['projects','summaries'],'readwrite'),r=tx.objectStore('projects').get(record.key);
   r.onsuccess=()=>{if(r.result?.version!==record.version){problem=Error('Este video cambió en otra pestaña. Actualiza Mis proyectos antes de eliminarlo.');tx.abort();return;}tx.objectStore('projects').delete(record.key);tx.objectStore('summaries').delete(record.key);};
   tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(problem||tx.error||Error('No se pudo eliminar el video.'));
  });
  if(expected!==owner()||epoch!==V.epoch)return true;
  if(V.project?.id===projectId){discard();V.project=M.blank();refresh();}projectsChanged();return true;
 }
 async function loadProject(projectId){
  stop();await save();const epoch=V.epoch,record=await getRecord(V.owner+':'+projectId);guard(epoch);if(!record||record.owner!==V.owner)throw Error('No se encontró este video en tu cuenta local.');
  const p=M.normalize(record.project,record.assets);discard();V.project=p;V.savedVersion=record.version;route?.sync(p.id);V.assets=new Map(record.assets.map(a=>[a.id,a]));V.selected=p.scenes[0]?.id||p.layers[0]?.id||null;
  await preparePlayers();guard(epoch);$('dvLibrary').hidden=true;refresh();await seekSelected();message('Video abierto desde este dispositivo.');mobileUX?.home();if(!mobileUX?.isMobile()&&selected())tool(selected().kind==='audio'?'audio':'clip',true,true);
 }
 function waitFor(el,event,ready){return new Promise((resolve,reject)=>{if(ready?.())return resolve();const timer=setTimeout(()=>finish(Error('El archivo no pudo abrirse a tiempo. Prueba un clip más pequeño.')),20000);const ok=()=>finish(),bad=()=>finish(Error('El navegador no puede reproducir este archivo. Prueba otro MP4, WebM o audio.'));function finish(error){clearTimeout(timer);el.removeEventListener(event,ok);el.removeEventListener('error',bad);error?reject(error):resolve();}el.addEventListener(event,ok,{once:true});el.addEventListener('error',bad,{once:true});});}
 async function player(a,key=a.id){
  if(V.players.has(key))return V.players.get(key);
  const url=URL.createObjectURL(a.blob),el=a.kind==='image'?new Image():document.createElement(a.kind==='video'?'video':'audio');
  if(a.kind!=='image'){el.preload='auto';el.playsInline=true;el.setAttribute('playsinline','');el.muted=false;}
  const p={el,url,kind:a.kind,assetId:a.id};V.players.set(key,p);el.src=url;
  try{if(a.kind==='image')await waitFor(el,'load',()=>el.complete&&el.naturalWidth>0);else{el.load();await waitFor(el,'loadeddata',()=>el.readyState>=2);}}
  catch(e){V.players.delete(key);URL.revokeObjectURL(url);throw e;}return p;
 }
 function hasTransparency(el){const sample=document.createElement('canvas');sample.width=sample.height=40;const x=sample.getContext('2d',{willReadFrequently:true});x.drawImage(el,0,0,40,40);const pixels=x.getImageData(0,0,40,40).data;for(let i=3;i<pixels.length;i+=4)if(pixels[i]<250)return true;return false;}
 async function inspect(file){
  const type=file.type.toLowerCase().split(';')[0],kind=M.kindOf(type);if(!kind)throw Error('Usa fotos PNG/JPG/WebP, clips MP4/WebM o un archivo de audio compatible.');
  if(file.size<1||file.size>M.LIMITS[kind+'Bytes'])throw Error('Límite por archivo: fotos 20 MB, clips 80 MB y música 30 MB.');
  const a={id:M.uid(),name:M.clean(file.name||'Flyer Divas'),kind,type,size:file.size,blob:file,thumb:''};
  try{const {el}=await player(a);if(kind==='image'){a.width=el.naturalWidth;a.height=el.naturalHeight;}else{a.duration=el.duration;if(kind==='video'){a.width=el.videoWidth;a.height=el.videoHeight;}}
   M.validateAsset(a);
   if(kind==='image')a.hasAlpha=hasTransparency(el);
   if(kind!=='audio'){const c=document.createElement('canvas');c.width=160;c.height=100;const x=c.getContext('2d');x.fillStyle='#201424';x.fillRect(0,0,160,100);fitDraw(x,el,a.width,a.height,160,100,'contain');a.thumb=c.toDataURL('image/jpeg',.65);}return a;
  }catch(e){dropPlayer(a.id);throw e;}
 }
 function dropPlayer(assetId){const p=V.players.get(assetId);if(p){p.el.pause?.();p.el.removeAttribute?.('src');p.el.load?.();URL.revokeObjectURL(p.url);V.players.delete(assetId);}const source=V.sources.get(assetId);if(source){try{source.source.disconnect();source.gain.disconnect();}catch{}V.sources.delete(assetId);}}
 function prune(){
  const collect=()=>new Set([...usedIds(V.project),...V.history.flatMap(p=>[...usedIds(p)]),...V.future.flatMap(p=>[...usedIds(p)])]);let ids=collect();
  while(V.history.length&&[...ids].reduce((n,key)=>n+(V.assets.get(key)?.size||0),0)>M.LIMITS.totalBytes*1.5){V.history.shift();ids=collect();}
  for(const a of V.assets.values())if(!ids.has(a.id))V.assets.delete(a.id);
  scrubEngine?.retain(ids);const instances=new Set([...ids,...M.rows(V.project).map(r=>r.scene.id),...V.project.audio.map(c=>c.id),...(V.project.music?['music']:[])]);
  for(const [key,p] of V.players)if(!instances.has(key)||!ids.has(p.assetId))dropPlayer(key);
 }
 async function addFiles(files,mode=false){
  if(!files.length)return;stop();const epoch=V.epoch,candidates=[],p=structuredClone(V.project);
  try{for(const f of files){message('Abriendo '+f.name+'…');const a=await inspect(f);candidates.push(a);guard(epoch);if((mode===true||mode==='track')&&a.kind!=='audio')throw Error('Elige un archivo de música o voz.');if(!mode&&a.kind==='audio')throw Error('Añade la música desde Audio.');if(mode===true)p.music={assetId:a.id,offset:0,volume:.3,loop:false};else if(mode==='track')p.audio.push(M.audioLayer(a,V.time));else if(mode==='layer'){
      if(a.kind==='audio')throw Error('Para colocar una pista de sonido, abre Audio.');
      const layer=M.layer(a,V.time);
      if(a.kind==='video')layer.out=Math.min(a.duration,M.LIMITS.seconds-V.time);
      p.layers.push(layer);
     }else{const c=M.scene(a);c.transition='cut';
     if(a.kind==='video')c.out=Math.min(a.duration,M.LIMITS.seconds);
     if(p.ratioMode==='auto'&&!M.rows(p).length)p.ratio=M.nearestRatio(a.width,a.height);if(a.kind==='image'&&!a.hasAlpha)c.fit='adaptive';p.scenes.push(c);}}
   const assets=[...assetList(p),...candidates];const normalized=M.normalize(p,assets);checkpoint();for(const a of candidates)V.assets.set(a.id,a);V.project=normalized;V.selected=mode===true?V.selected:mode==='layer'?p.layers.at(-1).id:mode==='track'?p.audio.at(-1).id:p.scenes.at(-1).id;prune();changed();refresh();await seekSelected();if(mobileUX?.isMobile()){closeTools();mobileUX.sync();}else if(mode==='track')tool('audio');else if(!mode)tool('clip',true,true);message(mode===true?'Música añadida.':mode==='track'?'Pista de audio añadida. Arrástrala para sincronizarla.':mode==='layer'?'Capa añadida. Arrástrala para mover y usa las esquinas para cambiar su tamaño.':'Añadido. Elige Quitar fondo, Texto o Mover para personalizarlo.');
  }catch(e){for(const a of candidates)if(!V.assets.has(a.id))dropPlayer(a.id);throw e;}
 }
 async function capture(){
  const epoch=V.epoch;message('Preparando tu flyer…');const result=await V.bridge.capture();guard(epoch);if(!result)throw Error('Abre primero un diseño en Divas y vuelve a pulsar Flyer abierto.');
  const file=new File([result.blob],result.name+'.png',{type:'image/png'});await addFiles([file]);message('Flyer añadido con sus colores, fuentes y logos. El diseño original sigue editable en Divas.');
 }
 async function fromFlyer(){
  if(V.busy||V.exporting||V.keyDraft)throw Error('Termina primero la operación pendiente del vídeo.');
  await V.bridge.ready?.();if(V.bridge.session()?.blocked)throw Error('Termina la ayuda compartida primero.');
  const previousOwner=owner(),result=await V.bridge.capture();if(!result||previousOwner!==owner())throw Error('Abre el flyer que quieres animar.');
  await open();return job(async()=>{await newProject();V.project.name=M.clean(result.name)||'Mi vídeo';V.project.ratio=result.ratio||'9:16';V.project.ratioMode='manual';
   await addFiles([new File([result.blob],result.name+'.png',{type:'image/png'})]);const c=selected();commitChange(()=>{c.motion='zoom';c.transition='fade';c.duration=7;});await seekSelected();await save();message('Vídeo creado. Tu flyer original sigue editable.');});
 }
 async function preparePlayers(){for(const a of assetList()){const p=await player(a);if(a.kind==='image'&&typeof a.hasAlpha!=='boolean')a.hasAlpha=hasTransparency(p.el);}for(const r of [...M.rows(V.project),...M.audioRows(V.project)])if(r.scene.assetId)await player(V.assets.get(r.scene.assetId),r.scene.id);if(V.project.music)await player(V.assets.get(V.project.music.assetId),'music');}
 function updateInspector(){
  const c=selected(),a=c&&V.assets.get(c.assetId),visual=c&&c.kind!=='audio';$('dvSceneName').textContent=c?c.name:'Selecciona una escena o capa';
  $(id).querySelectorAll('.dv-scene-fields input,.dv-scene-fields select,.dv-scene-fields textarea,.dv-scene-fields button').forEach(n=>n.disabled=!visual);
  for(const n of ['Volume','FadeIn','FadeOut'])$('dv'+n).disabled=!c||!['video','audio'].includes(c.kind);
  $('dvTrim').hidden=c?.kind!=='video';$('dvDurationLabel').hidden=!visual||c.kind==='video';$('dvStartLabel').hidden=!visual||!Object.hasOwn(c,'start');$('dvVolumeLabel').hidden=!c||!['video','audio'].includes(c.kind);$('dvTrackFields').hidden=c?.kind!=='audio';
  $('dvCanvasTools').hidden=!visual||V.cleanPreview||V.picking||V.playing;
  updateTarget();renderStack();$(id).querySelectorAll('.dv-canvas-tools [data-dv=remove],.dv-canvas-tools [data-dv=duplicate]').forEach(b=>b.disabled=!!c?.locked);
  if(visual){for(const [name,key] of [['Duration','duration'],['Start','start'],['In','in'],['Out','out'],['Fit','fit'],['Mask','mask'],['Motion','motion'],['Transition','transition'],['Volume','volume'],['Title','title'],['TitlePosition','titlePosition'],['TitleStyle','titleStyle'],['TitleColor','titleColor'],['TitleSize','titleSize'],['TitleFont','titleFont'],['TitleMotion','titleMotion']])$('dv'+name).value=c[key]??0;
   $('dvTitleAnimate').checked=c.titleMotion!=='none';$('dvIn').max=Math.max(0,(a?.duration||0)-.1);$('dvOut').max=a?.duration||180;
   const keyer=effectiveKey(c);$('dvKeyEnabled').checked=keyer.enabled;for(const [n,k] of [['Scope','scope'],['Color','color'],['Tolerance','tolerance'],['Softness','softness'],['Spill','spill']])$('dvKey'+n).value=keyer[k];
   $('dvKeyToleranceValue').value=Math.round(keyer.tolerance*100)+'%';$('dvKeySoftnessValue').value=Math.round(keyer.softness*100)+'%';
   for(const n of ['Brightness','Contrast','Saturation'])$('dv'+n).value=c.adjust[n.toLowerCase()];
   const pose=V.endPose?c.animation.end:c.transform;for(const [n,k,f] of [['X','x',100],['Y','y',100],['Scale','scale',100],['Rotation','rotation',1],['Opacity','opacity',100]])$('dv'+n).value=Math.round(pose[k]*f);$('dvScaleValue').value=Math.round(pose.scale*100)+'%';$('dvAnimation').checked=c.animation.enabled;
   for(const action of ['pickColor','autoColor','keyColor'])$(id).querySelectorAll('[data-dv='+action+']').forEach(b=>b.disabled=c.kind==='text');
  }
  for(const b of $(id).querySelectorAll('.dv-tool-rail [role=tab]')){
   const n=b.dataset.tool||b.dataset.dv;b.disabled=['clip','transform','color','cutout'].includes(n)&&(!c||c.kind==='audio'&&['transform','color','cutout'].includes(n)||c.kind==='text'&&['color','cutout'].includes(n));
  }
  const arrows=$(id).querySelector('.dv-clip-tools'),stacked=c&&V.project.layers.includes(c);
  arrows.querySelector('[data-dv=left]').textContent=stacked?'↓ Detrás':'← Antes';arrows.querySelector('[data-dv=right]').textContent=stacked?'↑ Delante':'Después →';
  $('dvSpeedField').hidden=!c||!['audio','video'].includes(c.kind);$('dvRate').value=c?M.rate(c):1;$('dvRate').disabled=!c||!!c.locked;cutControls();
  if(c&&['audio','video'].includes(c.kind)){$('dvVolume').value=c.volume;$('dvFadeIn').value=c.fadeIn;$('dvFadeOut').value=c.fadeOut;}
  if(c?.kind==='audio'){for(const n of ['Start','In','Out'])$('dvTrack'+n).value=c[n.toLowerCase()];}
  $(id).querySelector('[data-dv=lock]').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/>'+ (c?.locked?'<path d="M8 10V7a4 4 0 0 1 8 0v3"/>':'<path d="M8 10V7a4 4 0 0 1 8 0"/>')+'<path d="M12 14v3"/></svg>'; $(id).querySelector('[data-dv=hideLayer]').setAttribute('aria-pressed',!!c?.hidden);
  const music=V.project.music,ma=music&&V.assets.get(music.assetId);$('dvAudioName').textContent=ma?.name||'Sin música';$('dvMusicFields').hidden=!music;
  mobileUX?.sync();
  if(music){$('dvAudioOffset').value=music.offset;$('dvAudioOffset').max=Math.max(0,ma.duration-.1);$('dvAudioVolume').value=music.volume;$('dvAudioLoop').checked=music.loop;}
 }
 function stackName(key){if(key==='base')return V.project.scenes.length===1?V.project.scenes[0].name:'Secuencia · '+V.project.scenes.length+' clips';const c=V.project.layers.find(c=>c.id===key);return c?.kind==='text'?c.title||'Texto':c?.name||'Capa';}
 function stackSelected(){return M.stackId(V.project,V.selected);}
 function stackLocked(key){return key==='base'?V.project.scenes.some(c=>c.locked):V.project.layers.find(c=>c.id===key)?.locked;}
 function renderStack(){
  if(!V.project)return;const order=M.stackOrder(V.project).slice().reverse(),key=stackSelected();
  $('dvLayerStack').innerHTML=order.map((k,i)=>`<div class="dv-stack-row ${k===key?'selected':''}" data-stack="${esc(k)}"><button class="dv-stack-handle" data-stack-drag="${esc(k)}" aria-label="Arrastrar ${esc(stackName(k))} para ordenar" ${stackLocked(k)?'disabled':''}>⋮⋮</button><button data-dv="stackSelect" data-id="${esc(k)}" aria-pressed="${k===key}"><strong>${esc(stackName(k))}</strong><small>${i===0?'Delante':i===order.length-1?'Detrás':'Capa intermedia'}${k==='base'?' · clips consecutivos':''}</small></button></div>`).join('');
  for(const [action,limit] of [['forward',0],['backward',order.length-1]])$(id).querySelector('[data-dv='+action+']').disabled=!order.includes(key)||order.indexOf(key)===limit||stackLocked(key)||!!V.keyDraft;
  $('dvStackHint').textContent=key!=='base'&&order.indexOf(key)>order.indexOf('base')?'Esta capa está detrás del vídeo base. Se verá donde ese vídeo tenga transparencia.':'Si una estrella o logo está dentro de un vídeo, forma parte de ese clip. Quita su fondo para ver las capas de detrás.';
 }
 function updateTarget(){
  const c=selected(),rows=[...M.rows(V.project).slice().reverse(),...M.audioRows(V.project)];
  const html='<option value="">Selecciona un elemento</option>'+rows.map(r=>`<option value="${esc(r.scene.id)}">${r.scene.kind==='audio'?'♫ ':''}${esc(r.scene.kind==='text'?r.scene.title||'Texto':r.scene.name)}</option>`).join('');
  if($('dvTarget').innerHTML!==html)$('dvTarget').innerHTML=html;$('dvTarget').value=c?.id||'';
  const row=rows.find(r=>r.scene.id===c?.id),outside=row&&(V.time<row.start||V.time>=row.end);
  $('dvTargetStatus').textContent=c?(outside?'No aparece en este momento':c.hidden?'Capa oculta':c.locked?'Capa bloqueada':'Seleccionada'):'Elige el clip al que quieres aplicar cambios';$('dvReveal').hidden=!outside;$('dvReveal').disabled=!!V.keyDraft;
 }
 function updatePlacement(){
  const c=selected(),media=c&&['image','video'].includes(c.kind),available=media&&!V.keyDraft&&!V.cutoutActive;
  $('dvMediaTools').hidden=!available;$('dvToLayer').hidden=!available||!V.project.scenes.includes(c);$('dvToSequence').hidden=!available||!V.project.layers.includes(c);
  $('dvAsBackground').hidden=c?.kind!=='image';
  for(const b of $(id).querySelectorAll('#dvMediaTools button,#dvToLayer,#dvToSequence'))b.disabled=!!c?.locked||V.busy||V.exporting;
  for(const b of $(id).querySelectorAll('[data-dv=frame]'))b.setAttribute('aria-pressed',c?.fit===b.dataset.fit);
 }
 async function placement(action,options={}){
  const c=selected();if(!c)throw Error('Selecciona el clip que quieres colocar.');stop();resetViewing();
  const ok=commitChange(()=>{if(action==='background')M.asBackground(V.project,c.id);else if(action==='layer')M.toLayer(V.project,c.id,options);else M.toSequence(V.project,c.id,options.index);});
  if(!ok)return;if(mobileUX?.isMobile())closeTools();else tool('layers');await seekSelected();message(action==='background'?'Foto colocada detrás y durante todo el vídeo. Puedes deshacer.':action==='layer'?'Ahora es una capa independiente: aparece junto a las demás.':'Clip colocado en la secuencia. Se reproduce antes o después de los otros clips.');
 }
 function renderTimeline(){
  const seconds=Math.max(8,total()),width=Math.max(300,seconds*V.zoom),rows=M.timeline(V.project),step=V.zoom<5?30:V.zoom<12?15:V.zoom<24?10:V.zoom<53?5:V.zoom<85?2:1;$('dvCount').textContent='· '+V.project.scenes.length+(V.project.scenes.length===1?' clip':' clips');
  $('dvTimelineScroll').style.setProperty('--dv-track-width',width+'px');$('dvRuler').innerHTML=Array.from({length:Math.floor(seconds/step)+1},(_,i)=>{const t=i*step;return '<span style="left:'+(88+t*V.zoom)+'px">'+stamp(t).slice(0,-2)+'</span>';}).join('');
  const handle=k=>`<button class="dv-stack-handle" data-stack-drag="${esc(k)}" aria-label="Ordenar ${esc(stackName(k))}" ${stackLocked(k)?'disabled':''}>⋮⋮</button>`;
  const base=`<div class="dv-main-track" data-stack="base"><div class="dv-track-label" title="Estos clips se reproducen uno después de otro">${handle('base')}<span>Secuencia</span></div><div class="dv-scenes" id="dvScenes" aria-label="Escenas del video">${rows.length?rows.map(({scene:c,start},i)=>`<button class="dv-scene" data-dv="select" data-id="${esc(c.id)}" aria-pressed="${c.id===V.selected}" aria-label="Escena ${i+1}: ${esc(c.name)}" style="left:${start*V.zoom}px;width:${Math.max(22,M.duration(c)*V.zoom)}px"><span class="dv-trim-handle" data-edge="start" title="Ajustar inicio"></span><img draggable="false" src="${esc(V.assets.get(c.assetId)?.thumb||'')}" alt=""><strong>${esc(c.name)}</strong><small>${M.duration(c).toFixed(1)} s</small><span class="dv-trim-handle" data-edge="end" title="Ajustar final"></span></button>`).join(''):'<p class="dv-scene-empty">Añade fotos o clips.</p>'}</div></div>`;
  const layer=c=>`<div class="dv-layer-track" ${c.kind==='audio'?'':`data-stack="${c.id}"`}><div class="dv-track-label">${c.kind==='audio'?'♫':handle(c.id)}<span>${c.kind==='audio'?'Audio':c.kind==='text'?'Texto':'Capa'}</span></div><div class="dv-track-lane"><button class="dv-layer-bar ${c.hidden?'dv-hidden-layer':''}" data-dv="select" data-id="${c.id}" aria-label="${esc(c.name)} · ${c.kind==='audio'?'audio':'capa'}" aria-pressed="${V.selected===c.id}" style="left:${c.start*V.zoom}px;width:${Math.max(24,M.duration(c)*V.zoom)}px"><span class="dv-trim-handle" data-edge="start" title="Ajustar inicio"></span><span>${c.locked?'🔒 ':''}${esc(c.kind==='text'?c.title:c.name)}</span><span class="dv-trim-handle" data-edge="end" title="Ajustar final"></span></button></div></div>`;
  $('dvLayers').innerHTML='<div class="dv-drop-slot" data-drop="front">+ Soltar aquí para superponer</div>'+M.stackOrder(V.project).slice().reverse().map(k=>k==='base'?base:layer(V.project.layers.find(c=>c.id===k))).join('')+'<div class="dv-drop-slot" data-drop="back">↓ Soltar aquí para poner detrás</div>'+V.project.audio.map(layer).join('');renderStack();mobileUX?.sync(true);studio?.sync();
  const scroller=$('dvTimelineScroll'),item=[...$('dvLayers').querySelectorAll('[data-id]')].find(el=>el.dataset.id===V.selected);
  if(item&&scroller.clientHeight){const b=item.getBoundingClientRect(),r=scroller.getBoundingClientRect();if(b.bottom>r.bottom-5)scroller.scrollTop+=b.bottom-r.bottom+5;else if(b.top<r.top+5)scroller.scrollTop-=r.top-b.top+5;if(b.right>r.right-5)scroller.scrollLeft+=b.right-r.right+5;else if(b.left<r.left+90)scroller.scrollLeft=Math.max(0,scroller.scrollLeft-(r.left+90-b.left));}
 }
 const effectiveKey=c=>V.keyDraft?.id===c?.id?V.keyDraft.keyer:c?.keyer;
 function cutoutUI(measure=false){
  const c=selected(),valid=c&&['image','video'].includes(c.kind);$('dvCompareBar').hidden=!V.cutoutActive||!valid;$(id).dataset.cutout=String(V.cutoutActive&&!!valid);
  updatePlacement();mobileUX?.sync();$('dvKeyConfirm').hidden=!V.keyDraft;$('dvCutoutDone').hidden=!V.cutoutActive||!!V.keyDraft;$('dvCompareLabels').hidden=!(V.cutoutActive&&V.compare==='split'&&!V.picking);$('dvCompareSplit').hidden=$('dvCompareLabels').hidden;
  for(const [action,mode] of [['compareBefore','before'],['compareAfter','after'],['compareSplit','split']])$(id).querySelector('[data-dv='+action+']').setAttribute('aria-pressed',V.compare===mode);
  $(id).querySelector('[data-dv=isolate]').setAttribute('aria-pressed',V.isolate);$('dvTimeline').inert=!!V.keyDraft||V.busy||V.exporting;$('dvTarget').disabled=!!V.keyDraft||V.busy||V.exporting;
  if(!measure||!valid)return;const source=sourceMap().get(c.id),key=effectiveKey(c);let text='Elige un color para ver el resultado antes de confirmarlo.';
  if(source&&key.enabled){const result=renderer.measureKeyer(source,key),pct=Math.round(result.removed*100);text=result.empty?'El original ya es transparente.':pct<1?'Ese color casi no aparece en este fotograma. Comprueba el elemento seleccionado o elige otro color.':`${V.keyDraft?'Vista previa':'Recorte aplicado'}: se elimina aproximadamente el ${pct}% del fotograma de comprobación.`;if(V.project.background.toLowerCase()==='#ffffff'&&!V.isolate)text+=' El fondo del proyecto es blanco; pulsa Transparencia para comprobar el recorte.';}
  $('dvKeyStatus').textContent=text;mobileUX?.sync();
 }
 function draftKey(patch){
  const c=selected();if(!c||!['image','video'].includes(c.kind))throw Error('Selecciona un vídeo o una imagen arriba.');if(c.locked)throw Error('Desbloquea primero la capa.');
  const first=!V.keyDraft;if(first)V.keyDraft={id:c.id,keyer:structuredClone(c.keyer)};Object.assign(V.keyDraft.keyer,patch);V.picking=false;V.cutoutActive=true;if(first){V.isolate=true;V.compare='split';}V.original=false;updateInspector();draw();cutoutUI(true);message('Vista previa del recorte en «'+c.name+'». Compara y pulsa Confirmar recorte.');
 }
 function cancelKey(){V.keyDraft=null;V.isolate=false;V.compare='after';V.original=false;V.picking=false;setBusy();updateInspector();draw();cutoutUI(true);message('Vista previa cancelada. El recorte anterior se conserva.');}
 function shiftStack(step){const key=stackSelected(),order=M.stackOrder(V.project),at=order.indexOf(key);if(at<0||stackLocked(key))throw Error('Selecciona una capa desbloqueada.');const next=Math.max(0,Math.min(order.length-1,at+step));if(next===at)return;order.splice(at,1);order.splice(next,0,key);commitChange(()=>V.project.visualOrder=order);message(step>0?'Capa movida hacia delante.':'Capa movida hacia detrás.');}
 function fitPreview(){const c=$('dvCanvas'),wrap=c?.parentElement;if(!wrap||!V.project)return;const padding=mobileUX?.isMobile()?8:20;const f=Math.min((wrap.clientWidth-padding)/c.width,(wrap.clientHeight-padding)/c.height);if(f>0){c.style.width=Math.floor(c.width*f)+'px';c.style.height=Math.floor(c.height*f)+'px';}}
 function refresh(){
  if(!V.project)return;$('dvName').value=V.project.name;const emptyPicture=!M.rows(V.project).length;$('dvRatio').options[0].hidden=!emptyPicture;$('dvRatio').value=emptyPicture&&V.project.ratioMode==='auto'?'auto':V.project.ratio;$('dvQuality').value=V.project.quality;$('dvBackground').value=V.project.background;
  const dim=size();if($('dvCanvas').width!==dim.w||$('dvCanvas').height!==dim.h){$('dvCanvas').width=dim.w;$('dvCanvas').height=dim.h;}
  fitPreview();exportInfo();probeExport();$('dvEmpty').hidden=!!M.rows(V.project).length;renderTimeline();V.time=Math.min(V.time,total());$('dvSeek').max=Math.max(.01,total());updateInspector();savedLabel();transport();draw();historyButtons();
 }
 function cutControls(){
  const c=selected(),row=c&&[...M.timeline(V.project),...M.audioRows(V.project),...V.project.layers.map(x=>({scene:x,start:x.start,end:x.start+M.duration(x)}))].find(r=>r.scene.id===c.id);
  const ok=!!row&&!c.locked&&!V.keyDraft&&!V.busy&&!V.exporting&&V.time-row.start>=.25-1e-7&&row.end-V.time>=.25-1e-7;
  for(const el of $(id).querySelectorAll('.dv-cut-actions button'))if(el.disabled===ok)el.disabled=!ok;
  const step=$(id).querySelector('.dv-frame-step');step.children[0].disabled=V.busy||V.exporting||!total()||V.time<1/60;step.children[1].disabled=V.busy||V.exporting||!total()||V.time>=total()-.001;
 }
 function transport(){if(!V.project)return;cutControls();$('dvSeek').value=V.time;$('dvTime').textContent=preciseTime(V.time)+' / '+stamp(total());$('dvPlay').textContent=V.playing?'Ⅱ':'▶';$('dvPlay').setAttribute('aria-label',V.playing?'Pausar':'Reproducir');$('dvPlay').disabled=!total();const x=88+V.time*V.zoom;$('dvPlayhead').style.left=x+'px';
  if(V.playing){const pane=$('dvTimelineScroll');if(pane.clientWidth&&(x>pane.scrollLeft+pane.clientWidth-15||x<pane.scrollLeft+88))pane.scrollLeft=Math.max(0,x-100)}}
 function checkpoint(group){const now=performance.now();if(!group||!V.lastEdit||V.lastEdit.group!==group||now-V.lastEdit.time>700){V.history.push(structuredClone(V.project));if(V.history.length>35)V.history.shift();}V.lastEdit=group?{group,time:now}:null;V.future=[];historyButtons();}
 function historyButtons(){if(!$(id))return;$(id).querySelector('[data-dv=undo]').disabled=V.busy||V.exporting||!V.history.length;$(id).querySelector('[data-dv=redo]').disabled=V.busy||V.exporting||!V.future.length;}
 async function historyMove(redo=false){if(V.keyDraft){cancelKey();return;}if(V.busy||V.exporting)return;const from=redo?V.future:V.history,to=redo?V.history:V.future;if(!from.length)return;stop();to.push(structuredClone(V.project));const previous=from.pop();previous.id=V.project.id;V.project=previous;if(V.selected&&!selected())V.selected=M.at(previous,Math.min(V.time,Math.max(0,M.total(previous)-.001)))?.scene.id||M.active(previous,V.time).at(-1)?.scene.id||previous.audio[0]?.id||null;V.lastEdit=null;resetViewing();changed();refresh();await seek();message(redo?'Cambio rehecho.':'Cambio deshecho.');}
 function commitChange(fn,group){const old=structuredClone(V.project);try{fn();const next=M.normalize(V.project,assetList());V.project=old;checkpoint(group);V.project=next;changed();refresh();return true;}catch(e){V.project=old;refresh();message(e.message,true);return false;}}
 function edit(name){
  if(V.busy||V.exporting||!V.project)return;
  if(V.keyDraft&&!name.startsWith('Key')){message('Confirma o cancela el recorte antes de cambiar otros ajustes.',true);refresh();return;}stop();const c=selected(),el=$('dv'+name),value=el.value;
  if(name.startsWith('Key')){const key={KeyScope:'scope',KeyEnabled:'enabled',KeyColor:'color',KeyTolerance:'tolerance',KeySoftness:'softness',KeySpill:'spill'}[name];const patch={[key]:name==='KeyEnabled'?el.checked:['KeyColor','KeyScope'].includes(name)?value:+value};if(name==='KeyColor')patch.enabled=true;try{draftKey(patch);ensureSelectedFrame().then(()=>{draw();cutoutUI(true);}).catch(e=>message(e.message,true));}catch(e){message(e.message,true);}return;}
  const success=commitChange(()=>{
   if(name==='Name')V.project.name=M.clean(value)||'Mi video Divas';else if(name==='Ratio'){if(value==='auto'&&!M.rows(V.project).length)V.project.ratioMode='auto';else M.changeRatio(V.project,value,assetList());}else if(name==='Quality')V.project.quality=+value;else if(name==='Background')V.project.background=value;
   else if(name.startsWith('Audio')&&V.project.music){const k={AudioOffset:'offset',AudioVolume:'volume',AudioLoop:'loop'}[name];V.project.music[k]=name==='AudioLoop'?el.checked:+value;}
   else if(c){
    if(c.locked&& !['Volume','FadeIn','FadeOut'].includes(name))throw Error('Desbloquea la capa con el candado para editarla.');
    const transforms={X:'x',Y:'y',Scale:'scale',Rotation:'rotation',Opacity:'opacity'};
    if(transforms[name]){const pose=V.endPose?c.animation.end:c.transform;pose[transforms[name]]=+value/(name==='Rotation'?1:100);if(V.endPose)c.animation.enabled=true;}
    else if(name==='Rate'&&['audio','video'].includes(c.kind))c.rate=+value;
    else if(name==='Fit')M.frame(c,value);
    else if(name==='Animation'){c.animation.enabled=el.checked;if(el.checked&&JSON.stringify(c.animation.end)===JSON.stringify(c.transform))c.animation.end={...c.transform,scale:Math.min(4,c.transform.scale*1.12)};}
    else if(name.startsWith('Key')){const key={KeyScope:'scope',KeyEnabled:'enabled',KeyColor:'color',KeyTolerance:'tolerance',KeySoftness:'softness',KeySpill:'spill'}[name];c.keyer[key]=name==='KeyEnabled'?el.checked:['KeyColor','KeyScope'].includes(name)?value:+value;if(name==='KeyColor')c.keyer.enabled=true;}
    else if(['Brightness','Contrast','Saturation'].includes(name))c.adjust[name.toLowerCase()]=+value;
    else{const key={Duration:'duration',Start:'start',In:'in',Out:'out',Fit:'fit',Mask:'mask',Motion:'motion',Transition:'transition',Volume:'volume',Title:'title',TitlePosition:'titlePosition',TitleStyle:'titleStyle',TitleColor:'titleColor',TitleSize:'titleSize',TitleAnimate:'titleMotion',TitleFont:'titleFont',TitleMotion:'titleMotion',TrackStart:'start',TrackIn:'in',TrackOut:'out',FadeIn:'fadeIn',FadeOut:'fadeOut'}[name];if(key)c[key]=name==='TitleAnimate'?(el.checked?'fade':'none'):['Duration','Start','In','Out','Volume','TitleSize','TrackStart','TrackIn','TrackOut','FadeIn','FadeOut'].includes(name)?+value:value;}
    if(['video','audio'].includes(c.kind)&&(c.out-c.in<.1||c.in<0||c.out>V.assets.get(c.assetId).duration+.01))throw Error('El final debe estar después del inicio y dentro del archivo.');
   }
  },name+':'+V.selected);if(success)seek().catch(e=>message(e.message,true));
 }
 function fitDraw(x,el,iw,ih,w,h,fit,motion='none',progress=0){
  let scale=fit==='cover'?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih);if(motion==='zoom')scale*=1+progress*.08;if(motion==='pan')scale*=1.06;
  const dw=iw*scale,dh=ih*scale,dx=(w-dw)/2+(motion==='pan'?(progress-.5)*w*.05:0);x.drawImage(el,dx,(h-dh)/2,dw,dh);
 }
 function sourceMap(){const map=new Map();for(const r of M.rows(V.project)){const p=V.players.get(r.scene.id)||V.players.get(r.scene.assetId);const still=pausedFrames.get(r.scene.id),t=Math.min(V.time,Math.max(0,total()-.001));
  if(still&&!V.playing&&!V.starting&&Math.abs(still.t-t)<1e-6)map.set(r.scene.id,still.image);
  else if(p&&(p.kind==='image'||p.el.readyState>=2))map.set(r.scene.id,p.el);}return map;}
 function draw(frameOverride=null){if(!V.project||!renderer)return;if(!V.exporting){const dim=size(),c=$('dvCanvas');if(c.width!==dim.w||c.height!==dim.h){c.width=dim.w;c.height=dim.h;fitPreview();}}const frames=frameOverride instanceof Map?new Map([...sourceMap(),...frameOverride]):sourceMap();renderer.render(V.project,Math.min(V.time,Math.max(0,total()-.001)),V.assets,frames,V.exporting?{}:{selectedId:V.cleanPreview||V.playing||V.picking?null:V.selected,isolateId:V.isolate?V.selected:null,originalId:V.original||(V.cutoutActive&&V.compare==='before')?V.selected:null,compareId:V.cutoutActive&&V.compare==='split'&&!V.picking?V.selected:null,compareSplit:V.compareSplit,keyerId:V.keyDraft?.id,keyer:V.keyDraft?.keyer,picking:V.picking?V.selected:null,poseEnd:V.endPose?V.selected:null});$('dvPickBanner').hidden=!V.picking;$('dvCanvas').classList.toggle('dv-picking',V.picking);cutoutUI();}
 async function audioGraph(){
  if(!V.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Tu navegador no permite mezclar audio. Usa una versión reciente de Chrome o Safari.');V.ctx=new AC();V.master=V.ctx.createGain();V.master.gain.value=.8;const limiter=V.ctx.createDynamicsCompressor();V.master.connect(limiter);V.monitor=V.ctx.createGain();limiter.connect(V.monitor);V.monitor.connect(V.ctx.destination);}
  await V.ctx.resume();const items=[...M.rows(V.project),...M.audioRows(V.project)].map(r=>r.scene);if(V.project.music)items.push({...V.project.music,id:'music'});
  for(const c of items){const a=V.assets.get(c.assetId);if(!a||a.kind==='image'||V.sources.has(c.id))continue;const p=await player(a,c.id),source=V.ctx.createMediaElementSource(p.el),gain=V.ctx.createGain();gain.gain.value=0;source.connect(gain);gain.connect(V.master);V.sources.set(c.id,{source,gain});}
 }
 function silence(){for(const p of V.players.values())p.el.pause?.();for(const s of V.sources.values())s.gain.gain.value=0;}
 async function seekMedia(el,t){const value=Math.max(0,Math.min(t,Math.max(0,el.duration-.025)));if(!el.seeking&&Math.abs(el.currentTime-value)<1/120&&el.readyState>=2)return;const done=waitFor(el,'seeked',()=>false);el.currentTime=value;await done;}
 // Coalesce pointer/keyboard events. Only the latest request may paint; two decodes never race on one source.
 function seek(){
  if(!V.project)return Promise.resolve();
  queuedSeek={op:++V.operation,t:Math.min(V.time,Math.max(0,total()-.001)),project:V.project};
  if(seekFlight)return seekFlight;
  seekFlight=Promise.resolve().then(async()=>{while(queuedSeek){
   const {op,t,project}=queuedSeek;queuedSeek=null;if(op!==V.operation||project!==V.project)continue;
   const frames=new Map();
   for(const row of M.visibleFrames(project,t)){
    const c=row.scene,a=V.assets.get(c.assetId);if(!a)continue;
    if(a.kind==='image'){await player(a,c.id);continue;}
    const source=M.sourceTime(c,Math.max(0,Math.min(row.end-.033,t)-row.start)),last=pausedFrames.get(c.id);
    if(last&&last.asset===a.id&&Math.abs(last.source-source)<1e-6){frames.set(c.id,{...last,t});continue;}
    let frame=null;
    try{scrubModule||=import(scrubURL);const {ScrubFrames}=await scrubModule;if(op!==V.operation)break;scrubEngine||=new ScrubFrames();frame=await scrubEngine.frame(a,source);}catch{}
    if(op!==V.operation)break;
    if(frame)frames.set(c.id,{asset:a.id,t,source,image:frame});else{const p=await player(a,c.id);if(op!==V.operation)break;await seekMedia(p.el,source);}
   }
   if(op===V.operation&&project===V.project){pausedFrames=frames;draw();transport();updateTarget();cutoutUI(true);}
  }}).finally(()=>{seekFlight=null;});
  return seekFlight;
 }
 async function ensureSelectedFrame(){const row=M.rows(V.project).find(r=>r.scene.id===V.selected),fade=row?.scene.transition==='fade'?Math.min(.35,M.duration(row.scene)/4):0;if(row&&(V.time<row.start+fade||V.time>=row.end-fade))await seekSelected();else await seek();}
 async function seekSelected(){const row=[...M.rows(V.project),...M.audioRows(V.project)].find(r=>r.scene.id===V.selected);if(row)V.time=row.start+Math.min(.4,M.duration(row.scene)/2);await seek();}
 const activeMedia=()=>[...M.active(V.project,V.time),...M.audioRows(V.project).filter(r=>V.time>=r.start&&V.time<r.end&&!r.scene.hidden)].filter(r=>['video','audio'].includes(r.scene.kind));
 const activeSignature=()=>M.active(V.project,V.time).map(r=>r.scene.id).concat(activeMedia().map(r=>r.scene.id)).join('|');
 async function syncStart(){
  silence();V.active=activeSignature();
  for(const row of activeMedia()){const c=row.scene,p=await player(V.assets.get(c.assetId),c.id);p.el.playbackRate=M.rate(c);p.el.preservesPitch=false;await seekMedia(p.el,M.sourceTime(c,V.time-row.start));V.sources.get(c.id).gain.gain.value=c.volume*M.envelope(c,V.time-row.start);await p.el.play();}
  const music=V.project.music;if(music){const a=V.assets.get(music.assetId),mp=await player(a,'music'),available=a.duration-music.offset,position=music.loop?music.offset+(V.time%available):music.offset+V.time;if(position<a.duration-.025){mp.el.loop=false;await seekMedia(mp.el,position);V.sources.get('music').gain.gain.value=music.volume;await mp.el.play();}}
 }
 function stop(){V.playing=false;V.starting=false;V.playback++;cancelAnimationFrame(V.raf);silence();V.operation++;if(V.project&&$(id))transport();}
 async function play(){
  if(V.playing||V.starting){stop();return;}if(!total())return;if(document.hidden)throw Error('Mantén Divas visible para reproducir o exportar.');if(V.time>=total()-.03)V.time=0;
  V.picking=false;V.original=false;if(!V.cutoutActive)V.isolate=false;if(!V.exporting)V.cancelled=false;V.starting=true;const token=++V.playback,epoch=V.epoch;
  try{await preparePlayers();await audioGraph();guard(epoch);if(token!==V.playback)return;await syncStart();guard(epoch);if(token!==V.playback){silence();return;}V.playing=true;V.clock=performance.now();V.start=V.time;transport();updateInspector();tick();}finally{if(token===V.playback)V.starting=false;}
 }
 function tick(){
  if(!V.playing)return;V.time=Math.min(total(),V.start+(performance.now()-V.clock)/1000);
  if(V.time>=total()){draw();stop();updateInspector();return;}
  if(activeSignature()!==V.active){const token=V.playback;V.playing=false;V.starting=true;syncStart().then(()=>{if(token!==V.playback||V.cancelled||$(id).hidden){silence();return;}V.starting=false;V.playing=true;V.start=V.time;V.clock=performance.now();tick();}).catch(e=>{message(e.message,true);V.cancelled=true;stop();});return;}
  for(const row of activeMedia()){const source=V.sources.get(row.scene.id);if(source)source.gain.gain.value=row.scene.volume*M.envelope(row.scene,V.time-row.start);}
  const music=V.project.music;if(music){const p=V.players.get('music');if(music.loop&&p?.el.ended){p.el.currentTime=music.offset;p.el.play().catch(e=>{V.cancelled=true;message(e.message,true);stop();});}}
  draw();transport();V.raf=requestAnimationFrame(tick);
 }
 function exportInfo(){
  if(!V.project)return;const dim=size(true),format=V.output?.extension.toUpperCase();$('dvDimensions').textContent=dim.w+' × '+dim.h+' · '+(format||(V.probeDone?'Sin exportación':'Comprobando…'));
  $('dvExportHint').textContent=format?(format==='MP4'?'MP4 disponible en este navegador.':'Este navegador exporta WebM.')+' El archivo se genera a 30 fotogramas por segundo.':V.probeDone?'Este navegador no admite la exportación. Descarga un respaldo para abrirlo en una versión reciente de Chrome, Edge o Safari.':'Comprobando los formatos de exportación…';
  $('dvExport').disabled=V.busy||V.exporting||!V.output||!total();
 }
 async function probeExport(){
  if(!V.project)return;const dim=size(true),key=dim.w+'x'+dim.h;if(V.probeKey===key)return;V.probeKey=key;V.output=null;V.probeDone=false;exportInfo();
  try{exportModule=exportModule||import(exportURL);const engine=await exportModule,config=await engine.probe(dim);if(V.probeKey!==key)return;V.output=config;V.probeDone=true;exportInfo();}
  catch(e){V.probeKey=null;V.probeDone=true;exportModule=null;exportInfo();message('No se pudo cargar la exportación. Comprueba la conexión y vuelve a abrir Video.',true);}
 }
 async function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 const filename=(name=V.project.name)=>M.clean(name,60).replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'divas-video';
 async function exportVideo(){
  if(V.busy||V.exporting)return;if(!total())throw Error('Añade una escena o capa.');if(!V.output)throw Error('La exportación todavía no está disponible en este navegador.');
  stop();await save();V.exporting=true;V.cancelled=false;setBusy();const epoch=V.epoch,dim=size(true),canvas=$('dvCanvas'),config=V.output;
  try{
   const engine=await exportModule;await preparePlayers();guard(epoch);canvas.width=dim.w;canvas.height=dim.h;try{V.wake=await navigator.wakeLock?.request('screen');}catch{}
   const blob=await engine.encode({project:structuredClone(V.project),assets:assetList(),canvas,config,
    render:(time,frame)=>{guard(epoch);V.time=time;draw(frame);transport();},
    progress:(n,text)=>{$('dvProgressBar').value=n;$('dvProgressText').textContent=text;},
    cancelled:()=>V.cancelled||epoch!==V.epoch||owner()!==V.owner});
   guard(epoch);await download(blob,filename()+'.'+config.extension);message('Video descargado · '+dim.w+' × '+dim.h+' · '+config.extension.toUpperCase()+' · 30 fps.');
  }finally{stop();try{await V.wake?.release();}catch{}V.wake=null;V.exporting=false;setBusy();refresh();}
 }
 const MAGIC=new TextEncoder().encode('DIVASVIDEO1\n');
 function backupBlob(project,assets){
  const manifest={project,assets:assets.map(({blob,thumb,...a})=>a)},json=new TextEncoder().encode(JSON.stringify(manifest)),length=new Uint8Array(4);new DataView(length.buffer).setUint32(0,json.length,true);
  return new Blob([MAGIC,length,json,...assets.map(a=>a.blob)],{type:'application/octet-stream'});
 }
 async function backup(){
  await download(backupBlob(V.project,assetList()),filename()+'.divasvideo');message('Respaldo descargado con todos los clips, imágenes y música. Ábrelo con Abrir respaldo.');
 }
 async function restore(file){
  if(!file)return;if(file.size>M.LIMITS.totalBytes+1048576)throw Error('El respaldo supera los 150 MB permitidos.');const head=new Uint8Array(await file.slice(0,MAGIC.length+4).arrayBuffer());if(head.length<MAGIC.length+4||MAGIC.some((v,i)=>v!==head[i]))throw Error('Este archivo no es un respaldo de video Divas.');
  const len=new DataView(head.buffer).getUint32(MAGIC.length,true);if(len<2||len>1048576||len+head.length>file.size)throw Error('El respaldo está incompleto.');const raw=JSON.parse(await file.slice(head.length,head.length+len).text());
  if(!Array.isArray(raw.assets)||raw.assets.length>47)throw Error('La lista de archivos del respaldo no es válida.');let offset=head.length+len;const assets=[];for(const a of raw.assets){M.validateAsset(a);if(offset+a.size>file.size)throw Error('Faltan archivos dentro del respaldo.');assets.push({...a,blob:file.slice(offset,offset+a.size,a.type),thumb:''});offset+=a.size;}if(offset!==file.size)throw Error('El tamaño del respaldo no coincide con su contenido.');
  let project=M.normalize(raw.project,assets);project.id=M.uid();await save();const epoch=V.epoch;const ready=[];
  try{for(const a of assets){const verified=await inspect(new File([a.blob],a.name,{type:a.type}));guard(epoch);if(verified.kind!==a.kind)throw Error('Un recurso del respaldo no coincide con su formato.');ready.push(verified);const prior=a.id;a.id=verified.id;a.width=verified.width;a.height=verified.height;a.duration=verified.duration;a.thumb=verified.thumb;for(const c of [...project.scenes,...project.layers,...project.audio])if(c.assetId===prior)c.assetId=a.id;if(project.music?.assetId===prior)project.music.assetId=a.id;}
   project=M.normalize(project,assets);
  }catch(e){ready.forEach(a=>dropPlayer(a.id));throw e;}
  const keep=new Set(assets.map(a=>a.id));for(const old of [...V.players.keys()])if(!keep.has(old))dropPlayer(old);stop();V.history=[];V.future=[];V.lastEdit=null;V.project=project;V.assets=new Map(assets.map(a=>[a.id,a]));V.selected=project.scenes[0]?.id||project.layers[0]?.id||null;V.savedVersion=0;V.revision=0;V.time=0;changed();await save();$('dvLibrary').hidden=true;refresh();await seekSelected();message('Respaldo recuperado como un video nuevo.');mobileUX?.home();
 }
 function panel(name){$(id).dataset.panel=name;$(id).querySelectorAll('[data-dv=panel]').forEach(b=>b.setAttribute('aria-selected',b.dataset.panel===name));if(name==='audio')tool('audio',false);}
 function tool(name,open=true,keepTimeline=false){studio?.inspect(name);$('dvToolTitle').textContent=name==='audio'&&mobileUX?.isMobile()?'Audio y música':TOOL_NAMES[name]||'Herramientas';$(id).querySelector('.dv-cutout-entry').setAttribute('aria-selected',name==='cutout');$(id).dataset.inspector='open';V.cutoutActive=name==='cutout';if(name!=='cutout'){V.isolate=false;V.compare='after';}$(id).querySelector('.dv-inspector-scroll').scrollTop=0;if(!keepTimeline){const expanded=!!studio&&!mobileUX?.isMobile()||['clip','layers'].includes(name);$(id).dataset.compact=expanded?'false':'true';$(id).querySelector('[data-dv=toggleTimeline]').setAttribute('aria-expanded',expanded);}$(id).querySelector('.dv-inspector').dataset.tool=name;$(id).querySelectorAll('[data-dv=tool]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tool===name));if(open)panel(name==='audio'?'audio':'scene');V.cleanPreview=false;mobileUX?.sync();cutoutUI(true);draw();}
 function closeTools(){studio?.inspect(null);resetViewing();V.cutoutActive=false;panel('preview');$(id).dataset.inspector='closed';mobileUX?.sync();cutoutUI();draw();}
 function resetViewing(){V.compare='after';V.picking=false;V.original=false;V.isolate=false;V.endPose=false;for(const a of ['isolate','poseEnd'])$(id).querySelector('[data-dv='+a+']').setAttribute('aria-pressed',false);$(id).querySelector('[data-dv=poseStart]').setAttribute('aria-pressed',true);}
 function applyKey(color){const neutral=/^#(?:ffffff|000000)$/i.test(color)||(()=>{const rgb=renderRGB(color);return Math.max(...rgb)-Math.min(...rgb)<.12;})();draftKey({color,enabled:true,scope:neutral?'exterior':'all',tolerance:neutral?.08:.18,softness:neutral?.035:.08,spill:.65});}
 const renderRGB=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);

 async function perform(action,b){
  if(action==='mTool')action='tool';if(action==='mAction')action=b.dataset.action;
  if(action==='dismissMessage'){$(id).dataset.toast='false';return;}
  if(action==='closeInspector'){if(V.keyDraft){message('Confirma o cancela el recorte antes de cerrar los ajustes.',true);return;}closeTools();return;}
  if(action==='moreTools'){const rail=$(id).querySelector('.dv-tool-rail');rail.scrollTo({left:rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-10?0:rail.scrollLeft+rail.clientWidth-50,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return;}
  if(action==='cancel'){V.cancelled=true;stop();return;}if(V.busy||V.exporting)return;
  if(action==='confirmKey'){if(!V.keyDraft)return;const draft=V.keyDraft,c=selected();if(c?.id!==draft.id)throw Error('Selecciona otra vez el elemento del recorte.');V.keyDraft=null;if(!commitChange(()=>c.keyer=structuredClone(draft.keyer))){V.keyDraft=draft;cutoutUI();return;}V.isolate=false;V.compare='after';setBusy();draw();cutoutUI(true);await save();if(mobileUX?.isMobile())closeTools();message('Recorte confirmado en «'+c.name+'». Puedes usar Antes, Después o Transparencia.');return;}
  if(action==='cancelKey'){cancelKey();return;}
  if(V.keyDraft&&!['keyColor','pickColor','autoColor','resetKey','compareBefore','compareAfter','compareSplit','original','isolate','cancelPick','play','rewind','panel','cancelKey','cutout','tool','undo','redo','backup'].includes(action)){message('Confirma o cancela el recorte para continuar.',true);return;}
  if(V.keyDraft&&((action==='tool'&&b.dataset.tool!=='cutout')||(action==='panel'&&b.dataset.panel==='audio'))){message('Confirma o cancela el recorte para cambiar de herramienta.',true);return;}
  if(action==='undo'||action==='redo')return historyMove(action==='redo');
  if(action==='prevFrame'||action==='nextFrame'){stop();V.time=Math.max(0,Math.min(total(),(Math.round(V.time*30)+(action==='prevFrame'?-1:1))/30));transport();await seek();return;}
  if(action==='play')return play();if(action==='close')return close();if(action==='panel'){panel(b.dataset.panel);return;}if(action==='tool'){tool(b.dataset.tool);return;}
  if(action==='media'){$('dvFiles').click();return;}if(action==='overlay'){$('dvOverlayFiles').click();return;}if(action==='audio'){$('dvAudioFile').click();return;}if(action==='audioTrack'){$('dvTrackFile').click();return;}if(action==='restore'){$('dvBackupFile').click();return;}
  if(action==='export'){studio?.leave();return exportVideo();}
  if(action==='library'&&V.bridge.projects&&!studio){if(V.bridge.leave)await close(false,true);else if(await close())await V.bridge.projects();return;}
  if(action==='library'){stop();try{await save();}catch(e){message(e.message,true);}await listProjects();$('dvLibrary').hidden=false;return;}
  if(action==='hideLibrary'){$('dvLibrary').hidden=true;return;}
  if(action==='new')return job(newProject);if(action==='load')return job(()=>loadProject(b.dataset.id));if(action==='capture')return job(capture);if(action==='backup')return job(backup);
  if(action==='animateFlyer')return job(async()=>{await capture();const c=selected();commitChange(()=>{c.motion='zoom';c.transition='fade';c.duration=7;});await seekSelected();message('Flyer animado. Añade textos o logos en capas para darles su propio movimiento.');});
  if(action==='addText'){stop();const c=M.textLayer(V.time);if(total()>V.time)c.duration=Math.min(5,total()-V.time);if(c.duration<.25)c.duration=5;if(commitChange(()=>V.project.layers.push(c))){V.selected=c.id;resetViewing();refresh();tool('text');await seekSelected();$('dvTitle').focus();$('dvTitle').select();}return;}
  if(action==='save'){try{await save();message('Video guardado en este dispositivo.');}catch(e){message(e.message,true);const copy=document.createElement('button');copy.dataset.dv='saveCopy';copy.textContent='Guardar copia';$('dvMessage').append(' ',copy);}return;}
  if(action==='saveCopy'){V.project.id=M.uid();V.savedVersion=0;changed();await save();message('Copia guardada en este dispositivo.');return;}
  if(action==='delete'){await deleteProject(b.dataset.id);await listProjects();return;}
  if(action==='openTransform'){tool('transform');return;}
  if(action==='toLayer')return placement('layer',{start:Math.min(V.time,Math.max(0,M.timeline(V.project).reduce((n,r)=>n+M.duration(r.scene),0)-M.duration(selected())-.25))});
  if(action==='toSequence')return placement('sequence');
  if(action==='asBackground')return placement('background');
  if(action==='frame'){const c=selected();stop();resetViewing();if(commitChange(()=>M.frame(c,b.dataset.fit))){await ensureSelectedFrame();message(b.dataset.fit==='adaptive'?'Foto completa con fondo suave. Se ajusta también al cambiar de formato.':b.dataset.fit==='cover'?'Lienzo cubierto sin deformar. Los bordes de la foto pueden quedar fuera.':'Imagen completa, sin recortar ni deformar.');}return;}
  if(action==='endCutout'){if(mobileUX?.isMobile())closeTools();else{resetViewing();tool('clip');}return;}
  if(action==='layers'){tool('layers');return;}
  if(action==='forward'||action==='backward'){stop();shiftStack(action==='forward'?1:-1);return;}
  if(action==='stackSelect'){const key=b.dataset.id;V.selected=key==='base'?(M.timeline(V.project).find(r=>V.time>=r.start&&V.time<r.end)?.scene.id||V.project.scenes[0]?.id):key;resetViewing();refresh();await ensureSelectedFrame();return;}
  if(action==='reveal'){stop();await seekSelected();updateTarget();return;}
  stop();if(action==='rewind'){V.time=0;await seek();return;}if(action==='select'){V.selected=b.dataset.id;resetViewing();refresh();const kind=selected()?.kind;if(mobileUX?.isMobile())closeTools();else tool(kind==='audio'?'audio':kind==='text'?'text':'clip',true,true);await seekSelected();return;}
  if(action==='cutout'){if(!['image','video'].includes(selected()?.kind))V.selected=M.active(V.project,V.time).slice().reverse().find(r=>r.scene.kind!=='text')?.scene.id||V.project.scenes[0]?.id;refresh();tool('cutout');if(!selected())message('Añade y selecciona un clip o una imagen para quitar su fondo.');else{await ensureSelectedFrame();cutoutUI(true);}return;}
  if(action==='deselect'){escapeSelection();return;}
  if(action==='toggleTimeline'&&mobileUX?.isMobile()){$(id).dataset.timelineExpanded=$(id).dataset.timelineExpanded==='true'?'false':'true';mobileUX.sync();return;}
  if(action==='toggleTimeline'){$(id).dataset.compact=$(id).dataset.compact==='true'?'false':'true';b.setAttribute('aria-expanded',$(id).dataset.compact!=='true');return;}
  if(action==='cleanPreview'){V.cleanPreview=!V.cleanPreview;b.setAttribute('aria-pressed',V.cleanPreview);updateInspector();draw();return;}
  if(action==='cancelPick'){V.picking=false;draw();return;}
  const c=selected();if(action==='removeAudio'){commitChange(()=>V.project.music=null);prune();return;}if(!c)throw Error('Selecciona primero una escena o capa.');
  if(action==='lock'){commitChange(()=>c.locked=!c.locked);message(c.locked?'Capa bloqueada. Pulsa el candado para editarla.':'Capa desbloqueada.');return;}
  if(action==='hideLayer'){commitChange(()=>c.hidden=!c.hidden);return;}
  if(action==='compareBefore'||action==='compareAfter'||action==='compareSplit'){V.compare=action==='compareBefore'?'before':action==='compareAfter'?'after':'split';V.original=false;V.picking=false;await ensureSelectedFrame();draw();return;}
  if(action==='original'||action==='isolate'){V[action]=!V[action];V.picking=false;b.setAttribute('aria-pressed',V[action]);await ensureSelectedFrame();draw();return;}
  if(action==='poseStart'||action==='poseEnd'){V.endPose=action==='poseEnd';const row=M.rows(V.project).find(r=>r.scene.id===c.id);if(row)V.time=V.endPose?row.end-.001:row.start+Math.min(.4,M.duration(c)/2);$(id).querySelector('[data-dv=poseStart]').setAttribute('aria-pressed',!V.endPose);$(id).querySelector('[data-dv=poseEnd]').setAttribute('aria-pressed',V.endPose);updateInspector();await seek();return;}
  if(c.locked)throw Error('Desbloquea la capa con el candado antes de editarla.');
  if(action==='trimStart'||action==='trimEnd'){
   const r=[...M.rows(V.project),...M.audioRows(V.project)].find(r=>r.scene.id===c.id),start=action==='trimStart';
   if(!r||V.time-r.start<.25-1e-7||r.end-V.time<.25-1e-7)throw Error('Sitúa el cabezal dentro del clip.');
   if(commitChange(()=>M.trim(c,{...c},start?'start':'end',V.time-(start?r.start:r.end),V.assets.get(c.assetId)?.duration))){
    if(start&&!Object.hasOwn(c,'start'))V.time=r.start;else if(!start)V.time=Math.max(r.start,V.time-1/30);
    await seek();message(start?'Inicio recortado. Puedes deshacer.':'Final recortado. Puedes deshacer.');}return;
  }
  if(action==='keyColor'){await ensureSelectedFrame();return applyKey(b.dataset.color);}
  if(action==='pickColor'||action==='autoColor'){if(!['image','video'].includes(c.kind))throw Error('Selecciona un clip o una imagen.');await ensureSelectedFrame();const source=sourceMap().get(c.id);if(!source)throw Error('Espera a que cargue el fotograma.');if(action==='pickColor'){V.picking=true;draw();message('Toca el color del fondo en la imagen original.');}else{const color=renderer.autoColor(source);if(!color)throw Error('El fondo tiene varios colores. Usa Elegir color en el video para señalar el que quieres quitar.');applyKey(color);}return;}
  if(action==='resetKey'){draftKey(M.keyer());return;}if(action==='resetColor'){commitChange(()=>c.adjust={brightness:0,contrast:0,saturation:0});return;}
  if(action==='resetTransform'){commitChange(()=>{c.transform=M.pose();c.animation={enabled:false,end:M.pose(),easing:'smooth'};c.motion='none';});return;}
  if(['left','right'].includes(action)&&V.project.layers.includes(c)){shiftStack(action==='right'?1:-1);return;}
  const old=structuredClone(V.project);try{const list=V.project.scenes.includes(c)?V.project.scenes:V.project.layers.includes(c)?V.project.layers:V.project.audio,i=list.indexOf(c);
   if(action==='left'&&i>0)[list[i-1],list[i]]=[c,list[i-1]];
   else if(action==='right'&&i<list.length-1)[list[i],list[i+1]]=[list[i+1],c];
   else if(action==='duplicate'){const copy={...structuredClone(c),id:M.uid()};if(V.project.layers.includes(c)){const order=M.stackOrder(V.project);order.splice(order.indexOf(c.id)+1,0,copy.id);V.project.visualOrder=order;}list.splice(i+1,0,copy);V.selected=copy.id;}
   else if(action==='remove'){list.splice(i,1);V.selected=list[Math.min(i,list.length-1)]?.id||null;}
   else if(action==='split')V.selected=M.split(V.project,c.id,V.time);
   const next=M.normalize(V.project,assetList());V.project=old;checkpoint();V.project=next;prune();changed();refresh();await seekSelected();
  }catch(e){V.project=old;V.selected=c.id;refresh();throw e;}
 }
 function installGestures(){
  const canvas=$('dvCanvas'),timeline=$('dvTimelineScroll');let gesture=null;
  let stackDrag=null;
  function beginStack(e,key,element,container){if(stackLocked(key)||V.keyDraft)return false;const items=[...container.querySelectorAll('[data-stack]')].map(el=>({id:el.dataset.stack,el,rect:el.getBoundingClientRect()}));stackDrag={key,element,items,startY:e.clientY,before:null,moved:false};element.setPointerCapture(e.pointerId);return true;}
  function moveStack(e){const g=stackDrag;if(!g||Math.abs(e.clientY-g.startY)<6&&!g.moved)return;g.moved=true;const rows=g.items.filter(r=>r.id!==g.key);g.before=rows.find(r=>e.clientY<r.rect.y+r.rect.height/2)?.id||null;for(const r of g.items){r.el.classList.remove('dv-drop-after');r.el.classList.toggle('dv-drop-before',r.id===g.before);r.el.classList.toggle('dv-dragging',r.id===g.key);}if(!g.before&&rows.length)rows.at(-1).el.classList.add('dv-drop-after');}
  function endStack(cancel=false){const g=stackDrag;if(!g)return;stackDrag=null;for(const r of g.items)r.el.classList.remove('dv-drop-before','dv-drop-after','dv-dragging');if(!g.moved||cancel)return;const ui=M.stackOrder(V.project).reverse().filter(k=>k!==g.key),at=g.before?ui.indexOf(g.before):ui.length;ui.splice(at<0?ui.length:at,0,g.key);commitChange(()=>V.project.visualOrder=ui.reverse());V.suppressClick=true;setTimeout(()=>V.suppressClick=false,120);message('Orden actualizado: lo que está arriba se ve delante.');ensureSelectedFrame().catch(e=>message(e.message,true));}
  $(id).addEventListener('pointerdown',e=>{const b=e.target.closest('[data-stack-drag]');if(!b||e.button!==0||V.busy||V.exporting||V.keyDraft)return;stop();const container=b.closest('#dvLayerStack')||$('dvLayers');if(beginStack(e,b.dataset.stackDrag,b,container)){e.preventDefault();e.stopPropagation();}});
  $(id).addEventListener('pointermove',e=>{if(stackDrag){e.preventDefault();moveStack(e);}});
  $(id).addEventListener('pointerup',()=>endStack());$(id).addEventListener('pointercancel',()=>endStack(true));
  const point=e=>{const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height,ratio:canvas.width/b.width};};
  function finish(cancel=false){if(!gesture)return;const g=gesture;gesture=null;if(!g.moved)return;if(cancel){V.project=g.before;refresh();return;}try{const next=M.normalize(V.project,assetList());V.project=g.before;checkpoint();V.project=next;changed();V.suppressClick=true;setTimeout(()=>V.suppressClick=false,0);refresh();seek().catch(e=>message(e.message,true));}catch(e){V.project=g.before;refresh();message(e.message,true);}}
  canvas.addEventListener('pointerdown',e=>{canvas.focus({preventScroll:true});if(e.button!==0||V.busy||V.exporting||!renderer)return;stop();if(V.keyDraft&&!V.picking)return;const p=point(e);if(V.picking){gesture={type:'pick',x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return;}
   let found=null,resize=false;const bounds=[...renderer.bounds.entries()].reverse();for(const [key,b] of bounds){const dx=p.x-b.x,dy=p.y-b.y,rx=dx*Math.cos(b.angle)+dy*Math.sin(b.angle),ry=-dx*Math.sin(b.angle)+dy*Math.cos(b.angle),margin=12*p.ratio;if(Math.abs(rx)<=b.width/2+margin&&Math.abs(ry)<=b.height/2+margin){found=key;resize=key===V.selected&&Math.abs(Math.abs(rx)-b.width/2)<margin&&Math.abs(Math.abs(ry)-b.height/2)<margin;break;}}
   if(!found){V.selected=null;if(mobileUX?.isMobile())closeTools();updateInspector();draw();return;}if(found!==V.selected&&mobileUX?.isMobile())closeTools();V.selected=found;updateInspector();draw();const c=selected();if(c.locked){message('Capa bloqueada. Pulsa el candado para moverla.');return;}const pose=V.endPose?c.animation.end:c.transform,b=renderer.bounds.get(found);gesture={type:'canvas',before:structuredClone(V.project),x:e.clientX,y:e.clientY,point:p,pose:{...pose},center:b,resize,element:canvas};canvas.setPointerCapture(e.pointerId);e.preventDefault();
  });
  canvas.addEventListener('pointermove',e=>{const g=gesture;if(!g||g.type!=='canvas')return;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;g.moved=true;const p=point(e),c=selected(),pose=V.endPose?c.animation.end:c.transform;
   if(g.resize){const original=Math.hypot(g.point.x-g.center.x,g.point.y-g.center.y);pose.scale=M.number(g.pose.scale*Math.hypot(p.x-g.center.x,p.y-g.center.y)/original,1,.05,4);}else{pose.x=M.number(g.pose.x+(p.x-g.point.x)/canvas.width,.5,-1,2);pose.y=M.number(g.pose.y+(p.y-g.point.y)/canvas.height,.5,-1,2);}if(V.endPose)c.animation.enabled=true;updateInspector();draw();
  });
  canvas.addEventListener('pointerup',e=>{if(gesture?.type==='pick'){const g=gesture;gesture=null;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<12){const p=point(e),color=renderer.pickColor(p.x,p.y);if(color){try{applyKey(color);}catch(err){message(err.message,true);}}else message('Toca un punto dentro del video.');}return;}finish();});canvas.addEventListener('pointercancel',()=>finish(true));
  const hint=$('dvDragPreview');
  function clearDrop(){hint.hidden=true;$(id).querySelectorAll('.dv-drop-target,.dv-insert-before,.dv-dragging').forEach(el=>el.classList.remove('dv-drop-target','dv-insert-before','dv-dragging'));}
  function showDrop(e,text,target){clearDrop();hint.textContent=text;hint.hidden=false;const bounds=$(id).getBoundingClientRect();hint.style.left=Math.max(bounds.left+8,Math.min(e.clientX+12,bounds.right-230))+'px';hint.style.top=Math.max(bounds.top+8,Math.min(e.clientY-48,bounds.bottom-50))+'px';target?.classList.add('dv-drop-target');gesture?.element.classList.add('dv-dragging');}
  const contains=(r,e)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  function dropPlan(e,g){
   const base=$('dvScenes').closest('[data-stack]'),br=base.getBoundingClientRect(),tr=timeline.getBoundingClientRect(),list=$('dvLayerStack'),lr=list.getBoundingClientRect();
   const inList=lr.width>0&&lr.height>0&&contains(lr,e),inTime=contains(tr,e),isBase=V.project.scenes.some(c=>c.id===g.initial.id);
   if(!inList&&!inTime)return {mode:'none',text:'Suelta dentro de Capas o Secuencia'};
   const items=[...$('dvScenes').querySelectorAll('.dv-scene')].filter(el=>el.dataset.id!==g.initial.id),before=items.find(el=>e.clientX<el.getBoundingClientRect().left+el.getBoundingClientRect().width/2),index=before?items.indexOf(before):items.length;
   const centralBase=inTime&&e.clientX>br.left+88&&e.clientY>br.top+br.height*.25&&e.clientY<br.bottom-br.height*.25;
   if((isBase&&inTime&&e.clientY>=br.top&&e.clientY<=br.bottom)||(!isBase&&g.initial.kind!=='text'&&centralBase&&Math.abs(e.clientY-g.y)>14))return {mode:'sequence',index,target:before||base,text:'En secuencia · '+(before?'antes de '+before.textContent.trim():'al final')};
   const container=inList?list:$('dvLayers'),rows=[...container.querySelectorAll('[data-stack]')].filter(el=>el.dataset.stack!==g.initial.id),next=rows.find(el=>e.clientY<el.getBoundingClientRect().top+el.getBoundingClientRect().height/2),key=next?.dataset.stack||null;
   const ui=M.stackOrder(V.project).reverse().filter(k=>k!==g.initial.id),place=key?ui.indexOf(key):ui.length,behind=place>ui.indexOf('base');
   if(isBase){
    const others=M.timeline(V.project).filter(r=>r.scene.id!==g.initial.id).reduce((n,r)=>n+M.duration(r.scene),0);
    const start=Math.abs(e.clientX-g.x)<16?Math.min(g.playhead,Math.max(0,others-M.duration(g.initial))):g.rowStart+(e.clientX-g.x+timeline.scrollLeft-g.scroll)/V.zoom;
    if(g.initial.kind==='image'&&behind)return {mode:'background',target:next||$(id).querySelector('[data-drop=back]'),text:'Usar como fondo · durante todo el vídeo'};
    return {mode:'layer',before:key,start:M.snapTime(V.project,g.initial.id,start,8/V.zoom),target:next||$(id).querySelector('[data-drop=back]'),text:'Superponer · capa '+(behind?'detrás':'delante')};
   }
   return {mode:'order',before:key,target:next||$(id).querySelector('[data-drop=back]'),text:'Ordenar · '+(behind?'detrás de la secuencia':'delante de la secuencia')};
  }
  function finishClip(cancel=false){
   const g=gesture;if(!g||g.type!=='timeline')return;clearDrop();
   if(!g.moved){gesture=null;return;}
   if(cancel||g.plan?.mode==='none'){gesture=null;V.project=g.before;refresh();return;}
   if(!g.plan||g.plan.mode==='time'){finish(cancel);return;}
   gesture=null;V.project=g.before;V.selected=g.initial.id;const plan=g.plan;
   const ok=commitChange(()=>{if(plan.mode==='background')M.asBackground(V.project,V.selected);else if(plan.mode==='layer')M.toLayer(V.project,V.selected,{start:plan.start,before:plan.before});else if(plan.mode==='sequence')M.toSequence(V.project,V.selected,plan.index);else M.placeStack(V.project,V.selected,plan.before);});
   V.suppressClick=true;setTimeout(()=>V.suppressClick=false,120);if(!ok)return;if(!mobileUX?.isMobile())tool('layers');seekSelected().catch(e=>message(e.message,true));message(plan.mode==='background'?'Foto adaptada y colocada detrás durante todo el vídeo. Puedes deshacer.':plan.mode==='sequence'?'Clip colocado en la secuencia.':plan.mode==='layer'?'Clip convertido en capa independiente.':'Orden de capas actualizado; los tiempos se conservan.');
  }
  timeline.addEventListener('dragstart',e=>e.preventDefault());
  timeline.addEventListener('pointerdown',e=>{
   if(e.button!==0||V.busy||V.exporting||V.keyDraft)return;const b=e.target.closest('.dv-layer-bar,.dv-scene');if(!b)return;
   canvas.focus({preventScroll:true});stop();V.selected=b.dataset.id;const c=selected();resetViewing();updateInspector();if(c.locked){message('Desbloquea esta capa antes de moverla.');return;}
   const row=M.rows(V.project).find(r=>r.scene.id===c.id);gesture={type:'timeline',before:structuredClone(V.project),x:e.clientX,y:e.clientY,playhead:V.time,rowStart:row?.start||c.start||0,scroll:timeline.scrollLeft,initial:structuredClone(c),edge:e.target.dataset.edge,element:b};b.setPointerCapture(e.pointerId);e.preventDefault();
  });
  timeline.addEventListener('pointermove',e=>{
   const g=gesture;if(!g||g.type!=='timeline')return;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<7)return;
   if(!g.moved&&!g.edge&&!matchMedia(MOBILE_QUERY).matches)tool('layers');g.moved=true;e.preventDefault();
   const tr=timeline.getBoundingClientRect();if(contains(tr,e)){if(e.clientY>tr.bottom-14)timeline.scrollTop+=8;else if(e.clientY<tr.top+14)timeline.scrollTop-=8;if(e.clientX>tr.right-18)timeline.scrollLeft+=8;else if(e.clientX<tr.left+100)timeline.scrollLeft=Math.max(0,timeline.scrollLeft-8);}
   const c=selected(),base=g.initial,d=M.duration(base),isBase=V.project.scenes.includes(c),delta=Math.round((e.clientX-g.x+timeline.scrollLeft-g.scroll)/V.zoom*100)/100;
   const sourceRow=g.element.closest('[data-stack]')?.getBoundingClientRect(),crossed=sourceRow&&(e.clientY<sourceRow.top-4||e.clientY>sourceRow.bottom+4);
   if(!g.edge&&base.kind!=='audio'&&(isBase||crossed||contains($('dvLayerStack').getBoundingClientRect(),e))){
    if(!isBase){c.start=base.start;c.in=base.in;c.out=base.out;c.duration=base.duration;g.element.style.left=base.start*V.zoom+'px';}
    g.plan=dropPlan(e,g);showDrop(e,g.plan.text,g.plan.target);return;
   }
   g.plan={mode:'time'};
   if(g.edge)M.trim(c,base,g.edge,delta,V.assets.get(c.assetId)?.duration);
   else c.start=Math.max(0,Math.min(180-d,M.snapTime(V.project,c.id,base.start+delta,8/V.zoom)));
   const timeStart=isBase?g.rowStart:c.start;g.element.style.left=timeStart*V.zoom+'px';g.element.style.width=Math.max(24,M.duration(c)*V.zoom)+'px';V.time=timeStart+Math.min(.4,M.duration(c)/2);transport();draw();showDrop(e,(g.edge?'Duración · ':'Inicio · ')+stamp(g.edge?M.duration(c):timeStart),g.element);
  });
  timeline.addEventListener('pointerup',()=>finishClip());timeline.addEventListener('pointercancel',()=>finishClip(true));
  $(id).addEventListener('keydown',e=>{if(e.key==='Escape'&&gesture?.type==='timeline'){e.preventDefault();e.stopPropagation();finishClip(true);}});
  // Files dropped on the canvas appear together; files dropped on the sequence play consecutively.
  for(const area of [canvas.parentElement,$('dvTimeline')]){
   area.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();e.dataTransfer.dropEffect='copy';area.classList.add('dv-file-drop');}});
   area.addEventListener('dragleave',e=>{if(!area.contains(e.relatedTarget))area.classList.remove('dv-file-drop');});
   area.addEventListener('drop',e=>{e.preventDefault();area.classList.remove('dv-file-drop');if(V.keyDraft){message('Confirma o cancela el recorte antes de añadir archivos.',true);return;}const files=[...e.dataTransfer.files];if(!files.length)return;const mode=area===canvas.parentElement?(M.rows(V.project).length?'layer':false):e.target.closest('#dvScenes')?false:'layer';job(()=>addFiles(files,mode));});
  }

 }
 function reset(){V.epoch++;V.cancelled=true;stop();discard();V.owner=null;const root=$(id);if(root&&!root.hidden){root.hidden=true;route?.leave(false,true);V.bridge.leave?.(false,true);}entryFocus=null;}
 window.DivasVideo={init(bridge){V.bridge=bridge;makeUI();route=window.DivasVideoRoute?.({active:()=>!$(id).hidden,open:id=>id?openProject(id):open(),close,report:e=>V.bridge.notify(e)});$(id).querySelector('[data-dv=library]').textContent=bridge.projects&&!studio?'Mis proyectos':'Mis videos';document.addEventListener('click',e=>{const b=e.target.closest('[data-dv-open]');if(!b)return;e.preventDefault();e.stopPropagation();open().then(()=>b.hasAttribute('data-dv-new')?job(newProject):null).catch(err=>V.bridge.notify(err.message));});},open,openProject,restoreRoute:()=>route?.restore(),fromFlyer, summaries,downloadProject,deleteProject,reset};
})();
