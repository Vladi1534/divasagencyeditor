(() => {
  const $=q=>document.querySelector(q);
  const api='https://nmwdjakqzssccceedfif.supabase.co';
  const headers={apikey:'sb_publishable_ZgAjzfGBgEjj0p2Cjazzhg_FND3vIi-'};
  const dialog=$('#guideDialog'), video=dialog.querySelector('video'), status=dialog.querySelector('p');
  const keys=['buzzcast','salsa','cafe'];
  const isPreview=window.parent!==window && new URLSearchParams(location.search).get('preview')==='1';
  const media=window.DivasMedia;
  const mount=$('#tikPlayer'),source=$('#tikSource');
  const tiktok='https://www.tiktok.com';
  let ticket=0,timer,embed;
  function stop(){
    ++ticket;clearTimeout(timer);embed=null;
    mount.replaceChildren();mount.hidden=true;source.hidden=true;source.removeAttribute('href');
    video.pause();video.hidden=true;video.removeAttribute('src');video.load();
    dialog.classList.remove('vertical');status.textContent='';
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{if(!dialog.open)stop()};
  video.onerror=()=>{if(dialog.open&&!video.hidden)status.textContent='No se pudo reproducir la guía. Inténtalo de nuevo.'};
  async function signed(bucket,path){
    const res=await fetch(api+'/storage/v1/object/sign/'+bucket+'/'+path,{
      method:'POST',headers:{...headers,'Content-Type':'application/json'},credentials:'omit',
      body:JSON.stringify({expiresIn:3600})
    });
    if(!res.ok)throw Error();
    const {signedURL}=await res.json();
    if(!signedURL?.startsWith('/object/sign/'+bucket+'/'))throw Error();
    return api+'/storage/v1'+signedURL;
  }
  // El reproductor de TikTok se crea exclusivamente al pulsar el logo.
  function playPost(id,name){
    const player=document.createElement('iframe');
    player.title='Video de '+name+' · Divas Agency';
    player.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';
    player.allowFullscreen=true;
    player.referrerPolicy='strict-origin-when-cross-origin';
    player.src=tiktok+'/player/v1/'+id+'?autoplay=1&controls=1&rel=0&music_info=0&description=0';
    mount.hidden=false;source.hidden=false;source.href=media.watch(id);
    dialog.classList.add('vertical');embed=player;
    timer=setTimeout(()=>{if(embed===player)status.textContent='Si no comienza, pulsa ▶ o abre el video en TikTok.'},9000);
    mount.replaceChildren(player);
  }
  addEventListener('message',e=>{
    if(!embed||!dialog.open||e.origin!==tiktok||e.source!==embed.contentWindow||!e.data?.['x-tiktok-player'])return;
    const {type,value}=e.data;
    if(type==='onPlayerReady'){
      clearTimeout(timer);status.textContent='';
    }else if(type==='onStateChange'&&Number(value)===1){
      clearTimeout(timer);status.textContent='';
    }else if(type==='onPlayerError'||type==='onError'){
      clearTimeout(timer);
      status.textContent=value?.errorCode===3002?'Pulsa ▶ para iniciar el video.':'No se pudo iniciar aquí. Puedes verlo directamente en TikTok.';
    }
  });
  async function openGuide(key,name,path,local,id){
    stop();
    const turn=ticket;
    $('#guideTitle').textContent=!path&&!local&&id===media.defaults[key]?media.descriptions[key]:'Conoce '+name;
    status.textContent='Preparando video…';dialog.showModal();
    if(!path&&!local){playPost(id,name);return}
    try{
      const src=local||await signed('divas-guides',path);
      if(turn!==ticket||!dialog.open)return;
      status.textContent='';video.hidden=false;video.src=src;
      video.play().catch(()=>{if(turn===ticket&&dialog.open&&!video.error)status.textContent='Pulsa ▶ para iniciar el video.'});
    }catch{if(turn===ticket)status.textContent='La guía no está disponible en este momento. Vuelve a intentarlo.'}
  }
  const original=$('.photo picture'),mobile=matchMedia('(max-width:760px)');
  let coverToken=0,adjust;
  function coverFit(){adjust?.()}
  mobile.addEventListener('change',coverFit);
  const previewBlob=url=>isPreview&&typeof url==='string'&&url.startsWith('blob:'+location.origin+'/')?url:null;
  async function cover(data,local){
    const key=++coverToken,blob=previewBlob(local.cover);
    const stock=()=>{adjust=null;$('.photo picture').replaceWith(original)};
    if(!blob&&!media.coverPath(data.cover_photo)){stock();return}
    try{
      const img=new Image();img.alt='';img.src=blob||await signed('divas-covers',data.cover_photo);
      await img.decode();
      if(key!==coverToken)return;
      const picture=document.createElement('picture');picture.className='custom-cover';picture.append(img);
      adjust=()=>media.frame(img,media.crop(data,mobile.matches?'mobile':'cover'));
      adjust();$('.photo picture').replaceWith(picture);
    }catch{if(key===coverToken)stock()}
  }
  function links(data,local={}){
    let count=0;
    document.querySelectorAll('.apps li').forEach((li,i)=>{
      const key=keys[i],file=data[key],name=li.textContent.trim();
      const blob=previewBlob(local[key]),id=media.post(data,key);
      const path=typeof file==='string'&&file.startsWith(key+'/')&&/^\w+\/[\da-f-]{36}\.(mp4|webm)$/.test(file)?file:null;
      const prev=li.querySelector('button');
      if(!blob&&!path&&!id){if(prev)prev.replaceWith(...prev.childNodes);return}
      const b=prev||document.createElement('button');
      if(!prev){
        b.className='app-guide';b.setAttribute('aria-label','Ver video de '+name);
        b.append(...li.childNodes);li.append(b);
      }
      b.title=(!path&&!blob&&id===media.defaults[key])?media.descriptions[key]:'Ver video de '+name;
      b.onclick=()=>openGuide(key,name,path,blob,id);
      count++;
    });
    $('#playHint').hidden=!count;
  }
  function render(data,local={}){
    if(!data)return;
    for(const k of ['headline','signature','invitation'])if(data[k])$('#'+k).textContent=data[k];
    if(data.intro)$('.intro').textContent=data.intro;
    document.querySelectorAll('.questions p').forEach((p,i)=>{if(i<3&&data['faq'+(i+1)])p.textContent=data['faq'+(i+1)]});
    if(/^[1-9]\d{6,14}$/.test(data.whatsapp)){
      document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{
        a.href='https://wa.me/'+data.whatsapp+a.search;
        const span=a.querySelector('span b')?.parentElement;
        if(span)span.lastChild.textContent='+'+data.whatsapp;
      });
    }
    if(/^[\w.]{2,24}$/.test(data.tiktok)){
      document.querySelectorAll('a[href^="https://www.tiktok.com/"]').forEach(a=>{
        a.href='https://www.tiktok.com/@'+data.tiktok;
        const span=a.querySelector('span b')?.parentElement;
        if(span)span.lastChild.textContent='@'+data.tiktok;
      });
    }
    links(data,local);void cover(data,local);
    if(data.headline!=='Brilla en vivo'||data.signature!=='con Divas'){
      function fit(){
        const h=$('#titulo');h.style.fontSize='';
        const w=Math.max($('#headline').offsetWidth,$('#signature').offsetWidth);
        const available=Math.min(innerWidth*(innerWidth<=760?.82:.44),680);
        if(w>available)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*available/w+'px';
      }
      document.fonts.ready.then(fit);addEventListener('resize',fit);
    }
  }
  if(isPreview){
    addEventListener('message',event=>{
      if(event.source===window.parent && event.origin===location.origin && event.data?.type==='divas-preview')
        render(event.data.data,event.data.local);
    });
    document.addEventListener('click',e=>{if(e.target.closest('a:not([href^="#"])'))e.preventDefault()});
  }else if(['https://divas-agency.com','https://www.divas-agency.com','https://divasagencyeditor.v-jimenez-moroni.workers.dev'].includes(location.origin)){
    const fallback=setTimeout(()=>links({}),4500);
    fetch(api+'/rest/v1/divas_landing?select=*&limit=1',{headers,credentials:'omit',cache:'no-store'})
      .then(r=>r.ok?r.json():[]).then(rows=>rows?.[0]?render(rows[0]):links({})).catch(()=>links({})).finally(()=>clearTimeout(fallback));
  }
})();
