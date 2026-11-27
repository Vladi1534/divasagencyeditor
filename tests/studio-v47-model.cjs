'use strict';
const a=require('node:assert/strict'),M=require('../assets/divas-video-model.js');
const video={id:'film',name:'Clip',kind:'video',type:'video/webm',duration:12,width:160,height:90,size:2000};
const audio={id:'voice',name:'Voz',kind:'audio',type:'audio/ogg',duration:12,size:2000};
for(const asset of [video,audio]){
 const p=M.blank(),c=asset===audio?M.audioLayer(asset,2):M.scene(asset);Object.assign(c,{in:2,out:10,rate:2});(asset===audio?p.audio:p.scenes).push(c);
 a.equal(M.duration(c),4);a.equal(M.sourceTime(c,1),4);
 const start=c.start||0;const right=M.split(p,c.id,start+1.5);const [l,r]=asset===audio?p.audio:p.scenes;
 a.equal(l.out,5);a.equal(r.in,5);a.equal(r.id,right);a.equal(M.total(p),start+4);
 if(asset===audio)a.equal(r.start,3.5);
 const restored=M.normalize(p,[asset]);a.equal(M.rate((asset===audio?restored.audio:restored.scenes)[0]),2);
 const q=structuredClone(l);M.trim(q,l,'start',.5,asset.duration);a.equal(q.in,3);a.equal(q.out,5);if(asset===audio)a.equal(q.start,2.5);else a.equal('start' in q,false);
 M.trim(q,{...q},'end',100,asset.duration);a.equal(q.out,asset.duration);
}
const still=M.scene({id:'pic',kind:'image',name:'Foto'});M.trim(still,{...still},'start',1);a.equal(still.duration,4);a.equal('start' in still,false);
const old={...M.scene(video),rate:undefined};a.equal(M.duration(old),12);const lock={...old,locked:true};a.throws(()=>M.trim(lock,lock,'end',1),/desbloqueado/);
console.log('PASS source-relative speed, split, edge trim, AV sync, legacy timing and locks');

a.equal(M.nearestRatio(1920,1080),'16:9');a.equal(M.nearestRatio(1080,1920),'9:16');a.equal(M.nearestRatio(1080,1060),'1:1');
const manual=M.blank();M.changeRatio(manual,'9:16');a.equal(M.normalize(manual,[]).ratioMode,'manual');
const oldFormat=M.blank();delete oldFormat.ratioMode;a.equal(M.normalize(oldFormat,[]).ratioMode,'manual');
