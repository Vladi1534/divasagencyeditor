// Divas Bot. Las preguntas se interpretan en la página y no se guardan.
(()=>{
  'use strict';
  const guide=window.DivasGuide;
  if(!guide||window.self!==window.top||document.getElementById('divasBot'))return;
  const mascot=`<svg viewBox="0 0 156 166" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="shell" cx=".42" cy=".19" r=".81">
        <stop stop-color="#fffaf4"/><stop offset=".49" stop-color="#ffe0dc"/><stop offset=".83" stop-color="#efa7ac"/><stop offset="1" stop-color="#b96679"/>
      </radialGradient>
      <linearGradient id="trim" x2=".27" y2="1">
        <stop stop-color="#ac5666"/><stop offset=".32" stop-color="#ffeba9"/><stop offset=".52" stop-color="#fca88a"/><stop offset=".74" stop-color="#c97969"/><stop offset="1" stop-color="#8e434b"/>
      </linearGradient>
      <linearGradient id="display" x2=".35" y2="1">
        <stop stop-color="#151426"/><stop offset=".5" stop-color="#343445"/><stop offset="1" stop-color="#17101e"/>
      </linearGradient>
      <linearGradient id="ribbon" x2="0" y2="1"><stop stop-color="#fff5ef"/><stop offset=".4" stop-color="#fd8aa8"/><stop offset="1" stop-color="#cb3261"/></linearGradient>
      <path id="star" d="M0-7 2-2 7-2 3 1 4 6 0 3-4 6-3 1-7-2-2-2Z" fill="#fff4d9"/>
      <g id="wheel"><rect x="-11" y="-10" width="22" height="20" rx="7" fill="#4b3548"/><path d="M-6 3h13M-5 7h11" stroke="#926a76" stroke-width="2"/><path d="M-11 3v-8" stroke="#c2767e" stroke-width="4" stroke-linecap="round"/></g>
    </defs>
    <ellipse cx="76" cy="157" rx="47" ry="5" fill="#671332" opacity=".18"/>
    <use href="#wheel" x="48" y="149"/><use href="#wheel" x="103" y="149"/>
    <g class="wave">
      <path d="M106 127Q128 127 135 101" fill="none" stroke="#bb7382" stroke-width="19" stroke-linecap="round"/>
      <path d="M107 125Q128 125 133 100" fill="none" stroke="#ffd2cc" stroke-width="15" stroke-linecap="round"/>
      <g transform="rotate(14 138 99)">
        <rect x="124" y="79" width="26" height="33" rx="4" fill="#d38996" stroke="#9d5165"/>
        <rect x="127" y="82" width="20" height="27" rx="2" fill="#fffaf1"/>
        <rect x="131" y="77" width="12" height="6" rx="2" fill="url(#trim)"/>
        <path d="M137 102q-12-8-6-12 3-2 6 2 4-5 7-1 3 4-7 11" fill="url(#ribbon)"/>
        <path d="M148 99h2m-3 5h3" stroke="#efb7b8" stroke-width="5" stroke-linecap="round"/>
      </g>
    </g>
    <path d="M34 135q2-40 20-45h42q20 10 21 45 1 18-41 18t-42-18Z" fill="url(#shell)" stroke="#ad6276" stroke-width="1.7"/>
    <path d="M50 104q23 11 50 0" fill="none" stroke="url(#trim)" stroke-width="4"/>
    <path d="M77 122q-16-10-9-15 5-3 9 3 4-6 9-3 7 5-9 15" fill="url(#ribbon)" stroke="#fff9e6" stroke-width="1.2"/>
    <use href="#star" x="96" y="115"/>
    <path d="M53 126h47l7 12q1 4-4 4H49q-5 0-3-4Z" fill="#b482a1" stroke="#ffe1d6" stroke-width="3"/>
    <path d="M55 131h45m-48 6h51" stroke="#ffe3f4" stroke-width="4" stroke-dasharray="5 2"/>
    <path d="M41 107q-29 25 2 27" fill="none" stroke="#b8697b" stroke-width="18" stroke-linecap="round"/>
    <path d="M41 106q-29 24 2 26" fill="none" stroke="#ffd5ca" stroke-width="15" stroke-linecap="round"/>
    <path d="M39 115q-12-4-9 6t12 6" fill="none" stroke="#fff4ea" stroke-width="4"/>
    <path d="M37 112h24l-2 18q-3 5-18 3Z" fill="url(#shell)" stroke="#c0787a"/>
    <ellipse cx="49" cy="113" rx="11" ry="3" fill="#794442" stroke="#fff6e5" stroke-width="2"/>
    <g class="head">
      <path d="M12 62Q11 17 70 19t57 43" fill="none" stroke="#f4baba" stroke-width="6"/>
      <path d="M36 30 29 9m74 20 7-21" stroke="url(#trim)" stroke-width="5"/>
      <g class="lamps" fill="#fff6bd" stroke="#eea872" stroke-width="1.5"><circle cx="29" cy="9" r="6"/><circle cx="110" cy="8" r="6"/></g>
      <rect x="12" y="22" width="118" height="81" rx="32" fill="url(#shell)" stroke="#aa5968" stroke-width="1.8"/>
      <path d="M28 37q9-14 55-11" fill="none" stroke="#fff" stroke-opacity=".74" stroke-width="3" stroke-linecap="round"/>
      <rect x="118" y="45" width="19" height="38" rx="10" fill="url(#trim)" stroke="#b27371"/>
      <rect x="4" y="45" width="19" height="40" rx="10" fill="url(#shell)" stroke="#b26d72"/>
      <ellipse cx="11" cy="65" rx="9" ry="17" fill="url(#trim)" stroke="#f9bab1"/>
      <use href="#star" x="11" y="65"/>
      <rect x="25" y="33" width="98" height="61" rx="23" fill="#e4989b" stroke="#fff3e5" stroke-width="1.6"/>
      <rect x="29" y="36" width="90" height="55" rx="20" fill="url(#display)" stroke="#6c3c4c" stroke-width="2"/>
      <path d="M39 53Q41 38 63 41H96Q50 46 39 53" fill="#fff" opacity=".16"/>
      <path d="M105 43Q115 47 114 60" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".28"/>
      <g class="led" stroke="#a3fcff" stroke-width="4.3" fill="none" stroke-linecap="round">
        <path class="eyes" d="M42 63q8-18 17 0m29 0q9-18 17 0"/>
        <path d="M66 71q8 10 16 0"/>
      </g>
      <path d="M42 73h7m49 0h7" stroke="#ff97ad" stroke-width="6" stroke-linecap="round" class="led"/>
      <path d="M132 76q8 16-17 17" fill="none" stroke="#c98475" stroke-width="3"/>
      <rect x="105" y="88" width="14" height="9" rx="5" fill="url(#shell)" stroke="#c27777"/>
      <g transform="translate(112 28) rotate(28)">
        <path d="M0 0q-22-17-17 2t17-2q22-16 17 2T0 0" fill="url(#ribbon)" stroke="#d86280" stroke-width="1.5"/>
        <use href="#star"/>
      </g>
    </g>
  </svg>`;
  const host=document.createElement('div');
  host.id='divasBot';
  const root=host.attachShadow({mode:'open'});
  const $=s=>root.querySelector(s);
  const find=(s,base=document)=>base?.querySelector(s);
  const shown=node=>!!node?.isConnected&&!!node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden';
  const visible=(s,base=document)=>Array.from(base?.querySelectorAll(s)||[]).find(shown);
  const panel=()=>find('#divasPanel')?.shadowRoot;
  const bridge=()=>window.DivasBotBridge;
  const inPanel=()=>document.documentElement.hasAttribute('data-panel');
  const waitFrame=()=>new Promise(requestAnimationFrame);
  const greet='Si tienes dudas, púlsame y pregúntame, te ayudaré';
  const can=k=>guide.available().includes(k);
  const preferQuiet=matchMedia('(prefers-reduced-motion: reduce)');
  const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const pref='divas.bot.quiet';
  let quiet=false;
  try{quiet=localStorage.getItem(pref)==='1'||quiet}catch{}
  root.innerHTML=`<link rel="stylesheet" href="assets/panel/bot.css?v=64">
    <div id="ring" hidden></div>
    <div id="landing" hidden aria-hidden="true"></div>
    <button type="button" id="robot" title="Arrástrame a un borde o pulsa para preguntar" aria-description="Puedes arrastrarme a cualquier borde o cambiar de lado desde el menú." aria-label="Preguntar a Divas Bot" aria-controls="card" aria-expanded="false">
      <span class="ride">${mascot}</span>
    </button>
    <div id="tip" hidden></div>
    <section id="card" aria-labelledby="botLabel" hidden>
      <header><strong id="botLabel"><span aria-hidden="true">🤖</span>DivasBot<span aria-hidden="true">💋</span></strong><button type="button" id="exit" aria-label="Cerrar Divas Bot">×</button></header>
      <div id="response" aria-live="polite"><h2 id="title"></h2><p id="copy"></p></div>
      <div id="chat">
        <form id="question"><input id="ask" maxlength="160" type="search" required autocomplete="off" placeholder="Escribe tu pregunta…" aria-label="Tu pregunta a Divas Bot"><button aria-label="Preguntar" class="primary"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>
        <button type="button" class="primary" id="iaOpen" hidden>Crear y conversar con IA</button>
        <div id="suggest"></div><div class="foot"><button type="button" id="pause"></button><button type="button" id="side">Cambiar lado</button></div>
      </div>
      <div id="steps" hidden><button type="button" id="prev">‹ Anterior</button><span id="position"></span><button type="button" id="next">Siguiente ›</button></div>
      <div id="follow" hidden><button type="button" id="again">Otra pregunta</button><button type="button" class="primary" id="learn">Ver tutorial</button></div>
    </section>`;
  const robot=$('#robot'),card=$('#card'),tip=$('#tip'),ring=$('#ring'),input=$('#ask');
  let target,topic,sequence=0,tipTimer,layoutFrame,openedFrom,ready=false;
  // Una posición relativa compartida por la portada y los editores de esta pestaña.
  const dockKey='divas.bot.borde';
  let side=false,level=1,pinned=false,lastPoint,flight,peek,peekTimer,dockedTarget;
  let anchor='',along=.5,drag=null,returnFrom=null,suppressTap=false;
  const landing=$('#landing');
  let lastInput=performance.now(),visit=0;
  try{
    const d=JSON.parse(sessionStorage.getItem(dockKey));
    if(typeof d?.left==='boolean'&&Number.isFinite(d.y)&&d.y>=0&&d.y<=1){
      side=d.left;level=d.y;pinned=d.pinned===true;
      if(['left','right','top','bottom'].includes(d.edge)&&Number.isFinite(d.along)&&d.along>=0&&d.along<=1){
        anchor=d.edge;along=d.along;pinned=true;
      }
    }
  }catch{}
  function dock(left,y,stay=true,edge='',at=.5){
    anchor=edge;along=Math.max(0,Math.min(1,at));
    side=left;level=Math.max(0,Math.min(1,y));pinned=stay;
    try{sessionStorage.setItem(dockKey,JSON.stringify({left:side,y:level,pinned,edge:anchor,along}))}catch{}
  }
  const still=()=>quiet||preferQuiet.matches;
  const ride=$('.ride');
  function stopPeek(){
    clearTimeout(peekTimer);peek?.cancel();peek=null;
  }
  // La única travesía por la pantalla es una indicación pedida expresamente.
  function position(x,y,size,guiding){
    const left=Math.round(x),top=Math.round(y);
    const pose=`translate3d(${left}px,${top}px,0)`;
    const prev=lastPoint,snap=returnFrom;returnFrom=null;
    const enter=!prev||prev.parent!==host.parentNode||prev.side!==side||prev.guiding;
    const newStep=guiding&&prev?.guiding!==guiding;
    robot.classList.toggle('quiet',still());
    robot.dataset.edge=guiding?'guide':anchor||(side?'left':'right');
    if(snap||!prev||prev.pose!==pose||prev.guiding!==guiding||prev.parent!==host.parentNode||still()){
      const start=newStep&&prev?getComputedStyle(robot).transform:null;
      flight?.cancel();
      robot.style.transform=pose;
      robot.style.visibility='visible';
      if(!still()&&robot.animate){
        if(snap){
          flight=robot.animate([{transform:snap},{transform:pose}],{duration:230,easing:'cubic-bezier(.2,.85,.32,1)'});
        }else if(newStep&&start&&start!=='none'){
          flight=robot.animate([{transform:start},{transform:pose}],{duration:460,easing:'cubic-bezier(.23,.8,.31,1)'});
        }else if(!guiding&&enter&&!anchor){
          const shift=(side?-1:1)*size*.78;
          flight=robot.animate([{transform:`translate3d(${left+shift}px,${top}px,0)`,opacity:0},
            {transform:pose,opacity:1}],{duration:390,easing:'cubic-bezier(.18,.82,.31,1)'});
        }
      }
      lastPoint={pose,side,guiding,parent:host.parentNode};
    }
  }
  const currentDialog=()=>Array.from(document.querySelectorAll('dialog[open]')).at(-1);
  const account=()=>find('#accountDialog[open]');
  const video=()=>shown(find('#divasVideoDialog'));
  const canvas=()=>bridge()?.canvas&&!video();
  const modal=()=>currentDialog()?.id;
  const clamp=(val,min,max)=>Math.max(min,Math.min(max,val));

  // Una sola mascota, incluso en cuadros de diálogo nativos que aíslan el resto de la página.
  const topLayer=typeof host.showPopover==='function';
  if(topLayer)host.popover='manual';
  Object.assign(host.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',
    margin:'0',padding:'0',border:'none',overflow:'visible',background:'transparent',zIndex:'2147483600'});
  function sync(){
    const dlg=currentDialog();
    const blocked=!!find('#divasAI[open]')||['divasGuide','guideDialog','recoveryDialog','removalDialog'].includes(dlg?.id)||
      document.documentElement.hasAttribute('data-locked')&&!account()||!!document.fullscreenElement;
    const parent=blocked?document.body:dlg||document.body;
    if(blocked||host.parentNode!==parent){
      if(drag)finishDrag(null,true);
      if(host.parentNode&&!card.hidden&&!pending)close(false);
      if(host.parentNode!==parent||blocked){
        stopPeek();flight?.cancel();lastPoint=null;robot.style.visibility='hidden';
        if(host.parentNode!==parent)parent.append(host);
      }
      hideTip();
    }
    if(blocked||!ready){if(host.matches('[popover]')&&host.matches(':popover-open'))host.hidePopover();host.hidden=true;return}
    host.hidden=false;
    if(topLayer&&!host.matches(':popover-open'))host.showPopover();
    schedule();
  }
  function schedule(){
    if(!layoutFrame)layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;layout()});
  }
  // No tapar el acceso al panel, los logos de las apps ni los controles de video.
  function clearCorner(x,y,size,oy,yMax){
    const scope=inPanel()&&!currentDialog()?panel():document;
    if(!scope?.elementsFromPoint)return y;
    const controls='a,button,select,input,label,textarea,summary,.apps li,.dv-transport,.dv-playerbar,[role=button],[role=slider]';
    const panelUI=scope!==document||(!currentDialog()&&!!bridge()&&!canvas()&&!video());
    const avoid=panelUI?controls+',.metric,.muted,h1,h2,h3,p,small,strong,.bar,.projects-top':controls;
    // No dejar la mascota encima de una acción o de los datos de una emisora.
    // En pantallas llenas, asomarse un poco menos sin alejarse de la última guía.
    let space,fit;
    const occupied=(a,b)=>scope.elementsFromPoint(a,b).some(el=>el!==host&&el.closest?.(avoid));
    for(const step of [0,-.55,.55,-1,1,-1.6,1.6,-2.1,2.1,-2.7,2.7]){
      const top=y+step*size;
      if(top<oy+10||top>yMax)continue;
      const free=dx=>![.18,.5,.82].some(dy=>occupied(x+size*dx,top+size*dy));
      if(!free(side ? .25 : .75))continue;
      space??=top;
      if(free(side ? .67 : .33)){fit=top;break}
    }
    robot.classList.toggle('narrow',fit===undefined&&panelUI);
    return fit??space??y;
  }
  const platforms=find('#plataformas');
  function layout(){
    if(host.hidden||!ready||drag)return;
    const vv=window.visualViewport,w=vv?.width||innerWidth,h=vv?.height||innerHeight;
    const ox=vv?.offsetLeft||0,oy=vv?.offsetTop||0;
    const phone=w<650,work=canvas()||video(),small=phone||!!currentDialog()||work;
    const size=small?(work||currentDialog()?52:65):88,pad=phone?9:18;
    const bottom=phone&&work&&!currentDialog()?(video()?134:78):pad;
    const place=(node,x,y)=>{node.style.left=Math.round(x+ox)+'px';node.style.top=Math.round(y+oy)+'px'};
    const edge=phone?2:5;
    let x=side?edge:w-size-edge,y=clamp(level*h-size/2,pad,h-size-bottom);
    let guiding=null;
    if(phone&&video()&&card.hidden&&!currentDialog()){
      const viewer=document.querySelector('#divasVideoDialog .dv-preview-wrap')?.getBoundingClientRect();
      if(viewer?.height>100)y=Math.min(y,viewer.bottom-oy-size-5);
    }
    // Al lado de una columna de herramientas, reservar espacio real bajo la última opción.
    if(card.hidden)document.documentElement.toggleAttribute('data-bot-rail',!!(side&&work&&!anchor));
    const rail=!anchor&&side&&work&&!currentDialog()&&document.documentElement.hasAttribute('data-bot-rail')
      ?find(video()?'#vxRail':'#toolRail')?.getBoundingClientRect():null;
    if(anchor){
      // Al alternar herramientas conserva el punto elegido, incluso en otro tamaño de pantalla.
      const vertical=anchor==='left'||anchor==='right';
      x=vertical?(side?edge:w-size-edge):clamp(along*w-size/2,edge,w-size-edge);
      y=vertical?clamp(along*h-size/2,edge,h-size-edge):anchor==='top'?edge:h-size-edge;
      robot.classList.remove('narrow');
    }else if(rail?.height&&rail.bottom+size+4<=oy+h&&rail.left>=ox){
      x=rail.left-ox+5;y=rail.bottom-oy+4;
      robot.classList.remove('narrow');
    }else if(card.hidden||!target){
      const limit=phone&&video()&&!currentDialog()?y:h-size-bottom;
      y=clearCorner(x+ox,y+oy,size,oy,limit+oy)-oy;
    }
    robot.style.width=size+'px';
    ring.hidden=true;
    if(!card.hidden){
      card.style.width=Math.min(330,w-pad*2)+'px';
      card.style.maxHeight=Math.max(100,h-2*pad)+'px';
      const cw=card.offsetWidth,ch=card.offsetHeight;
      const besideDock=w>=cw+size+3*pad;
      let cx=side?pad:w-pad-cw,cy=y-ch-5;
      if(besideDock){
        cx=side?x+size+8:x-cw-8;
        cy=y+(size-ch)/2;
      }else if(cy<pad&&y+size+5+ch<=h-pad)cy=y+size+5;
      if(target&&shown(target)){
        const r=target.getBoundingClientRect(),l=r.left-ox,t=r.top-oy,b=r.bottom-oy,right=r.right-ox;
        if(t<h&&b>0&&l<w&&right>0){
          guiding=target;
          if(!anchor&&dockedTarget!==target){
            const center=(l+right)/2;
            dock(Math.abs(center-w/2)<8?side:center<w/2,(t+b)/(2*h));
            dockedTarget=target;
          }
          ring.hidden=false;place(ring,l-4,t-4);
          ring.style.width=r.width+8+'px';ring.style.height=r.height+8+'px';
          const above=t>h-b;
          const before=l> w-right;
          const beside=Math.max(l,w-right)>cw+size+35;
          if(beside){
            x=before?l-size-9:right+9;
            y=clamp((t+b-size)/2,pad,h-size-pad);
            cx=before?x-cw-5:x+size+5;
            cy=clamp(y+size/2-ch/2,pad,h-pad-ch);
          }else{
            const free=Math.max(t,h-b)-pad-14;
            card.style.maxHeight=Math.max(100,free-(free>=ch+size?size:0))+'px';
            const height=card.offsetHeight;
            cx=clamp((l+right-cw)/2,pad,w-cw-pad);
            x=clamp((l+right-size)/2,pad,w-size-pad);
            if(free>=height+size){
              y=above?t-size-8:b+8;
              cy=above?y-height-4:y+size+4;
            }else{
              cy=above?t-height-10:b+10;
              x=before?l-size-8:right+8;
              y=clamp((b+t-size)/2,pad,h-pad-size);
              if(x<0||x+size>w){x=cx+cw-size-20;y=cy-size+16}
            }
          }
        }
      }else if(!besideDock&&cy<pad){cy=pad;y=cy+ch+6}
      place(card,clamp(cx,pad,w-cw-pad),clamp(cy,pad,h-card.offsetHeight-pad));
    }
    x=clamp(x,0,w-size);y=clamp(y,0,h-size);
    if(!tip.hidden)tip.style.maxWidth=Math.min(244,w-size-3*pad)+'px';
    // En la portada, dejar libres la invitación a escuchar y los tres logos.
    if(!anchor&&platforms&&card.hidden&&!currentDialog()){
      const apps=find('.apps',platforms).getBoundingClientRect();
      const end=find('.dgTrigger',platforms)?.getBoundingClientRect();
      const top=platforms.getBoundingClientRect().top-oy;
      const extra=tip.hidden?0:tip.offsetWidth+4;
      const margin=Math.max(0,(tip.offsetHeight-size)/2)+7;
      if(x+ox+size+(side?extra:0)>apps.left && x+ox-(side?0:extra)<apps.right &&
        y+size+margin>top && y-margin<Math.max(apps.bottom,end?.bottom||0)-oy &&
        top>=size+margin+pad)y=top-size-margin;
    }
    if(!tip.hidden){
      const flat=anchor==='top'||anchor==='bottom';
      const tx=flat?x+(size-tip.offsetWidth)/2:side?x+size+4:x-tip.offsetWidth-4;
      const ty=flat?(anchor==='top'?y+size+5:y-tip.offsetHeight-5):y+(size-tip.offsetHeight)/2;
      place(tip,clamp(tx,pad,w-tip.offsetWidth-pad),clamp(ty,pad,h-tip.offsetHeight-pad));
    }
    position(x+ox,y+oy,size,guiding);
  }

  function hideTip(){clearTimeout(tipTimer);tip.hidden=true;stopPeek();schedule()}
  function speak(text){
    const focus=document.activeElement?.shadowRoot?.activeElement||document.activeElement;
    if(drag||still()||document.hidden||!ready||host.hidden||!card.hidden||currentDialog()||
      focus?.matches('input,textarea,select,[contenteditable=true]')||
      document.querySelector('video:not([hidden])')?.paused===false)return;
    hideTip();
    tip.textContent=text;tip.hidden=false;
    tipTimer=setTimeout(hideTip,6900);
    schedule();
  }
  function hints(){
    if(video())return ['Puedes ajustar la duración desde los extremos de cada clip.','Reproduce la secuencia y revisa el volumen antes de exportar.'];
    if(canvas())return ['¿Quieres mover una capa? Pregúntame por el orden de los elementos.','Descarga una copia editable para abrir tu diseño en otro equipo.'];
    if(!bridge())return ['Un logo con el botón de reproducción tiene un video para ti.','¿Es tu primer live? Escríbenos por WhatsApp y te orientamos.'];
    if(!inPanel())return ['Usa una plantilla para empezar con los colores y textos listos para editar.','¿Tienes un PDF? Prueba convertir una página en flyer desde Manuales.'];
    const page=bridge().panel.page;
    if(page==='support')return ['Cuéntanos en qué paso te quedaste. Evita compartir contraseñas o códigos.'];
    if(page==='landing')return ['Revisa cada video en la vista previa antes de publicar.'];
    if(page==='profile')return ['Tu ID en cada app ayuda a la agencia a encontrar tu perfil.'];
    if(page==='performance')return ['Cambia el mes y la plataforma para revisar otro período.','En BuzzCast cuentan hasta tres horas válidas por día.'];
    return [can('team')?'En Emisoras puedes copiar un enlace permanente para invitar a tu equipo.':'Suma las horas de tus transmisiones de hoy antes de registrar la jornada.',
      '¿Buscas un regalo? Prueba escribir su nombre o valor en la galería.','La luna y el sol cambian entre el modo claro y el oscuro.'];
  }
  let tipIndex=0;
  function resting(){
    const focus=document.activeElement?.shadowRoot?.activeElement||document.activeElement;
    return !drag&&!still()&&!document.hidden&&!host.hidden&&card.hidden&&tip.hidden&&!currentDialog()&&
      !robot.matches(':hover,:focus-visible')&&!focus?.matches('input,textarea,select,[contenteditable=true]')&&
      performance.now()-lastInput>4200&&document.querySelector('video:not([hidden])')?.paused!==false;
  }
  function stroll(){
    if(!ride.animate||!resting())return;
    const direction=side?1:-1;
    if(anchor==='top'||anchor==='bottom'){
      const dy=anchor==='top'?1:-1;
      peek=ride.animate([{transform:'none'},{transform:`translateY(${dy*14}%) rotate(-9deg)`},{transform:'none'}],
        {duration:1300,easing:'ease-in-out'});
      return;
    }
    // Una vez elegida o enseñada una herramienta se queda en ese costado.
    if(pinned||canvas()||video()){
      peek=ride.animate([{transform:'none'},{transform:`translateX(${-direction*21}%) rotate(${-direction*9}deg)`,offset:.34},
        {transform:`translateX(${direction*7}%) rotate(${direction*9}deg)`,offset:.62},{transform:'none'}],
        {duration:1500,easing:'ease-in-out'});
      return;
    }
    peek=ride.animate([{transform:'none'},{transform:`translateX(${-direction*112}%) rotate(${-direction*14}deg)`}],
      {duration:330,easing:'ease-in',fill:'forwards'});
    peekTimer=setTimeout(()=>{
      stopPeek();
      if(!resting())return;
      dock(!side,[.57,.76,.36,.88][visit++%4],false);
      schedule();
    },335);
  }
  function choices(){
    if(!can('support'))return account()?['Registrarme','Recuperar contraseña','No llegó el correo']:['Registrarme','WhatsApp','Ver las apps','Iniciar sesión'];
    if(video())return ['Agregar clips','Audio','Exportar video'];
    if(modal()==='giftGallery')return ['Buscar regalo','Descargar PNG'];
    if(modal()==='resourceManager')return can('accounts')?['Cambiar rango','Visitas','Alta manual']:['Recursos'];
    if(modal()==='manualDialog')return ['Usar manuales'];
    if(modal()==='accountDialog')return ['Mi contraseña','Cerrar sesión'];
    if(canvas())return ['Añadir texto','Quitar fondo','Capas','Regalos','Descargar'];
    if(!inPanel())return ['Crear flyer','Plantillas','Crear video','Manuales'];
    return [...(can('team')?['Invitar emisora','Rendimiento','Editar portada']:['Registrar jornada','Mis metas','Mi perfil']), 'Regalos','Soporte'];
  }
  function close(restore=true){
    sequence++;pending=false;target=null;topic=null;walk=[];card.hidden=ring.hidden=true;robot.setAttribute('aria-expanded','false');
    input.value='';hideTip();
    if(restore&&shown(openedFrom))openedFrom.focus({preventScroll:true});
    openedFrom=null;
  }
  function label(title,text){
    $('#title').textContent=title;$('#copy').textContent=text;
    card.hidden=false;card.scrollTop=0;
    robot.setAttribute('aria-expanded','true');schedule();
  }
  function iaButton(){ $('#iaOpen').hidden=!window.DivasAI?.enabled||!!currentDialog() }
  document.addEventListener('divas-ai-change',iaButton);
  function invokeAI(initial='',mode='chat'){
    close(false);
    if(modal()==='helpDialog')currentDialog().close();
    window.DivasAI.open(initial,mode);
  }
  $('#iaOpen').onclick=()=>invokeAI();
  function question(message){
    iaButton();
    if(bridge())void window.DivasAI?.refresh();
    sequence++;pending=false;target=null;hideTip();
    openedFrom=robot;
    $('#chat').hidden=false;$('#steps').hidden=$('#follow').hidden=true;
    label('¿En qué te ayudo?',message||'Te muestro dónde está cada herramienta. Si te estorbo, arrástrame a un borde. Evita compartir datos privados.');
    $('#suggest').replaceChildren(...choices().map(k=>{
      const b=document.createElement('button');b.type='button';b.textContent=k;b.onclick=()=>ask(k);return b;
    }));
    $('#pause').textContent=quiet?'Activar consejos':'Pausar consejos';
    if(innerWidth>649)input.focus({preventScroll:true});else $('#exit').focus({preventScroll:true});
  }
  let pending=false;
  const result=(id,element,text,title)=>({id,element,text,title});
  const pageResult=(id,selector,text,title)=>result(id,visible(selector,panel()),text,title);
  function publicRoute(q){
    if(account()){
      if(/olvid|clave|contrasena|recuper/.test(q))return result('recovery',visible('#loginForm summary')||visible('#accountTabs [data-value=login]'),'En Entrar, abre «¿Olvidaste tu contraseña?» y solicita un enlace personal. Usa siempre el último que recibiste.');
      if(/whats|contact|lleg|reenviar|correo|confirm|venci/.test(q))return result('access',visible('#resendConfirm')||visible('#manualHelp'),'Revisa spam y vuelve a pedir la confirmación. Si sigue sin llegar, solicita el alta por WhatsApp. Nunca envíes tu contraseña.');
      if(visible('#checkApprovalButton'))return result('access',find('#checkApprovalButton'),'Aquí puedes revisar si la agencia ya aprobó tu acceso.');
      if(/registr|unir|solic|crear|ingres|nueva|inscri/.test(q))return result('access',visible('#registerName')||visible('#accountTabs [data-value=register]'),'Completa tus datos, confirma el correo y espera la aprobación de la agencia.');
      return result('access',visible('#loginEmail')||visible('#accountTabs [data-value=login]'),'Usa «Entrar» con el correo de tu cuenta una vez aprobado el acceso.');
    }
    if(/whats|contact|ayuda|hablar|escribir|unir|empezar|soporte|informacion/.test(q))return result('start',visible('.actions a.primary'),'Toca WhatsApp y cuéntale al equipo si ya transmites o si es tu primera vez.','Habla con Divas');
    if(/tiktok|tik tok/.test(q))return result('start',visible('.actions a.secondary'),'Toca TikTok para conocer el perfil oficial de la agencia.','Divas en TikTok');
    if(/app|plataforma|buzz|cafe|salsa|video/.test(q)){
      const n=/buzz/.test(q)?1:/salsa/.test(q)?2:/cafe/.test(q)?3:0;
      return result('start',visible(n?'.apps li:nth-child('+n+')':'.apps'),'Los logos con botón de reproducción abren una guía en video. Si todavía no hay una, puedes preguntar por WhatsApp.','Conoce las apps');
    }
    if(/registr|nueva|solicitud|inscri|crear.*cuenta/.test(q))return result('access',visible('.join-register'),'Toca «Registrarme en Divas», completa el formulario y confirma tu correo. La agencia revisará tu solicitud.','Solicita tu acceso');
    if(/clave|contrasena|olvid|recuper/.test(q))return result('recovery',visible('.login'),'Abre Iniciar sesión y pulsa «¿Olvidaste tu contraseña?».');
    if(/sesion|ingres|entrar|panel|login|cuenta|acceso|editor|flyer|rendimiento|correo|equipo|emisora|regalo/.test(q))return result('access',visible('.login'),'Abre Iniciar sesión. Con tu acceso aprobado verás las herramientas de tu panel.');
  }
  function intent(q){
    if(/cerrar sesion|salir de mi cuenta/.test(q))return 'logout';
    if(/\btema\b|modo|oscuro|claro|noche|apariencia/.test(q))return 'theme';
    if(/alta manual|crear (una )?cuenta|rango|permis|suspen|accesos|\brol(es)?\b|visita|administrar cuentas|reactiv/.test(q))return 'accounts';
    if(/portada|pagina principal|video.*(app|plataforma|salsa|cafe|buzz|logo)/.test(q))return 'landing';
    if(/regalo|gift|diamante/.test(q))return 'gifts';
    if(/perfil|alias|\bid\b|mis datos/.test(q))return 'profile';
    if(/soporte|problema|contacto|consulta|reclamo|ayuda tecnica|bandeja/.test(q))return 'support';
    if(/cuenta|contrasena|clave|correo/.test(q))return 'account';
    if(/rendimi|jornada|meta|\bhoras?\b|tiempo valido|monedas|estadistic|resultado|ganancia|transmisi|reporte/.test(q))return can('report')?'report':/meta|valida/.test(q)?'goals':'performance';
    if(/invita|registro|registrar.*(chica|emisora)|aprobar|rechaz|solicitud|emisora|chicas|equipo|enlace/.test(q))return 'team';
    if(/manual|documento|pdf|word/.test(q))return 'manuals';
    if(/video|clip|audio|musica|subtitulo|transicion|transcrip/.test(q))return /capa|audio|musica|recortar|clip/.test(q)?'videoLayers':'video';
    if(/recurso|temporada/.test(q)&&can('resources'))return 'resources';
    if(/plantilla|recurso|temporada/.test(q))return 'templates';
    if(/colabor|compartid|coedit|otra persona/.test(q))return 'shared';
    if(/guardar|export|descarg|png|jpg|respaldo/.test(q))return 'export';
    if(/foto|imagen|recort|quitar fondo/.test(q))return 'photo';
    if(/capas?|ordenar|bloque/.test(q))return 'layers';
    if(/flyer|flayer|afiche|diseno|texto|titulo|letra|decor|logo|fondo|lienzo|fuente/.test(q))return 'flyer';
    if(/editor|estudio|proyecto/.test(q))return 'studio';
    if(/panel|inicio|empezar|guia|tutorial|funciona|hacer/.test(q))return can('manager')?'manager':'home';
  }
  function modalRoute(id,q){
    const dlg=currentDialog();
    const locate=s=>visible(s,dlg);
    if(!dlg)return;
    if(dlg.id==='giftGallery'||dlg.id==='assetDialog'&&dlg.classList.contains('buzz-active'))return result('gifts',locate(dlg.id==='giftGallery'?'#giftSearch':'#assetPickerSearch'),'Busca por nombre o diamantes. Elige Solo regalo, Regalo y precio o Tarjeta original. Después puedes cambiar el formato desde la capa.');
    if(dlg.id==='manualDialog')return result('manuals',locate('#manualSearch,#manualTitleInput,#manualUploadTitle,#manualText,#manualSaveSeries')||locate('.dgTrigger'),'Busca el documento y elige una página. Puedes revisar el texto y personalizar el diseño antes de guardarlo.');
    if(dlg.id==='resourceManager'&&can('accounts')){
      if(/visita/.test(q))return result('accounts',locate('#homeVisits'),'Mira las visitas de hoy, los últimos 7 días y el total. Un mismo navegador cuenta una vez cada 30 minutos.','Visitas a la portada');
      if(/alta manual/.test(q))return result('accounts',locate('[data-action=manualAccount]'),'Comprueba si ya tiene cuenta antes de crear un acceso manual.');
      if(id==='team'&&locate('[data-action=copyRegistration]'))return result('team',locate('[data-action=copyRegistration]'),'Copia el enlace permanente y compártelo con quien quiera registrarse.');
      if(locate('#memberSearch'))return result('accounts',locate('#memberSearch'),'Busca por nombre o correo. En la ficha, revisa el rango y los permisos antes de confirmar cualquier cambio.');
      return result('resources',locate('.admin-tabs')||locate('.dgTrigger'),'Elige qué quieres organizar. Comprueba los archivos antes de publicarlos para el equipo.');
    }
    if(dlg.id==='accountDialog')return id==='logout'?result('account',locate('[data-action=logout]'),'Guarda tu trabajo antes de salir de tu cuenta.','Cerrar sesión'):result('account',locate('#accountSession summary')||locate('.dgTrigger'),'En «Cambiar mi contraseña», escribe la nueva contraseña y confírmala. No la compartas.');
    const help=locate('[data-guide]');
    if(help&&can(help.dataset.guide))return result(help.dataset.guide,help,'Aquí tienes los pasos de esta ventana. Si buscas otra sección, cierra esta ventana cuando termines y vuelve a preguntarme.');
  }
  async function route(raw,ticket){
    const q=normal(raw);
    if(!can('support'))return publicRoute(q);
    let id=intent(q);
    if(id&&!can(id)&&!['theme','logout'].includes(id))return result('support',visible('.tile[data-page=support]',panel()),'Tu rango no incluye esa gestión. Puedes abrir Soporte y pedir ayuda al equipo.','Consulta con tu agencia');
    if(video()){
      const section=/subtitulo|srt|vtt/.test(q)?'captions':/transcri/.test(q)?'script':/transicion/.test(q)?'transitions':/filtro/.test(q)?'filters':/efecto/.test(q)?'effects':/plantilla/.test(q)?'templates':/marca|logo/.test(q)?'brand':'';
      if(section){
        const item=visible('[data-shelf="'+section+'"]')||visible('#dvExplore');
        if(item)return result('video',item,({captions:'Añade frases en el cabezal o importa SRT o VTT. Toca los tiempos para corregirlos.',script:'Transcribe la voz o abre los subtítulos. Toca el tiempo de una frase para ir al fotograma.',transitions:'Elige el clip que entra y una transición. Ajusta su duración y reproduce desde el corte.',filters:'Selecciona un clip y elige un estilo. Original retira el filtro.',effects:'Selecciona una foto o un clip y elige un efecto de movimiento o luz.',templates:'Elige un inicio editable. Se añade al final de tu secuencia.',brand:'Añade el logo de Divas como una capa. Puedes moverla en la vista previa.'})[section]);
      }
      if(/export|descarg|guardar/.test(q))return result('video',visible('#dvExport,[data-dv=export]'),'Revisa el resultado y pulsa Exportar para crear un archivo que puedas compartir.','Exportar video');
      if(/audio|musica|volumen/.test(q))return result('videoLayers',visible('#dvVolume,[data-dv=audio],[data-tool=audio]')||visible('.dv-timeline-head'),'Añade música o selecciona una pista para regular su volumen. Reproduce el resultado antes de exportar.','Música y volumen');
      if(/capa|tiempo|recort|dividir/.test(q))return result('videoLayers',visible('.dv-timeline-head,[data-tool=layers],[data-tool=clip]')||visible('#dvEmpty [data-dv=media]'),'Selecciona el clip en la línea de tiempo para ajustar su inicio y su duración.');
      if(/formato|proporci|vertical/.test(q))return result('video',visible('#dvRatio')||visible('[data-tool=project]'),'Elige el formato en los ajustes de tu proyecto. Para historias puedes usar 9:16.','Formato del video');
      return result('video',visible('#dvEmpty [data-dv=media]')||visible('[data-dv=media]')||visible('#dvRatio'),'Añade un clip o una foto, elige la proporción y ajusta la duración en la línea de tiempo.');
    }
    if(currentDialog()&&modal()!=='helpDialog')return modalRoute(id,q);
    if(inPanel()){
      if(!id)return;
      const p=bridge().panel;
      if(id==='theme')return pageResult('account','#theme','Toca la luna o el sol para cambiar entre claro y oscuro. Se recordará tu preferencia.','Cambia la apariencia');
      const destination=({report:'performance',goals:'performance',accounts:'accounts',account:'account',gifts:'gifts',resources:'resources',profile:'profile',team:'team',support:'support',performance:'performance',landing:'landing'})[id]||'home';
      if(p.page!==destination){
        await p.guideTo(destination);
        for(let i=0;i<80&&p.loading&&ticket===sequence;i++)await new Promise(resolve=>setTimeout(resolve,50));
        if(ticket!==sequence)return;
        if(currentDialog())return modalRoute(id,q);
        if(p.page!==destination||p.loading)return result(id==='logout'?'account':id,null,'Termina los cambios pendientes o espera que cargue la sección. Puedes consultar los pasos aquí sin salir.');
      }
      if(id==='team'){
        if(/aprobar|rechaz|solicitud|pendiente/.test(q))return pageResult(id,'.team .box h2','Verifica el nombre y el correo antes de decidir. Solo se puede aprobar una solicitud con el correo confirmado.','Revisa las solicitudes');
        if(/invita|enlace|registro|registrar/.test(q))return pageResult(id,'#invite','Pulsa para copiar el enlace permanente. Compártelo con la nueva emisora y revisa su solicitud cuando confirme su correo.','Invita a una emisora');
        return pageResult(id,'.team input[type=search]','Busca por nombre, país o ID y abre la ficha de la emisora.','Encuentra una emisora');
      }
      if(id==='landing'){
        const app=/salsa/.test(q)?'salsa':/cafe/.test(q)?'cafe':'buzzcast';
        if(/foto|imagen|retrato|encuadre/.test(q))return pageResult(id,'#coverChoose','Elige tu foto. Revisa Computador y Celular, mueve la imagen y prueba la vista previa antes de publicar.');
        if(/tiktok/.test(q)&&/video|app|plataforma|cafe|salsa|buzz/.test(q))return pageResult(id,'#edit-'+app,'Pulsa TikTok y pega el enlace completo de @divass_agency. Prueba el logo en Vista previa y luego publica.');
        if(/contacto|whatsapp|tiktok/.test(q))return pageResult(id,/tiktok/.test(q)?'[name=tiktok]':'[name=whatsapp]','Revisa tus datos de contacto y comprueba los enlaces en la vista previa.');
        if(/texto|presentacion|titulo/.test(q))return pageResult(id,'#publishForm [name=headline]','Edita la presentación. Revisa la vista previa antes de publicar.');
        return pageResult(id,'.pick:has([data-video='+app+'])','Sube un MP4 o WebM de hasta 50 MB o usa TikTok. Prueba el logo en Vista previa antes de publicar.');
      }
      if(id==='report')return result(id,visible('#searchStats',panel())||visible('#platform',panel()),'Elige plataforma y mes. Busca por nombre, alias o ID y pulsa «Ver rendimiento» en la ficha.');
      if(id==='performance')return pageResult(id,'#addDay','Aquí registras las horas y monedas del día. Puedes pulsar «Registrar jornada» o seguir el recorrido para revisar los filtros.');
      if(id==='goals')return pageResult(id,'#view details summary','Abre las metas para indicar las horas y monedas que quieres alcanzar en el mes. En BuzzCast cuentan hasta 3 horas al día.');
      if(id==='profile')return pageResult(id,/buzz/.test(q)?'[name=buzzcast]':/salsa/.test(q)?'[name=salsa]':/cafe/.test(q)?'[name=cafe]':'#view form input','Completa tu ficha y los ID de tus plataformas. Pulsa «Guardar perfil» cuando termines.');
      if(id==='support')return pageResult(id,'#view summary,#view .thread,#view .box h2,#view textarea',can('accounts')?'Abre una consulta en tu bandeja para leerla y responder.':'Abre la opción de contacto y explica en qué paso te quedaste. Vuelve a Soporte para leer la respuesta.');
      if(id==='logout')return pageResult('account','.foot [data-page=logout]','Guarda tu trabajo antes de pulsar «Cerrar sesión».','Cerrar sesión');
      if(['manager','home'].includes(id))return pageResult(id,'#guideButton','Aquí puedes consultar los pasos de cada sección y buscar más guías.');
      if(id.startsWith('video'))return pageResult(id,'#launchVideo','Pulsa Videos para abrir la línea de tiempo. Puedes retomar un proyecto desde Mis videos.');
      return pageResult(id,'#launchEditor','Pulsa «Imágenes». '+(id==='manuals'?'Elige «De tu manual a un flyer».':id==='templates'?'Elige «Plantillas».':'Crea un diseño o abre uno de tus proyectos.')+' Puedo seguir guiándote allí.');
    }
    if(canvas()){
      const menu=(selector)=>{
        if(modal()==='helpDialog')find('#helpDialog').close();
        const entry=find(selector,find('#mainMenu'));
        if(entry)find('#mainMenu').open=true;
        return shown(entry)?entry:visible('#mainMenu summary');
      };
      if(id==='theme')return result('account',menu('fieldset.appearance'),'Elige Claro u Oscuro. Tu preferencia también se aplica al panel.','Apariencia');
      if(id==='gifts'){const modes=visible('#panelBody .buzzLayer .giftChoice');if(modes)return result(id,modes,'Elige la presentación del regalo en esta misma capa. Puedes deshacer el cambio.');return result(id,menu('[data-action=gifts]'),'Abre «Regalos de BuzzCast», elige la presentación y pulsa «Añadir al flyer».')}
      if(id==='manuals')return result(id,menu('[data-action=manualsOpen]'),'Busca un documento en la biblioteca y elige una página para tu flyer.');
      if(id==='account'||id==='logout')return result('account',menu('[data-action=account]'),'Desde Mi cuenta puedes cambiar tu contraseña o cerrar sesión.');
      if(id==='video'||id==='videoLayers')return result(id,menu('[data-dv-open]'),'Desde Divas Video puedes animar el flyer abierto o añadir un archivo.');
      if(/editable|respaldo|json/.test(q))return result('export',menu('[data-action=save]'),'Descarga una copia editable. Usa Abrir archivo para retomar el diseño en otro dispositivo.');
      if(/guardar|avance/.test(q))return result('export',menu('[data-action=saveLocal]'),'Guarda el proyecto y espera la confirmación antes de salir.');
      if(/formato|horizontal|vertical|tamano del lienzo/.test(q))return result('flyer',menu('[data-action=format]'),'Elige las proporciones, comprueba la vista previa y pulsa Aplicar cuando estés conforme.');
      if(id==='export'&&/descarga|export|png|jpg/.test(q))return result(id,visible('#downloadBtn'),'Elige PNG para conservar transparencias o JPG para una imagen con fondo.');
      if(id==='shared')return result(id,visible('#teamHomeEntry')||menu('[data-action=coOpen]'),'Abre «Mi equipo» para pedir ayuda con el diseño.');
      const hint=await bridge().point(q);
      if(hint)return result(['layers','photo','export','templates','manuals'].includes(id)?id:'flyer',shown(hint.target)?hint.target:visible('#mainMenu summary'),hint.text,hint.title);
      if(!id)return;
      return result(id,visible('#mainMenu summary'),'Consulta los pasos y guarda tu trabajo antes de salir del diseño.');
    }
    if(!id)return;
    if(id==='theme'||id==='logout')id='account';
    if(id==='manuals')return result(id,visible('.manual-home-entry'),'Pulsa aquí para buscar un manual y transformar una página en un flyer.');
    if(id.startsWith('video'))return result(id,visible('#projects .panel-return'),'Vuelve a Mi panel y pulsa Videos. Allí puedes añadir fotos, clips, música y texto.');
    if(id==='templates')return result(id,visible('.projects-shortcuts [data-action=templates]'),'Explora las plantillas y abre la que quieras personalizar.');
    if(id==='studio')return result(id,visible('#projectSearch'),'Escribe el nombre de un proyecto para retomarlo.');
    if(['flyer','layers','export','photo'].includes(id))return result(id,visible('#projects [data-action=newDesign],#home [data-action=blankStart]'),'Crea tu diseño o abre uno existente. Vuelve a preguntarme en el lienzo para ver la herramienta exacta.');
    return result(id,visible('#projects .panel-return'),'Vuelve a Mi panel para acceder a esta sección. Puedes revisar los pasos aquí.');
  }

  // Un recorrido apunta a controles existentes. Nunca pulsa, rellena ni envía un formulario.
  function tour(id,first){
    if(!first||!shown(first))return [];
    const base=first.getRootNode();
    const routes={
      start:[['.apps','Conoce las apps','Si ves el símbolo de reproducción en un logo, tócalo para conocer la plataforma.'],['.actions a.primary','Habla con la agencia','Envía tus dudas por WhatsApp antes de inscribirte.'],['.join-register','Solicita tu acceso','Completa el formulario de registro y confirma tu correo.']],
      access:[['#registerEmail','Revisa tu correo','Usa un correo al que tengas acceso. Aquí recibirás la confirmación.'],['#registerPassword','Elige tu contraseña','Usa al menos 12 caracteres y repite la misma contraseña abajo. No la compartas.'],['#registerForm [type=submit]','Envía tu solicitud','Después de confirmar tu correo, espera la aprobación de la agencia.']],
      profile:[['[name=schedule]','Tu horario habitual','Indica los días y las horas en que sueles transmitir.'],['[name=buzzcast]','Tus plataformas','Anota el identificador de cada app que uses. Puedes dejar las otras vacías.'],['#view form [type=submit]','Guarda tu ficha','Revisa los datos y pulsa aquí cuando quieras conservar los cambios.']],
      performance:[['#platform','Comprueba la plataforma','Cada app tiene su propio historial. Verifica cuál estás viendo.'],['#month','Elige el mes','Selecciona el mes que contiene la fecha de tu transmisión.'],['.performance .box h2','Revisa tus metas','Compara lo acumulado con tu objetivo mensual. Para anotar el total del día, vuelve a «Registrar jornada».']],
      report:[['#platform','Elige la plataforma','Los resultados corresponden a la app seleccionada.'],['#month','Cambia el período','Elige el mes que quieres comparar.'],['[data-report]','Consulta una ficha','Cada emisora tiene este botón. Pulsa el de la persona que quieres revisar para ver su detalle.']],
      team:[['#invite','Comparte el registro','Este enlace sirve para varias personas y no caduca.'],['.team .box h2','Revisa las solicitudes','Comprueba el nombre y el correo. La aprobación se habilita tras confirmar el correo.'],['.team input[type=search]','Busca en el equipo','Busca por nombre, país o ID para consultar la ficha de una emisora.']],
      accounts:[['#memberSearch','Encuentra la cuenta','Busca por nombre o correo y comprueba que la ficha sea la correcta.'],['.roleSwitch','Revisa los permisos','La marca indica el rango actual de esta ficha. Un cambio de rango requiere confirmación.']],
      landing:[['[name=headline]','Presenta la agencia','Revisa el título, la firma y la presentación.'],['[name=whatsapp]','Comprueba el contacto','Incluye el código de país y verifica también el usuario de TikTok.'],['#preview','Prueba tu portada','Usa la vista previa antes de publicar. Los cambios se muestran al público cuando pulsas «Publicar cambios».']],
      gifts:[['#giftSort','Ordena los regalos','Cambia el orden para encontrar el valor que buscas.'],['#giftMode','Elige la presentación','Solo regalo quita el fondo. Regalo y precio añade el nombre y los diamantes. Tarjeta original conserva la ficha de BuzzCast.'],['#giftGrid','Usa tu regalo','Descarga el PNG o añádelo a un flyer. Selecciona la capa para cambiar la presentación.']],
      video:[['#dvRatio','Elige el formato','Prueba el formato vertical para una historia.'],['.dv-timeline-head','Organiza los clips','En la línea de tiempo puedes recortar o añadir capas.'],['#dvExport','Exporta tu video','Reproduce todo el proyecto y comprueba el audio antes de exportar.']]
    };
    const seen=new Set([first]);
    return (routes[id]||[]).flatMap(([selector,title,text])=>{
      const element=visible(selector,base);
      if(!element||seen.has(element))return [];
      seen.add(element);return [{element,title,text}];
    });
  }
  let walk=[],step=0;
  function showStep(index){
    const item=walk[index];
    if(!item||!can(topic))return close();
    step=index;
    dockedTarget=null;
    target=shown(item.element)?item.element:null;
    if(target)target.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});
    $('#follow').hidden=false;
    $('#steps').hidden=walk.length<2;
    $('#prev').disabled=index===0;
    $('#next').disabled=index===walk.length-1;
    $('#position').textContent=(index+1)+' de '+walk.length;
    label(item.title,item.text);
    if(!index)$('#learn').focus({preventScroll:true});
    else if($('#next').disabled)$('#prev').focus({preventScroll:true});
    schedule();
  }
  $('#prev').onclick=()=>showStep(step-1);
  $('#next').onclick=()=>showStep(step+1);
  async function ask(raw){
    if(!raw.trim())return;
    const intentText=normal(raw);
    if(window.DivasAI?.enabled&&(!currentDialog()||modal()==='helpDialog')){
      if(window.DivasAI.site&&/(cambia|modifica|reescri|mejora|edita).*(pagina|portada|sitio web)/.test(intentText)&&!/^(¿?como|donde)/.test(intentText))return invokeAI(raw,'site');
      if(canvas()&&/(crea|hazme|genera|disena).*(filtro|efecto|ajuste|herramienta)/.test(intentText))return invokeAI(raw,'tool');
      if(canvas()&&/(crea|hazme|genera|disena).*(imagen|flyer|afiche|fondo)/.test(intentText))return invokeAI(raw,'create');
      if(canvas()&&/(edita|transforma|retoca|modifica).*(foto|imagen|diseno|flyer)/.test(intentText))return invokeAI(raw,'edit');
      if(/^ia\b/.test(intentText))return invokeAI(raw);
    }
    const ticket=++sequence;
    pending=true;hideTip();target=null;
    input.blur();input.value='';
    $('#chat').hidden=true;$('#steps').hidden=$('#follow').hidden=true;
    label('Un momento…','Estoy buscando la herramienta.');
    let answer;
    try{answer=await route(raw,ticket)}catch{}
    if(ticket!==sequence)return;
    pending=false;
    if(!answer||!can(answer.id))return question('No encontré esa herramienta. Prueba con una de estas preguntas o escribe el nombre del botón.');
    topic=answer.id;
    const info=guide.lookup(topic);
    walk=[{element:answer.element,title:answer.title||info.title,text:answer.text||info.description},...tour(topic,answer.element)];
    showStep(0);
  }
  window.DivasBot={ask};
  // La captura mantiene el gesto sobre el robot aunque el dedo cruce el lienzo.
  function destination(e){
    const vv=window.visualViewport,ox=vv?.offsetLeft||0,oy=vv?.offsetTop||0;
    const w=vv?.width||innerWidth,h=vv?.height||innerHeight;
    const x=clamp(e.clientX-ox,0,w),y=clamp(e.clientY-oy,0,h);
    const nearest=Math.min(x,w-x,y,h-y);
    const edge=nearest===x?'left':nearest===w-x?'right':nearest===y?'top':'bottom';
    return {ox,oy,w,h,x,y,edge,vertical:edge==='left'||edge==='right'};
  }
  function moveDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.moving){
      if(Math.hypot(dx,dy)<d.threshold)return;
      d.moving=true;hideTip();flight?.cancel();
      if(!card.hidden)close(false);
      robot.classList.remove('narrow');
      robot.dataset.pull=d.grip;
    }
    const {x,y,w,h,ox,oy,edge,vertical}=destination(e);
    const px=Math.round(ox+clamp(x-d.mx,0,w-d.size));
    const py=Math.round(oy+clamp(y-d.my,0,h-d.size));
    robot.style.transform=`translate3d(${px}px,${py}px,0)`;
    if(Math.abs(dx)>6)robot.style.setProperty('--dir',dx<0?'-1':'1');
    // Una marca fina anticipa dónde se va a asomar.
    const bar= Math.min(56,d.size);
    landing.hidden=false;
    landing.style.width=(vertical?4:bar)+'px';
    landing.style.height=(vertical?bar:4)+'px';
    landing.style.left=ox+(vertical?(edge==='left'?1:w-5):clamp(x-bar/2,2,w-bar-2))+'px';
    landing.style.top=oy+(vertical?clamp(y-bar/2,2,h-bar-2):(edge==='top'?1:h-5))+'px';
  }
  function finishDrag(e,cancel=false){
    if(!drag||e&&e.pointerId!==drag.id)return;
    const d=drag;drag=null;
    if(robot.hasPointerCapture(d.id))robot.releasePointerCapture(d.id);
    if(d.moving){
      suppressTap=true;
      returnFrom=robot.style.transform;
      delete robot.dataset.pull;
      landing.hidden=true;
      if(!cancel){
        const {x,y,w,h,edge,vertical}=destination(e);
        dock(vertical?edge==='left':x<w/2,y/h,true,edge,vertical?y/h:x/w);
      }
    }
    active();schedule();
  }
  robot.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    // No iniciar el arrastre nativo de un enlace o de una imagen que quede debajo.
    if(e.pointerType==='mouse')e.preventDefault();
    suppressTap=false;
    const r=robot.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
    const x=mx/r.width,y=my/r.height;
    const grip=y>=.78?'feet':y>=.3&&(x<.28||x>.72)?'fly':'float';
    try{robot.setPointerCapture(e.pointerId)}catch{return}
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,size:r.width,mx,my,grip,threshold:e.pointerType==='touch'?8:5};
    robot.style.setProperty('--dir',x<.5?'-1':'1');
  });
  robot.addEventListener('dragstart',e=>e.preventDefault());
  robot.addEventListener('pointermove',moveDrag);
  robot.addEventListener('pointerup',e=>finishDrag(e));
  for(const type of ['pointercancel','lostpointercapture'])robot.addEventListener(type,e=>finishDrag(e,true));
  window.addEventListener('blur',()=>finishDrag(null,true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishDrag(null,true)});
  robot.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});
  for(const name of ['pointermove','pointerup','pointercancel','touchstart','touchmove','touchend'])
    robot.addEventListener(name,e=>e.stopPropagation(),{passive:true});
  robot.onclick=e=>{
    if(suppressTap&&e.detail){suppressTap=false;e.preventDefault();return}
    if(card.hidden)question();else close();
  };
  $('#exit').onclick=()=>close();
  $('#again').onclick=()=>question();
  $('#question').onsubmit=e=>{e.preventDefault();ask(input.value)};
  $('#learn').onclick=()=>{const key=topic;close(false);guide.show(key,robot)};
  $('#pause').onclick=()=>{
    quiet=!quiet;
    try{localStorage.setItem(pref,quiet?'1':'0')}catch{}
    $('#pause').textContent=quiet?'Activar consejos':'Pausar consejos';
    $('#copy').textContent=quiet?'Pausé los consejos y el paseo. Puedes seguir preguntándome cuando quieras.':'Volveré a darte consejos mientras recorres Divas.';
    schedule();
  };
  $('#side').onclick=()=>{dock(!side,level);close()};
  function active(){lastInput=performance.now();if(peek)stopPeek()}
  for(const name of ['pointerdown','keydown','wheel','touchmove'])document.addEventListener(name,active,{capture:true,passive:true});
  robot.addEventListener('pointerenter',active);
  preferQuiet.addEventListener('change',()=>{
    if(still()){flight?.cancel();robot.classList.add('quiet')}
    hideTip();
  });
  // Los atajos del editor no reciben las teclas escritas en la pregunta.
  for(const type of ['input','click','keydown','keyup','submit','pointerdown'])root.addEventListener(type,e=>{
    e.stopPropagation();
    if(type==='keydown'&&e.key==='Escape'&&!card.hidden){e.preventDefault();close()}
  });
  document.addEventListener('pointerdown',e=>{
    if(e.composedPath().includes(host))return;
    hideTip();
    if(!card.hidden)close(false);
  },true);
  document.addEventListener('focusin',e=>{
    if(e.composedPath().includes(host))return;
    hideTip();
    if(!card.hidden&&!pending)close(false);
  });
  // La apertura de ventanas y la carga de datos también pueden desplazar el control.
  let lastBounds='';
  setInterval(()=>{
    if(document.hidden||!target||card.hidden)return;
    if(!shown(target))return close(false);
    const {x,y,width,height}=target.getBoundingClientRect();
    const rect=[x,y,width,height].join(',');
    if(rect!==lastBounds){lastBounds=rect;schedule()}
  },150);
  const observer=new MutationObserver(records=>{
    if(records.some(r=>r.attributeName==='data-locked')&&!card.hidden)close(false);
    if(records.some(r=>r.attributeName==='data-shelf'||r.attributeName==='data-studio'))observeTools();
    sync();
  });
  observer.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['open','data-panel','data-locked','data-studio','data-inspector','data-shelf','data-mobile-empty','data-timeline-expanded']});
  for(const el of [window,window.visualViewport,panel()].filter(Boolean)){
    el.addEventListener('scroll',schedule,{capture:true,passive:true});
    el.addEventListener('resize',schedule);
  }
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('visibilitychange',hideTip);
  document.addEventListener('divas-theme',schedule);
  window.addEventListener('pageshow',sync);
  const sizeObserver=new ResizeObserver(schedule);
  sizeObserver.observe(card);
  const observeTools=()=>{for(const node of document.querySelectorAll('#vxRail,#toolRail'))sizeObserver.observe(node)};
  observeTools();
  if(platforms)new ResizeObserver(schedule).observe(platforms);
  function init(){
    if(ready)return;
    ready=true;sync();
    setTimeout(()=>speak(greet),1700);
    setInterval(stroll,22000);
    setInterval(()=>{
      const tips=hints();
      speak(++tipIndex%4===0?greet:tips[(tipIndex-1)%tips.length]);
    },39000);
  }
  $('link').onload=init;
  host.hidden=true;
  document.body.append(host);
  if($('link').sheet)init();
})();
