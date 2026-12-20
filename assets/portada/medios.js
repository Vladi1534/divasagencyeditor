// Datos compartidos por la portada y el panel. Los enlaces se reconstruyen a partir de un ID.
window.DivasMedia=(()=>{
  const defaults={buzzcast:'7720985989241474325',salsa:'7711179559965576469',cafe:'7705621863287901446'};
  const descriptions={
    buzzcast:'Un live de BuzzCast y las metas de inicio',
    salsa:'Consejos para conectarte y usar las herramientas de Salsa',
    cafe:'Perfil, historias y llamadas en Café y Salsa'
  };
  const valid=id=>typeof id==='string'&&/^\d{18,20}$/.test(id);
  const watch=id=>'https://www.tiktok.com/@divass_agency/video/'+id;
  function parse(text){
    const match=text.trim().match(/^https:\/\/(?:www\.|m\.)?tiktok\.com\/@divass_agency\/video\/(\d{18,20})\/?(?:[?#].*)?$/i);
    return match?match[1]:null;
  }
  function post(row,key){
    const id=row[key+'_tiktok'];
    return id===undefined?defaults[key]:valid(id)?id:null;
  }
  const coverPath=path=>typeof path==='string'&&/^portada\/[a-f0-9-]{36}\.(webp|jpg)$/.test(path);
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(n)));
  function crop(row,prefix){
    const get=(k,fallback,lo=0,hi=100)=>{const n=row[prefix+'_'+k];return Number.isFinite(n)?clamp(n,lo,hi):fallback};
    return {x:get('x',50),y:get('y',25),zoom:get('zoom',100,100,250)};
  }
  function frame(img,{x,y,zoom}){
    img.style.objectPosition=img.style.transformOrigin=x+'% '+y+'%';
    img.style.transform='scale('+(zoom/100)+')';
  }
  return {defaults,descriptions,valid,watch,parse,post,coverPath,clamp,crop,frame};
})();
