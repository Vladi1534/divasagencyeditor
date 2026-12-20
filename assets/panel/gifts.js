// El respaldo nunca se envía al servidor. Solo se descomprimen las imágenes del catálogo elegido.
window.DivasGiftReader=(()=>{
  const view=async(f,a,b)=>new DataView(await f.slice(a,b).arrayBuffer());
  const reject=s=>{throw new Error(s)};
  async function pictures(zip){
    const end=await view(zip,Math.max(0,zip.size-65557),zip.size);
    let i=end.byteLength-22;
    while(i>=0&&end.getUint32(i,true)!==0x06054b50)i--;
    if(i<0)reject('El archivo de imágenes debe ser el ZIP de Storage.');
    const off=end.getUint32(i+16,true),size=end.getUint32(i+12,true);
    if(size>48000000||off+size>zip.size)reject('Directorio ZIP demasiado grande.');
    const dir=await view(zip,off,off+size), files=new Map(), decoder=new TextDecoder();
    for(let p=0;p<size;){
      if(dir.getUint32(p,true)!==0x02014b50)reject('El directorio del ZIP está incompleto.');
      const u=n=>dir.getUint16(p+n,true),v=n=>dir.getUint32(p+n,true);
      const path=decoder.decode(new Uint8Array(dir.buffer,p+46,u(28))).replaceAll('\\','/');
      const m=path.match(/(?:^|\/)regalos\/(?:[^/]+\/)*?([a-z0-9_-]+)\.(?:png|jpe?g|webp|gif)(?:\/[a-z0-9-]+)?$/i);
      if(m&&!path.includes('__MACOSX')&&!path.includes('..')&&v(24)>0){
        const offset=v(42),method=u(10),length=v(20),bytes=v(24);
        files.set(m[1],async()=>{
          if(length>20000000||bytes>20000000||![0,8].includes(method))reject('Formato o tamaño de imagen no admitido.');
          const hd=await view(zip,offset,offset+30);
          if(hd.getUint32(0,true)!==0x04034b50)reject('Cabecera de imagen dañada.');
          const start=offset+30+hd.getUint16(26,true)+hd.getUint16(28,true);
          const slice=zip.slice(start,start+length);
          if(!method)return slice;
          const reader=slice.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
          let total=0;const parts=[];
          for(;;){const {value,done}=await reader.read();if(done)break;total+=value.length;
            if(total>bytes){await reader.cancel();reject('Tamaño incorrecto.')}parts.push(value)}
          return new Blob(parts);
        });
      }
      p+=46+u(28)+u(30)+u(32);
    }
    return files;
  }
  async function catalog(file){
    const gzip=(await view(file,0,2)).getUint16(0)===0x1f8b;
    let stream=file.stream();
    if(gzip)stream=stream.pipeThrough(new DecompressionStream('gzip'));
    const reader=stream.pipeThrough(new TextDecoderStream()).getReader();
    let buffer='',cols=null;const rows=[];
    try{
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        const lines=(buffer+value).split('\n');buffer=lines.pop();
        for(let line of lines){
          if(!cols){
            const head=line.length<4000&&line.match(/^COPY\s+"?public"?\."?regalos"?\s*\(([^)]+)\)\s+FROM stdin;/i);
            if(!head)continue;
            cols=head[1].replaceAll('"','').split(',').map(s=>s.trim().toLowerCase());
            if(!['id','nombre','diamantes','app_id'].every(k=>cols.includes(k)))reject('Faltan columnas del catálogo de regalos.');
            continue;
          }
          line=line.replace(/\r$/,'');
          if(line==='\\.')return rows;
          const parts=line.split('\t'),get=k=>parts[cols.indexOf(k)]||'';
          if(get('app_id').trim().toLowerCase()!=='buzzcast')continue;
          const code=get('id'),name=get('nombre').replace(/\\[nrt]/g,' ').replaceAll('\\\\','\\').trim();
          const diamonds=Number(get('diamantes'));
          if(!/^[a-z0-9_-]{1,70}$/i.test(code)||!name||name==='\\N'||name.length>150||!get('diamantes')||!Number.isSafeInteger(diamonds)||diamonds<0)continue;
          const key=get('imagen_url').match(/\/regalos\/([a-z0-9_-]+)\.(?:png|jpe?g|webp|gif)(?:\?|$)/i)?.[1]||code;
          rows.push({code,name,diamonds,key});
        }
        if(buffer.length>1000000&&!cols)buffer=' '+buffer.slice(-1);
      }
    }finally{await reader.cancel().catch(()=>{})}
    reject('No se encontró el catálogo completo de regalos en la copia SQL.');
  }
  async function png(file){
    const img=await createImageBitmap(file);
    try{
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,512/Math.max(img.width,img.height));
      canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
      const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/png');
    }finally{img.close()}
  }
  // Vista no destructiva de las capturas de BuzzCast. Los distintivos y los candados
  // superpuestos se conservan. Nunca se sobrescribe el PNG de la ficha original.
  async function icon(src){
    const img=new Image();img.src=src;await img.decode();
    const w=img.naturalWidth,h=img.naturalHeight;
    if(w<60||h<68||w>900||h>900)return src;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
    const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
    const rgb=(x,y)=>[0,1,2].map(j=>data[(y*w+x)*4+j]);
    const corners=[0,w-1,(h-1)*w,w*h-1];
    if(corners.some(i=>data[i*4+3]<200))return src;
    const rows=Array.from({length:h},(_,y)=>{
      const edge=[.01,.025,.045,.07,.93,.955,.975,.99].map(f=>rgb(Math.floor(f*w),y));
      const bg=[0,1,2].map(i=>median(edge.map(v=>v[i])));
      let white=0,light=0;
      for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        if(Math.max(data[i],data[i+1],data[i+2])>102)light++;
        if(Math.min(data[i],data[i+1],data[i+2])>145)white++;
      }
      return {bg,white:white/w,light:light/w};
    });
    const floor=Math.floor,base=[0,1,2].map(i=>median(rows.map(r=>r.bg[i])));
    let top=0,cut=h,left=0,right=w;
    const potion=base[2]>175&&base[1]>70&&base[0]<172&&rows[floor(.32*h)].white>.3;
    if(potion){
      // La tarjeta promocional tiene un marco azul y un recuadro blanco.
      top=floor(.095*h);cut=floor(.66*h);left=floor(w*.12);right=w-left;
    }else if(Math.max(...base)<90){
      // Buscar el espacio entre el dibujo y el rótulo blanco. Se excluye la fila de precio.
      let peak=floor(.71*h),score=0;
      for(let y=floor(.59*h);y<floor(.81*h);y++){
        const weight=(rows[y-1].white+rows[y].white+rows[y+1].white)*(1-2.5*Math.abs(y/h-.705));
        if(weight>score){peak=y;score=weight}
      }
      if(score<.045)return src;
      cut=peak;
      while(cut>h*.44&&(rows[cut].light>.009||rows[cut-1].light>.009))cut--;
      if(cut<=h*.44||cut>h*.75)cut=floor(.62*h);
      while(cut>h*.5&&rows[cut-1].light<.008)cut--;
    }else return src;
    let minX=w,minY=h,maxX=-1,maxY=-1;
    for(let y=top;y<cut;y++){
      const bg=potion?[255,255,255]:rows[y].bg.map((v,i)=>Math.abs(v-base[i])>22?base[i]:v);
      for(let x=left;x<right;x++){
        const i=4*(y*w+x);
        const diff=Math.max(Math.abs(data[i]-bg[0]),Math.abs(data[i+1]-bg[1]),Math.abs(data[i+2]-bg[2]));
        const t=Math.max(0,Math.min(1,(diff-(potion?13:16))/(potion?36:45)));
        const alpha=t*t*(3-2*t);
        if(alpha>0&&alpha<1)for(let j=0;j<3;j++)data[i+j]=bg[j]+(data[i+j]-bg[j])/Math.max(.35,alpha);
        data[i+3]=Math.round(alpha*255);
        if(alpha>.1){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
      }
    }
    if(maxX-minX<12||maxY-minY<12)return src;
    ctx.putImageData(pixels,0,0);
    const out=document.createElement('canvas');out.width=maxX-minX+5;out.height=maxY-minY+5;
    out.getContext('2d').drawImage(c,minX,minY,out.width-4,out.height-4,2,2,out.width-4,out.height-4);
    return out.toDataURL('image/png');
  }
  return {pictures,catalog,png,icon};
})();

