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
  return {pictures,catalog,png};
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
    let catalog=[],shown=[],start=0,query=0,queue=[];
    const note=s=>{if(ok())$('#giftStatus').textContent=s};
    dialog.innerHTML=`<div class="dialog-head"><div><h2 id="giftTitle">Regalos de BuzzCast</h2><small>${canAdd?'Añade una capa a tu diseño o descarga el PNG.':'Descarga un PNG o abre Regalos desde tu diseño.'}</small></div><button id="giftClose">Cerrar</button></div>
    <div class="dialog-body">${admin()?`<details id="giftAdmin"><summary>Importar catálogo de Tropical</summary>
      <p>El navegador lee los archivos en este equipo. Se guardan en Divas solo el código, nombre, valor y PNG de cada regalo de BuzzCast con imagen.</p>
      <label>Imágenes de Storage (.zip)<input id="giftStorage" type="file" accept=".zip"></label>
      <label>Base de Tropical (.backup.gz o .sql)<input id="giftSql" type="file" accept=".gz,.sql,.backup"></label>
      <button id="giftAnalyze">Revisar archivos</button> <button class="primary" id="giftPublish" hidden>Guardar en Divas</button>
      <p role="status" id="giftProgress"></p></details>`:''}
      <div class="giftTools"><input type="search" id="giftSearch" placeholder="Buscar nombre o valor en diamantes" aria-label="Buscar regalo"><select aria-label="Ordenar regalos" id="giftSort"><option value="up">Menor valor</option><option value="down">Mayor valor</option><option value="name">Nombre</option></select></div>
      <p id="giftStatus" role="status"></p><section id="giftGrid"></section>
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
        const {data,error}=await client.from('divas_gifts').select('code,png').in('code',items.map(r=>r.code));
        if(!ok()||seq!==query)return;
        if(error)throw error;
        const map=new Map(data.map(r=>[r.code,r.png]));
        note(catalog.length+' regalos · Valores en diamantes');
        items.forEach(r=>{
          const src=map.get(r.code);
          if(!src?.startsWith('data:image/png;base64,iVBORw0KGgo'))return;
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
        });
      }catch{if(seq===query)note('No se pudieron abrir las imágenes. Vuelve a buscar.')}
    }
    function filter(){
      const q=normalize($('#giftSearch').value),order=$('#giftSort').value;
      shown=catalog.filter(r=>normalize(r.name).includes(q)||String(r.diamonds)===q.replace(/\./g,''))
        .sort((a,b)=>(order==='name'?0:(a.diamonds-b.diamonds)*(order==='up'?1:-1))||a.name.localeCompare(b.name,'es'));
      start=0;void draw();
    }
    async function load(){
      note('Consultando catálogo…');catalog=[];
      try{
        for(let n=0;;n+=500){
          const {data,error}=await client.from('divas_gifts').select('code,name,diamonds').order('code').range(n,n+499);
          if(!ok())return;
          if(error)throw error;
          catalog.push(...data);if(data.length<500)break;
        }
        filter();
      }catch{note('No se pudo cargar el catálogo. Cierra y vuelve a abrir Regalos.')}
    }
    let timer;
    $('#giftSearch').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>ok()&&filter(),220)};
    $('#giftSort').onchange=filter;
    for(const [id,step] of [['Prev',-1],['Next',1]])$('#gift'+id).onclick=()=>{
      start+=step*limit;void draw();$('.dialog-body').scrollTop=0;
    };
    if(admin()){
      const reader=window.DivasGiftReader;
      const status=s=>{if(ok())$('#giftProgress').textContent=s};
      const lock=b=>{if(!ok())return;working=b;dialog.querySelectorAll('#giftAdmin button,#giftAdmin input,#giftClose').forEach(el=>el.disabled=b)};
      const reset=()=>{queue=[];$('#giftPublish').hidden=true;status('')};
      $('#giftSql').onchange=$('#giftStorage').onchange=reset;
      $('#giftAnalyze').onclick=async()=>{
        reset();const sql=$('#giftSql').files[0],zip=$('#giftStorage').files[0];
        if(!sql||!zip)return status('Elige la copia de la base y las imágenes de Storage.');
        lock(true);status('Buscando regalos de BuzzCast en este equipo…');
        try{
          const rows=await reader.catalog(sql),files=await reader.pictures(zip);
          if(!ok()||!admin())return;
          queue=rows.filter(r=>files.has(r.key)).map(({key,...item})=>({item,read:files.get(key)}));
          status(rows.length+' regalos de BuzzCast · '+files.size+' imágenes de regalos · '+queue.length+' coincidencias. '+queue.slice(0,4).map(r=>r.item.name+' ♦ '+r.item.diamonds).join(' · '));
          $('#giftPublish').hidden=!queue.length;
        }catch(e){status('Revisión detenida. '+e.message)}finally{lock(false)}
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
