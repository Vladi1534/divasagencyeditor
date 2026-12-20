(() => {
  let uid, client, version=0, pending=Promise.resolve();
  function set(value) {
    const dark=value==='dark', theme=dark?'dark':'light';
    const root=document.documentElement;
    root.dataset.theme=theme;
    root.style.colorScheme=theme;
    document.getElementById('browserThemeColor')?.setAttribute('content',dark?'#20151d':'#fff8fa');
    document.querySelectorAll('[name="appearance"]').forEach(el=>el.checked=el.value===theme);
    const message=document.getElementById('appearanceStatus');
    if(message) message.textContent=dark?'Tema oscuro':'Tema claro';
    if(uid) try{localStorage.setItem('divas-tema:'+uid,theme)}catch{}
    document.dispatchEvent(new Event('divas-theme'));
  }
  async function bind(id,db) {
    if(uid===id)return;
    uid=id;client=db;
    const token=++version;
    let cached;
    if(id)try{cached=localStorage.getItem('divas-tema:'+id)}catch{}
    set(cached);
    if(!id)return;
    try {
      const {data,error}=await db.from('divas_user_settings').select('value')
        .eq('owner_id',id).eq('key','panel-theme').maybeSingle();
      if(token===version && !error && ['dark','light'].includes(data?.value)) set(data.value);
    } catch {}
  }
  function choose(value) {
    if(!uid || !['dark','light'].includes(value))return;
    const token=++version,owner_id=uid,db=client;
    set(value);
    pending=pending.then(async()=>{
      if(token!==version)return;
      const {error}=await db.from('divas_user_settings').upsert({owner_id,key:'panel-theme',value},{onConflict:'owner_id,key'});
      if(error)throw error;
    }).catch(()=>{if(token===version)document.dispatchEvent(new Event('divas-theme-local'))});
  }
  window.DivasTheme={bind,choose};
  document.addEventListener('change',e=>{if(e.target.name==='appearance')choose(e.target.value)});
  set('light');
  document.addEventListener('DOMContentLoaded',()=>set(document.documentElement.dataset.theme),{once:true});
})();