window.createDivasGifts=function({session,admin,esc,insert}){
  const dialog=document.createElement('dialog');dialog.id='giftGallery';dialog.setAttribute('aria-labelledby','giftTitle');
  document.body.append(dialog);
  const $=s=>dialog.querySelector(s),fmt=n=>n.toLocaleString('es-CL');
  let generation=0,working=false;
  dialog.addEventListener('cancel',e=>{if(working)e.preventDefault()});
  dialog.onclose=()=>{generation++;dialog.replaceChildren();working=false};
  return async function open(canAdd=false){
    const a=session(),uid=a.user?.id,client=a.client,epoch=a.epoch,gen=++generation;
    const ok=()=>gen===generation&&dialog.open&&session().user?.id===uid&&session().member?.active&&session().epoch===epoch;
    let catalog=[],shown=[],start=0,query=0,queue=[],missing=[],cache=new Map();
    const note=s=>{if(ok())$('#giftStatus').textContent=s};
    dialog.innerHTML=`<div class="dialog-head"><div><h2 id="giftTitle">Regalos de BuzzCast</h2><small>${canAdd?'Añade una capa a tu diseño o descarga el PNG.':'Descarga un PNG o abre Regalos desde tu diseño.'}</small></div><button class="dgTrigger" type="button" data-guide="gifts" aria-label="Guía de regalos" title="Guía de regalos"></button><button id="giftClose">Cerrar</button></div>
    <div class="dialog-body">${admin()?`<details id="giftAdmin"><summary>Importar catálogo de Tropical</summary>
      <p>El navegador lee los archivos en este equipo. Se guardan solo código, nombre, valor y PNG de los regalos de BuzzCast. Puedes añadir las fichas sin imagen por separado.</p>
      <label>Imágenes de Storage (.zip)<input id="giftStorage" type="file" accept=".zip"></label>
      <label>Base de Tropical (.backup.gz o .sql)<input id="giftSql" type="file" accept=".gz,.sql,.backup"></label>
      <button id="giftAnalyze">Revisar archivos</button> <button class="primary" id="giftPublish" hidden>Guardar en Divas</button>
      <button id="giftMissing" hidden>Añadir fichas sin imagen</button><p role="status" id="giftProgress"></p></details>`:''}
      <div class="giftTools"><input type="search" id="giftSearch" placeholder="Buscar nombre o valor en diamantes" aria-label="Buscar regalo"><select aria-label="Ordenar regalos" id="giftSort"><option value="up">Menor valor</option><option value="down">Mayor valor</option><option value="name">Nombre</option></select></div>
      <div class="giftMode"><select id="giftMode" aria-label="Presentación del regalo"><option value="icon">Icono para flyer</option><option value="original">Tarjeta original</option></select>
      <label><input type="checkbox" id="withPicture" checked> Solo con imagen</label></div>
      <small id="giftHelp">Recorte automático. Si falta un detalle, selecciona Tarjeta original.</small><p id="giftStatus" role="status"></p><section id="giftGrid"></section>
      <div class="giftTools"><button id="giftPrev">Anterior</button><span id="giftPage"></span><button id="giftNext">Siguiente</button></div></div>`;
    $('#giftClose').onclick=()=>dialog.close();dialog.showModal();
    const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const limit=16;
    async function draw(){
      const seq=++query,items=shown.slice(start,start+limit);
      $('#giftPrev').disabled=start===0;$('#giftNext').disabled=shown.length<=start+limit;
      $('#giftPage').textContent=items.length?(start+1)+' – '+(start+items.length)+' de '+shown.length:'';
      $('#giftGrid').replaceChildren();
      if(!items.length)return note(catalog.length?'No encontramos ese regalo.':'Aún no hay regalos publicados.');
      note('Cargando imágenes…');
      try{
        const needed=items.filter(r=>r.has_image!==false&&!cache.has(r.code)).map(r=>r.code);
        if(needed.length){
          const {data,error}=await client.from('divas_gifts').select('code,png').in('code',needed);
          if(!ok()||seq!==query)return;
          if(error)throw error;
          for(const r of data)cache.set(r.code,r.png);
        }
        const crop=$('#giftMode').value==='icon';
        $('#giftHelp').hidden=!crop;
        note(catalog.filter(r=>r.has_image!==false).length+' con imagen · '+catalog.length+' en catálogo · Valores en diamantes');
        for(const r of items){
          let src=cache.get(r.code);
          if(!src?.startsWith('data:image/png;base64,iVBORw0KGgo')){
            const entry=document.createElement('article');
            entry.innerHTML=`<strong>${esc(r.name)}</strong><span>♦ ${fmt(r.diamonds)}</span><small>Sin imagen en Tropical</small>`;
            if(admin()){
              const label=document.createElement('label');label.textContent='Añadir imagen';
              const input=document.createElement('input');input.type='file';input.accept='image/png,image/webp,image/jpeg';input.style.width='100%';
              input.onchange=async()=>{
                const file=input.files[0];
                if(!ok()||!admin()||!file)return;
                try{
                  if(file.size>10000000)throw Error();
                  const png=await window.DivasGiftReader.png(file);
                  if(!ok()||!admin()||!confirm('¿Guardar esta imagen en '+r.name+' para el equipo?'))return;
                  const {error}=await client.from('divas_gifts').update({png}).eq('code',r.code).is('png',null).select('code').single();
                  if(error)throw error;
                  if(ok()){r.has_image=true;cache.set(r.code,png);await draw()}
                }catch{note('No se pudo añadir la imagen. Elige un PNG o JPG de hasta 10 MB.')}
              };
              label.append(input);entry.append(label);
            }
            $('#giftGrid').append(entry);continue;
          }
          if(crop)src=await window.DivasGiftReader.icon(src).catch(()=>src);
          if(!ok()||seq!==query)return;
          const card=document.createElement('article'),fileName=r.name.replace(/[^a-zA-Z0-9À-ÿ _-]/g,'')+' - '+r.diamonds+'.png';
          card.innerHTML=`<img alt=""><strong>${esc(r.name)}</strong><span>♦ ${fmt(r.diamonds)}</span>${canAdd?'<button class="primary">Añadir al flyer</button>':''}<a>Descargar PNG</a>`;
          card.querySelector('img').src=src;
          const link=card.querySelector('a');link.href=src;link.download=fileName;
          if(canAdd)card.querySelector('button').onclick=async()=>{
            if(!ok())return;
            try{
              const bytes=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0));
              await insert(new File([bytes],fileName,{type:'image/png'}));if(ok())dialog.close();
            }catch(e){note(e.message)}
          };
          $('#giftGrid').append(card);
        }
        if(cache.size>48)cache=new Map(items.map(r=>[r.code,cache.get(r.code)]));
      }catch{if(seq===query)note('No se pudieron abrir las imágenes. Vuelve a buscar.')}
    }
    function filter(){
      const q=normalize($('#giftSearch').value),order=$('#giftSort').value;
      shown=catalog.filter(r=>!$('#withPicture').checked||r.has_image!==false).filter(r=>normalize(r.name).includes(q)||String(r.diamonds)===q.replace(/\./g,''))
        .sort((a,b)=>(order==='name'?0:(a.diamonds-b.diamonds)*(order==='up'?1:-1))||a.name.localeCompare(b.name,'es'));
      start=0;void draw();
    }
    async function load(){
      note('Consultando catálogo…');catalog=[];cache.clear();
      try{
        for(let n=0;;n+=500){
          const {data,error}=await client.from('divas_gifts').select('code,name,diamonds,has_image').order('code').range(n,n+499);
          if(!ok())return;
          if(error)throw error;
          catalog.push(...data);if(data.length<500)break;
        }
        filter();
      }catch{note('No se pudo cargar el catálogo. Cierra y vuelve a abrir Regalos.')}
    }
    let timer;
    $('#giftSearch').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>ok()&&filter(),220)};
    $('#giftSort').onchange=$('#withPicture').onchange=filter;
    $('#giftMode').onchange=draw;
    for(const [id,step] of [['Prev',-1],['Next',1]])$('#gift'+id).onclick=()=>{
      start+=step*limit;void draw();$('.dialog-body').scrollTop=0;
    };
    if(admin()){
      const reader=window.DivasGiftReader;
      const status=s=>{if(ok())$('#giftProgress').textContent=s};
      const lock=b=>{if(!ok())return;working=b;dialog.querySelectorAll('#giftAdmin button,#giftAdmin input,#giftClose').forEach(el=>el.disabled=b)};
      const reset=()=>{queue=[];missing=[];$('#giftMissing').hidden=true;$('#giftPublish').hidden=true;status('')};
      $('#giftSql').onchange=$('#giftStorage').onchange=reset;
      $('#giftAnalyze').onclick=async()=>{
        reset();const sql=$('#giftSql').files[0],zip=$('#giftStorage').files[0];
        if(!sql||!zip)return status('Elige la copia de la base y las imágenes de Storage.');
        lock(true);status('Buscando regalos de BuzzCast en este equipo…');
        try{
          const rows=await reader.catalog(sql),files=await reader.pictures(zip);
          if(!ok()||!admin())return;
          queue=rows.filter(r=>files.has(r.key)).map(({key,...item})=>({item,read:files.get(key)}));
          const existing=new Set(catalog.map(v=>v.code));
          missing=rows.filter(r=>!files.has(r.key)&&!existing.has(r.code)).map(({code,name,diamonds})=>({code,name,diamonds}));
          $('#giftMissing').hidden=!missing.length;
          $('#giftMissing').textContent='Añadir '+missing.length+' fichas sin imagen';
          status(rows.length+' regalos de BuzzCast · '+files.size+' imágenes de regalos · '+queue.length+' coincidencias. '+queue.slice(0,4).map(r=>r.item.name+' ♦ '+r.item.diamonds).join(' · '));
          $('#giftProgress').textContent+=' · Sin archivo asociado: '+missing.length+'. '+missing.slice(0,3).map(v=>v.name+' ♦ '+v.diamonds).join(' · ');
          $('#giftPublish').hidden=!queue.length;
        }catch(e){status('Revisión detenida. '+e.message)}finally{lock(false)}
      };
      $('#giftMissing').onclick=async()=>{
        if(!missing.length||!ok()||!admin()||working)return;
        lock(true);
        try{
          const {error}=await client.from('divas_gifts').upsert(missing,{onConflict:'code',ignoreDuplicates:true});
          if(error)throw error;
          if(!ok())return;
          $('#giftMissing').hidden=true;
          status('Fichas sin imagen guardadas. Desmarca Solo con imagen para consultarlas o añadir su PNG.');
          await load();
        }catch{status('No fue posible guardar las fichas. Vuelve a revisar los archivos.')}finally{lock(false)}
      };
      $('#giftPublish').onclick=async()=>{
        if(!queue.length||!ok()||!admin()||working)return;
        lock(true);let done=0,failed=0,size=0,chunk=[];
        async function send(){
          if(!chunk.length)return;
          if(!ok()||!admin())throw Error();
          const {error}=await client.from('divas_gifts').upsert(chunk,{onConflict:'code'});
          if(error)throw error;
          done+=chunk.length;size=0;chunk=[];status('Guardados '+done+' de '+queue.length+' regalos…');
        }
        try{
          for(const {item,read} of queue){
            if(!ok()||!admin())return;
            let png;try{png=await reader.png(await read())}catch{failed++;continue}
            if(size+png.length>1450000||chunk.length>=15)await send();
            chunk.push({...item,png});size+=png.length;
          }
          await send();if(!ok())return;
          reset();$('#giftSql').value=$('#giftStorage').value='';
          status('Guardados '+done+' regalos de BuzzCast en Divas. Imágenes no legibles: '+failed+'.');
        }catch{status('Se guardaron '+done+'. Reintenta para completar la importación sin duplicados.')}
        finally{lock(false);if(ok())await load()}
      };
    }
    await load();
  };
};
