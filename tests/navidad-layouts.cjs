'use strict';
const assert=require('node:assert/strict'),N=require('../assets/divas-navidad.js'),L=require('../assets/divas-flyer-layouts.js'),A=require('../assets/divas-navidad-art.js');
const W=[[1080,1920],[1080,1080],[1920,1080],[1428,400]],items=new Map(A.items.map(a=>[a.id,a]));assert.equal(items.size,A.items.length);assert.ok(items.size>=28);assert.ok([...items.values()].every(x=>x.nombre&&x.grupo&&x.aspect>0));let checks=0;
for(const [ancho,alto] of W)for(const k of Object.keys(N.families))for(const n of [0,1,2,3]){
 const size={ancho,alto},s=N.withVariants(N.plan(L,size,k,2),size,n),roles=['logo','idea_kicker','titulo','idea_fecha','descripcion','accion','contacto','idea_hero',...L.apps.map(x=>x.role),...Array.from({length:n},(_,i)=>'idea_var_'+(i+1))];
 for(const [i,key] of roles.entries()){const a=s[key];assert.ok(a.x-a.w/2>=-.01&&a.x+a.w/2<=ancho+.01&&a.y-a.h/2>=-.01&&a.y+a.h/2<=alto+.01&&a.w>0&&a.h>0,k+' '+key+' limits');for(const j of roles.slice(i+1)){const b=s[j];assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2-.01||Math.abs(a.y-b.y)>=(a.h+b.h)/2-.01,[ancho,alto,k,key,j].join('/'));}}
 for(const h of [0,1]){const ornaments=N.ornaments(size,k,s,h);assert.ok(ornaments.every(o=>items.has(o.type)));assert.ok(ornaments.some(o=>o.role==='nv_foco'));assert.ok(!N.ornaments(size,k,s,h,{photo:true}).some(o=>o.role==='nv_foco'));}
 checks++;
}
const role=(name,rest)=>N.logoRole({kind:'image',category:'logos',name,...rest});
assert.equal(role('Logotipo Divas Agency diamanté'),'divas');assert.equal(role('Cafetería Luna'),'');assert.equal(role('Café en vivo'),'cafe');assert.equal(role('Partner',{style:{flyerLogo:'divas'}}),'divas');assert.equal(role('Divas amiga',{style:{flyerLogo:'externo'}}),'');assert.equal(role('Salsa',{category:'figuras'}),'');
console.log('PASS',checks,'seasonal layouts with one to four Divas marks, all four formats; editable catalogue and brand routing');
