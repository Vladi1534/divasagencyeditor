// El archivo se procesa en este navegador. Solo se sube al confirmar la publicación.
window.createCoverEditor=({$,saved,bucket,dirty,active,media})=>{
  let custom=!!saved.cover_photo,selected='cover',objectURL='',upload=null,seq=0,pending=false,drag;
  const plans=['cover','mobile'],original={cover:'assets/portada/en-vivo.webp',mobile:'assets/portada/en-vivo-movil.webp'};
  const frames={},automatic={};
  const box=$('#coverTools');
  box.innerHTML=`<div class="coverHeading"><h2>Foto de portada</h2><span class="tag" id="coverTag"></span></div>
    <div class="coverLayout">
      <div>
        <div class="coverSizes" role="group" aria-label="Encuadre de la portada">
          <button type="button" id="size-cover" aria-pressed="true">Computador</button>
          <button type="button" id="size-mobile" aria-pressed="false">Celular</button>
        </div>
        <div id="coverStage"><div id="coverMask"><img id="coverImage" alt="Encuadre de la foto de portada" draggable="false"></div>
          <img class="coverHeart" src="assets/portada/corazon.svg" alt=""><span>● LIVE</span></div>
      </div>
      <div class="coverEdit">
        <div class="row">
          <label class="pick" id="coverChoose">Cambiar foto<input type="file" aria-label="Cambiar foto de portada" id="coverUpload" accept="image/jpeg,image/png,image/webp"></label>
          <button type="button" id="restoreCover" class="line" hidden>Usar foto original</button>
        </div>
        <small>JPG, PNG o WebP de hasta 20 MB. Solo se sube cuando publicas.</small>
        <p id="coverState" role="status"></p>
        <div id="coverAdjust" hidden>
          <label for="coverZoom">Acercar <output id="coverLevel"></output></label>
          <input type="range" id="coverZoom" min="100" max="250" step="1">
          <button type="button" id="coverReset">Ajustar automáticamente</button>
        </div>
      </div>
    </div>`;
  const img=$('#coverImage'),stage=$('#coverStage'),msg=$('#coverState'),input=$('#coverUpload'),zoom=$('#coverZoom');
  function notice(s,error=false){msg.textContent=s;msg.classList.toggle('error',error)}
  function draw(){
    const f=frames[selected];
    if(!custom){
      img.style.cssText='';img.src=original[selected];
    }else media.frame(img,f);
    zoom.value=f.zoom;$('#coverLevel').textContent=f.zoom+'%';
    stage.dataset.size=selected;stage.classList.toggle('movable',custom);
    $('#restoreCover').hidden=$('#coverAdjust').hidden=!custom;
    $('#coverTag').textContent=upload?'Sin publicar':custom?'Personalizada':saved.cover_photo?'Se restaurará':'Original';
    for(const p of plans)$('#size-'+p).setAttribute('aria-pressed',String(selected===p));
  }
  const hint=()=>notice(custom?'Arrastra la foto y ajusta el zoom. Cada pantalla guarda su propio encuadre.':'Elige una foto y revisa cómo queda en ambos tamaños antes de publicar.');
  for(const p of plans){
    automatic[p]=media.crop({},p);frames[p]=media.crop(saved,p);
    $('#size-'+p).onclick=()=>{selected=p;draw()};
  }
  function change(f){Object.assign(frames[selected],f);dirty();draw()}
  zoom.oninput=()=>change({zoom:Number(zoom.value)});
  $('#coverReset').onclick=()=>change(automatic[selected]);
  stage.onpointerdown=e=>{
    if(!custom||!img.naturalWidth||pending||!e.isPrimary||e.button!==0)return;
    const w=stage.clientWidth,h=stage.clientHeight,f=frames[selected];
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*f.zoom/100;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:img.naturalWidth*scale-w,dy:img.naturalHeight*scale-h,start:{...f}};
    stage.setPointerCapture(e.pointerId);
  };
  stage.onlostpointercapture=()=>drag=null;
  stage.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const d=drag;
    change({x:d.dx>1?media.clamp(d.start.x-(e.clientX-d.x)*100/d.dx,0,100):d.start.x,
      y:d.dy>1?media.clamp(d.start.y-(e.clientY-d.y)*100/d.dy,0,100):d.start.y});
  };
  stage.tabIndex=0;stage.setAttribute('aria-label','Mover la foto con las flechas');
  stage.onkeydown=e=>{
    if(!custom||!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return;
    e.preventDefault();const f=frames[selected];
    change({x:media.clamp(f.x+(e.key==='ArrowLeft'?3:e.key==='ArrowRight'?-3:0),0,100),
      y:media.clamp(f.y+(e.key==='ArrowUp'?3:e.key==='ArrowDown'?-3:0),0,100)});
  };
  function release(){if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';upload=null}
  $('#restoreCover').onclick=()=>{
    seq++;pending=false;release();custom=false;
    for(const p of plans)frames[p]=media.crop({},p);
    draw();hint();dirty();
  };
  async function optimized(file){
    const url=URL.createObjectURL(file),raw=new Image();
    try{raw.src=url;await raw.decode()}finally{URL.revokeObjectURL(url)}
    const w=raw.naturalWidth,h=raw.naturalHeight;
    if(!w||!h||w*h>64000000)throw Error();
    const c=document.createElement('canvas'),s=Math.min(1,2048/Math.max(w,h));
    c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.fillStyle='#ffe2eb';
    ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(raw,0,0,c.width,c.height);
    const blob=(type,q)=>new Promise(resolve=>c.toBlob(resolve,type,q));
    let data=await blob('image/webp',.91);
    if(!data||data.type!=='image/webp'||data.size>4194304)data=await blob('image/jpeg',.86);
    if(!data||data.size>4194304)throw Error();
    let face;
    // Detección local opcional. La foto nunca se manda a un servicio de reconocimiento.
    if('FaceDetector'in window)try{
      const detector=new FaceDetector({fastMode:true,maxDetectedFaces:1});
      const hits=await Promise.race([detector.detect(c),new Promise(r=>setTimeout(()=>r([]),900))]);
      face=hits[0]?.boundingBox;
    }catch{}
    const plan={};
    for(const key of plans){
      const ratio=key==='cover'?1.47:1.37;
      const visibleW=Math.min(1,ratio*c.height/c.width),visibleH=Math.min(1,c.width/c.height/ratio);
      const center=(point,space,target)=>space>=.995?50:media.clamp((point-target*space)*100/(1-space),0,100);
      plan[key]=face?{x:center((face.x+face.width/2)/c.width,visibleW,key==='cover'?.60:.5),
        y:center((face.y+face.height/2)/c.height,visibleH,.4),zoom:100}:media.crop({},key);
    }
    c.width=c.height=1;
    return {data,plan,small:w<900||h<550};
  }
  input.onchange=async()=>{
    const file=input.files[0];input.value='';if(!file)return;
    if(!/^image\/(jpeg|webp|png)$/.test(file.type)||!file.size||file.size>20000000){
      notice('Elige una foto JPG, PNG o WebP de hasta 20 MB.',true);return;
    }
    const token=++seq;pending=true;notice('Preparando los dos encuadres…');
    try{
      const {data,plan,small}=await optimized(file);
      if(token!==seq||!active())return;
      release();upload=data;objectURL=URL.createObjectURL(data);img.src=objectURL;custom=true;
      for(const key of plans){automatic[key]=plan[key];frames[key]={...plan[key]}}
      draw();hint();dirty();
      if(small)notice('Esta foto puede perder nitidez al ampliarla. Revisa los dos encuadres antes de publicar.');
    }catch{if(token===seq)notice('No se pudo abrir esta foto. Prueba con otra imagen JPG, PNG o WebP.',true)}
    finally{if(token===seq)pending=false}
  };
  draw();hint();
  if(custom){
    const token=seq;
    notice('Abriendo la foto publicada…');
    bucket.createSignedUrl(saved.cover_photo,3600).then(({data,error})=>{
      if(token!==seq||!active())return;
      if(error||!data?.signedUrl)throw Error();
      img.src=data.signedUrl;hint();
    }).catch(()=>{if(token===seq)notice('No se pudo mostrar la foto publicada. Sigue guardada. Puedes reemplazarla o volver a la original.',true)});
  }
  return {
    read(row){
      if(pending){notice('Espera a que termine el ajuste de la foto.');return false}
      row.cover_photo=custom&&!upload?saved.cover_photo:null;
      for(const key of plans)for(const k of ['x','y','zoom'])row[key+'_'+k]=frames[key][k];
      return true;
    },
    get blob(){return upload},
    get preview(){return objectURL},
    close(){seq++;release()}
  };
};
