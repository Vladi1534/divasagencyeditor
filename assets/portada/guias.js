(() => {
  const $=q=>document.querySelector(q);
  const api='https://nmwdjakqzssccceedfif.supabase.co';
  const headers={apikey:'sb_publishable_ZgAjzfGBgEjj0p2Cjazzhg_FND3vIi-'};
  const dialog=$('#guideDialog'), video=dialog.querySelector('video'), status=dialog.querySelector('p');
  const keys=['buzzcast','salsa','cafe'];
  const isPreview=window.parent!==window && new URLSearchParams(location.search).get('preview')==='1';
  let ticket=0;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{ticket++;video.pause();video.removeAttribute('src');video.load()};
  video.onerror=()=>{if(dialog.open)status.textContent='No se pudo reproducir la guía. Inténtalo de nuevo.'};
  async function openGuide(name,path,local){
    const turn=++ticket;
    $('#guideTitle').textContent='Cómo funciona '+name;
    status.textContent='Preparando video…';video.hidden=true;dialog.showModal();
    try{
      let src=local;
      if(!src){
        const res=await fetch(api+'/storage/v1/object/sign/divas-guides/'+path,{
          method:'POST',headers:{...headers,'Content-Type':'application/json'},credentials:'omit',
          body:JSON.stringify({expiresIn:3600})
        });
        if(!res.ok)throw Error();
        const {signedURL}=await res.json();
        if(!signedURL?.startsWith('/object/sign/divas-guides/'))throw Error();
        src=api+'/storage/v1'+signedURL;
      }
      if(turn!==ticket||!dialog.open)return;
      status.textContent='';video.hidden=false;video.src=src;
      video.play().catch(()=>{});
    }catch{if(turn===ticket)status.textContent='La guía no está disponible en este momento. Vuelve a intentarlo.'}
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
    document.querySelectorAll('.apps li').forEach((li,i)=>{
      const key=keys[i], path=data[key], name=li.textContent.trim();
      const blob=isPreview && local[key]?.startsWith('blob:'+location.origin+'/')?local[key]:null;
      if(!blob&&(!path||!path.startsWith(key+'/')||!/^\w+\/[\da-f-]{36}\.(mp4|webm)$/.test(path)))return;
      const b=document.createElement('button');
      b.className='app-guide';b.setAttribute('aria-label','Ver video de '+name);
      b.append(...li.childNodes);li.append(b);
      b.onclick=()=>openGuide(name,path,blob);
    });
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
    fetch(api+'/rest/v1/divas_landing?select=*&limit=1',{headers,credentials:'omit',cache:'no-store'})
      .then(r=>r.ok?r.json():[]).then(rows=>render(rows[0])).catch(()=>{});
  }
})();
