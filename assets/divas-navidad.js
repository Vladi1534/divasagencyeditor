/* Art direction for editable seasonal flyers. All geometry is in canvas units. */
(function(root){
 'use strict';
 const palettes={
  nv_petalo:{name:'Pétalo y champán',family:'pastel',a:'#fff3ee',b:'#e5b0be',ink:'#4f1e36',accent:'#963555',light:'#fff7de',effect:'rose'},
  nv_seda:{name:'Seda de frambuesa',family:'pink',a:'#47122e',b:'#902450',ink:'#fff6ed',accent:'#f5c78b',light:'#ffb9da',effect:'oroGlow'},
  nv_perla:{name:'Perla de invierno',family:'pastel',a:'#fbf6fc',b:'#d5bfd4',ink:'#45283d',accent:'#733757',light:'#fff9eb',effect:'tinta'},
  nv_ametista:{name:'Terciopelo y oro',family:'gold',a:'#201527',b:'#54314d',ink:'#fff4dc',accent:'#f1cc81',light:'#ffd9ac',effect:'oroGlow'},
  nv_miel:{name:'Praliné y oro rosa',family:'gold',a:'#fbefe0',b:'#eac8b8',ink:'#4d2933',accent:'#80414e',light:'#fff6de',effect:'rose'},
  nv_carmesi:{name:'Granate de gala',family:'pink',a:'#330f23',b:'#851e46',ink:'#fff4eb',accent:'#efc784',light:'#ffb6c4',effect:'oroGlow'},
  nv_abeto:{name:'Abeto y latón',family:'libre',a:'#0c2a29',b:'#215246',ink:'#fff4d8',accent:'#ecc98a',light:'#d5f2d8',effect:'oroGlow'},
  nv_hielo:{name:'Medianoche polar',family:'libre',a:'#122638',b:'#2f506b',ink:'#f2f8ff',accent:'#bbddf5',light:'#d9f1ff',effect:'perla'},
  nv_canela:{name:'Canela y marfil',family:'libre',a:'#fff2df',b:'#e9c7a7',ink:'#49292b',accent:'#803b35',light:'#fffbe8',effect:'tinta'}
 };
 // Each family pairs an illustration, silhouettes, headline style, copy and visual hierarchy.
 const families={
  nv_abeto_gala:{name:'Abeto de gala',kind:'impacto',form:'side',base:'atelier_cover',hero:['abeto-atelier','torre-regalos'],edge:'esquina-invernal',accent:'estrella-facetada',band:'luces-perladas',colors:['nv_ametista','nv_seda','nv_petalo'],free:['nv_abeto','nv_canela'],tag:'GALA DE NAVIDAD',titles:['Una noche\npara brillar','Navidad en\nel escenario','Enciende\nla Navidad'],body:'Vístete de fiesta y acompáñanos en nuestra transmisión navideña.',cta:'NOS VEMOS EN VIVO'},
  nv_joyas:{name:'Joyas de Nochebuena',kind:'impacto',form:'reverse',base:'atelier_magazine',hero:['esfera-arlequin','esfera-acanalada'],edge:'esquina-perlas',accent:'remate-cristal',band:'luces-perladas',colors:['nv_carmesi','nv_perla','nv_ametista'],free:['nv_hielo','nv_abeto'],tag:'ESPECIAL DE NOCHEBUENA',titles:['Joyas de\nNochebuena','Brilla esta\nNochebuena','Una noche\nde destellos'],body:'Comparte tus mejores deseos en una noche de luces y música.',cta:'ACOMPÁÑANOS'},
  nv_regalos:{name:'Regalos en directo',kind:'impacto',form:'poster',base:'atelier_poster',hero:['torre-regalos','regalo-couture'],edge:'lazo-saten',accent:'menta-rayada',band:'luces-perladas',colors:['nv_petalo','nv_seda','nv_miel'],free:['nv_canela','nv_abeto'],tag:'EN DIRECTO · NAVIDAD',titles:['Sorpresas\nen vivo','Diciembre\nde sorpresas','Un regalo\npara ti'],body:'Ven al directo y comparte este encuentro con la comunidad.',cta:'ENTRA AL DIRECTO'},
  nv_corona:{name:'Corona de bienvenida',kind:'editorial',form:'invitation',base:'atelier_invitation',hero:['corona-joya','campanas-gemelas'],edge:'ramita-acebo',accent:'lazo-terciopelo',band:'guirnalda-botanica',colors:['nv_miel','nv_petalo','nv_ametista'],free:['nv_abeto','nv_canela'],tag:'INVITACIÓN DE NAVIDAD',titles:['Navidad\nen compañía','Una cita\nentre luces','Celebremos\njuntas'],body:'Hay un lugar para ti en nuestro encuentro de Navidad.',cta:'TE ESPERAMOS'},
  nv_nevada:{name:'Palacio de hielo',kind:'editorial',form:'marquee',base:'atelier_stage',hero:['copo-filigrana','casitas-nevadas'],edge:'esquina-perlas',accent:'patin-hielo',band:'luces-perladas',colors:['nv_perla','nv_ametista','nv_petalo'],free:['nv_hielo','nv_canela'],tag:'EDICIÓN DE INVIERNO',titles:['Palacio\nde hielo','Bajo la luz\nde diciembre','Deseos\nde cristal'],body:'Celebremos la temporada con una transmisión llena de luz.',cta:'VIVE EL ENCUENTRO'},
  nv_brindis:{name:'Brindis de medianoche',kind:'editorial',form:'salon',base:'atelier_minimal',hero:['copa-brindis','candelabro'],edge:'esquina-invernal',accent:'campanas-gemelas',band:'esquina-perlas',colors:['nv_ametista','nv_miel','nv_carmesi'],free:['nv_abeto','nv_hielo'],tag:'BRINDIS DE LA AGENCIA',titles:['Un brindis\npor nosotras','Brindemos\nen Navidad','Luces de\nmedianoche'],body:'Reúnete con la agencia para brindar por lo que compartimos.',cta:'BRINDEMOS JUNTAS'}
 };
 const has=k=>Object.hasOwn(families,k);
 function choose(list,recent,random){const pool=list.filter(x=>!recent.includes(x));return (pool.length?pool:list)[Math.min((pool.length?pool:list).length-1,Math.floor(random()*(pool.length?pool:list).length))];}
 function plan(L,size,id,count){
  const f=families[id],W=size.ancho,H=size.alto,s=L.plan(size,f.base,count),R=(x,y,w,h)=>({x:x*W,y:y*H,w:w*W,h:h*H});
  const wide=W/H>1.18,banner=W/H>3;
  // A focal object is large enough to read on a phone. Give it a different stage for every family.
  if(!wide&&f.form==='invitation')Object.assign(s,{logo:R(.5,.067,.40,.089),idea_kicker:R(.5,.153,.74,.038),idea_hero:R(.5,.296,.32,.225),titulo:R(.5,.495,.84,.151),idea_fecha:R(.5,.594,.72,.040),descripcion:R(.5,.669,.79,.095),appArea:R(.5,.785,.48,.068),imageArea:R(.5,.742,.65,.025),accion:R(.5,.883,.74,.052),base_accion:R(.5,.883,.79,.073),contacto:R(.5,.958,.80,.043)});
  if(!wide&&f.form==='poster')s.idea_hero=R(.5,.33,.50,.232);
  if(!wide&&f.form==='marquee')Object.assign(s,{idea_hero:R(.716,.235,.43,.28),titulo:R(.5,.482,.84,.17)});
  if(wide){
   const flip=['reverse','salon','invitation'].includes(f.form);
   // The banner has less height: reserve one end for identity and the other for artwork/CTA.
   if(banner){
    s.logo=R(flip?.89:.11,.23,.16,.29);s.idea_kicker=R(flip?.52:.48,.096,.42,.068);s.titulo=R(flip?.52:.48,.359,.45,.41);
    s.idea_fecha=R(flip?.52:.48,.638,.43,.089);s.descripcion=R(flip?.52:.48,.824,.44,.221);
    s.idea_hero=R(flip?.139:.851,.31,.238,.52);s.accion=R(flip?.135:.856,.732,.243,.124);s.base_accion=R(flip?.135:.856,.732,.257,.165);s.contacto=R(flip?.135:.856,.918,.251,.078);
    s.appArea=R(flip?.89:.11,.64,.17,.19);s.imageArea=R(flip?.89:.11,.903,.16,.155);s.align=f.form==='poster'||f.form==='invitation'?'center':flip?'right':'left';s.brandAlign='center';
   }else if(f.form==='invitation'||f.form==='salon'){
    for(const key of ['logo','idea_kicker','titulo','idea_fecha','descripcion','accion','base_accion','contacto','appArea','imageArea','idea_hero'])s[key].x=W-s[key].x;
    s.align='right';s.brandAlign='right';if(f.form==='invitation'){s.idea_hero.h=H*.55;s.idea_hero.w=W*.32;}
   }else if(f.form==='poster'){s.idea_hero=R(.76,.42,.34,.59);s.align='center';s.brandAlign='center';}
  }
  s.idea_marca={...s.logo};s.idea_brush={...s.titulo};s.motif={...s.idea_hero};s.full=false;
  const a=s.appArea,cell=Math.min(a.w/3*.8,a.h);L.apps.forEach((app,i)=>s[app.role]={x:a.x+(i-1)*a.w/3,y:a.y,w:cell,h:cell});
  const area=s.imageArea,cols=Math.min(Math.max(count,1),4),rows=Math.ceil(count/cols)||1;
  s.images=Array.from({length:count},(_,i)=>({x:area.x+(i%cols-(Math.min(cols,count-Math.floor(i/cols)*cols)-1)/2)*area.w/cols,y:area.y+(Math.floor(i/cols)-(rows-1)/2)*area.h/rows,w:area.w/cols*.85,h:area.h/rows*.9}));
  return s;
 }
 function withVariants(s,size,n=0){
  if(!n)return s;const W=size.ancho,H=size.alto,banner=W/H>3,strip=banner?.135:.104,k=1-strip;
  function reduce(b){return {...b,y:b.y*k,h:b.h*k};}
  for(const [key,b] of Object.entries(s)){if(b&&typeof b==='object'&&'x' in b)s[key]=reduce(b);}
  s.images=s.images.map(reduce);
  const span=banner?.49:W>H?.4:.70;
  for(let i=0;i<n;i++)s['idea_var_'+(i+1)]={x:W*(.5+(i-(n-1)/2)*span/n),y:H*(k+strip*.51),w:W*span/n*.90,h:H*strip*.73};
  s.idea_var_line={x:W*.5,y:k*H,w:W*span,h:Math.max(1,Math.min(W,H)*.0015)};return s;
 }
 function ornaments(size,id,s,seed,{photo=false,noHero=false}={}){
  const W=size.ancho,H=size.alto,u=Math.min(W,H),f=families[id],hero=s.idea_hero,flip=['reverse','salon'].includes(f.form),edge=flip?1:0;
  const place=(role,type,x,y,w,h,rot=0,opacity=1)=>({role,type,x,y,w,h,rot,opacity});
  const a=[
   place('nv_rama',f.edge,W*(edge?.954:.046),H*.052,u*.22,u*.16,edge?70:-10,.91),
   place('nv_cinta',f.band,W*(edge?.795:.205),H*.020,W*.37,Math.min(H*.062,u*.13),edge?-3:3,.65)
  ];
  if(!noHero&&!photo)a.push(place('nv_foco',f.hero[seed%f.hero.length],hero.x,hero.y,hero.w*.95,hero.h*.94,0,1));
  if(!noHero)a.push(place('nv_joya',f.accent,hero.x+hero.w*(flip?-.38:.38),hero.y+hero.h*.34,Math.min(hero.w*.24,u*.14),Math.min(hero.h*.28,u*.16),flip?-12:12,.96));
  return a;
 }
 // Role assignments on private assets can be explicit. Unrelated sponsors never become the masthead by accident.
 const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function appName(s){const n=clean(s);return /\bbuzz\s*cast\b/.test(n)?'buzzcast':/\bsalsa\b/.test(n)?'salsa':/\bcafe\b/.test(n)?'cafe':'';}
 function logoRole(a){
  if(a?.kind!=='image'||a.category!=='logos')return '';
  const tag=a.style?.flyerLogo;if(a.is_brand)return 'divas';
  if(['divas','salsa','cafe','buzzcast','externo'].includes(tag))return tag==='externo'?'':tag;
  const n=clean(a.name);return appName(n)||(/\bdivas\s+agency\b/.test(n)||/^(?:(?:logo(?:tipo)?|marca|identidad)(?:\s+(?:oficial|principal|alternativo|de|la|agencia))*\s+)?divas(?:\s|$)/.test(n)?'divas':'');
 }
 function aspectBox(box,aspect=1){const w=Math.min(box.w,box.h*aspect);return {x:box.x,y:box.y,w,h:w/aspect};}
 function ambience(c,p){
  const w=p.w,h=p.h,u=Math.min(w,h),f=families[p.campo]||families.nv_abeto_gala;
  let n=p.semilla||1;const rnd=()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
  c.save();c.translate(-w/2,-h/2);c.beginPath();c.rect(0,0,w,h);c.clip();
  const glow=(x,y,r,color,alpha)=>{c.save();c.globalAlpha*=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();};
  glow(w*.88,h*.14,u*.72,p.color2,.46);glow(w*.04,h*.85,u*.51,p.color,.24);
  c.save();c.globalAlpha*=.24;c.lineWidth=u*.0013;c.strokeStyle=p.color;
  for(let i=0;i<6;i++){const t=i*.021;c.beginPath();c.moveTo(-w*.1,h*(.71+t));c.bezierCurveTo(w*.30,h*(.95+t),w*.64,h*(.63+t),w*1.08,h*(.92+t));c.stroke();}c.restore();
  c.save();c.strokeStyle=p.color;c.lineWidth=u*.0018;c.globalAlpha*=.50;
  if(['invitation','salon','marquee'].includes(f.form))for(const off of [.019,.027])c.strokeRect(u*off,u*off,w-2*u*off,h-2*u*off);c.restore();
  for(let i=0;i<64;i++){const x=rnd()*w,y=rnd()*h,edge=Math.min(x/w,1-x/w,y/h,1-y/h);if(edge>.15)continue;
   c.save();c.globalAlpha*=.22+.35*rnd();c.fillStyle=i%4?p.color:p.color2;const r=u*(.0009+rnd()*.0020);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
   if(i%9===0){c.lineWidth=Math.max(.55,u*.0009);c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(x-r*3.4,y);c.lineTo(x+r*3.4,y);c.moveTo(x,y-r*3.4);c.lineTo(x,y+r*3.4);c.stroke();}c.restore();}
  c.restore();
 }
 const api={palettes,families,has,choose,plan,withVariants,ornaments,aspectBox,appName,logoRole,ambience};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.DivasNavidad=api;
})(typeof window==='undefined'?globalThis:window);
