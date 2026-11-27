/* A video project is an application destination. No modal, second editor instance or media in the URL. */
(function () {
 'use strict';
 window.DivasVideoRoute=function({active,open,close,report}){
  const route=()=>/^#video(?:\/([A-Za-z0-9-]{1,80}))?$/.exec(location.hash);
  const state=()=>history.state&&typeof history.state==='object'?history.state:{};
  let base='',pushed=false,current='',running=false,again=false;
  function enter(){
   if(active())return;
   const r=route();base=r?'':location.hash;pushed=r?!!state().divasVideo:false;
   if(!r){history.pushState({...state(),divasVideo:true},'','#video');pushed=true;}
   current=location.hash;
  }
  function sync(id){if(!active()||!route())return;const next=id?'#video/'+id:'#video';
   if(location.hash!==next)history.replaceState({...state(),divasVideo:pushed},'',next);current=next;}
  function leave(fromHistory=false,reset=false){
   if(!fromHistory&&route()){
    if(pushed&&!reset)history.back();
    else history.replaceState({...state(),divasVideo:false},'',location.pathname+location.search+base);
   }
   current='';pushed=false;
  }
  async function restore(){
   if(running){again=true;return;}running=true;
   try{const r=route();
    if(r){if(!active()||location.hash!==current)await open(r[1]||null);}
    else if(active()){if(!await close(true)){history.pushState({...state(),divasVideo:true},'',current||'#video');pushed=true;}}
   }catch(e){report(e.message);}
   finally{running=false;if(again){again=false;queueMicrotask(restore);}}
  }
  window.addEventListener('popstate',restore);
  return {enter,sync,leave,restore};
 };
})();
