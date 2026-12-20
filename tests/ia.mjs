import assert from 'node:assert/strict';
import {handle} from '../supabase/functions/divas-ai/handler.mjs';
let enabled=false,site=false,ready=false,limit=false,revoked=false,spent=0;
const env=k=>({SUPABASE_URL:'https://example.invalid',SUPABASE_ANON_KEY:'public',DIVAS_OPENAI_API_KEY:ready?'test-key':''})[k];
async function fake(url,init){
  if(url.endsWith('/user'))return Response.json({id:'synthetic'});
  if(url.endsWith('_state'))return Response.json({enabled,site});
  if(url.endsWith('_take'))return Response.json(!limit);
  assert.equal(url,'https://api.openai.com/v1/responses');
  assert.equal(init.headers.Authorization,'Bearer test-key');
  assert.ok(!JSON.stringify(init).includes('synthetic'));
  spent++;
  const b=JSON.parse(init.body);
  assert.ok(b.instructions.includes('🤖DivasBot💋'));
  assert.equal(b.model,'gpt-6.3-astra');assert.equal(b.store,false);
  if(revoked)enabled=false;
  const t=b.text?.format.name;
  const text=t==='propuesta'?'{"answer":"Propuesta","value":"Hola"}':t==='ajuste'?'{"answer":"Listo","name":"Rosa","changes":[{"key":"fotoGlamour","value":250},{"key":"script","value":1}]}':'Hola';
  const output=b.tools?[{type:'image_generation_call',result:'iVBORTEST'}]:[{type:'message',content:[{type:'output_text',text}]}];
  return Response.json({status:'completed',output});
}
async function post(kind,data={},auth=true){
 const req=new Request('https://example.invalid',{method:'POST',headers:auth?{authorization:'Bearer test'}:{},body:JSON.stringify({prompt:'Hola',kind,...data})});
 const res=await handle(req,env,fake);return [res.status,await res.json()];
}
assert.equal((await post('chat',{},false))[0],401);
assert.equal((await post('chat',{enabled:true}))[0],403);
enabled=true;
assert.deepEqual(await post('status'),[200,{ready:false}]);
assert.equal((await post('chat'))[0],503);
ready=true;
assert.equal((await post('site',{field:'intro',original:'Hola'}))[0],403);
site=true;
assert.equal((await post('site',{field:'whatsapp',original:'Hola'}))[0],400);
assert.equal((await post('edit',{image:'https://external.invalid'}))[0],400);
limit=true;assert.equal((await post('chat'))[0],429);
assert.equal(spent,0);
limit=false;
assert.deepEqual((await post('tool'))[1].changes,{fotoGlamour:100});
assert.equal((await post('site',{field:'intro',original:'Hola'}))[1].value,'Hola');
assert.equal((await post('edit',{image:'data:image/jpeg;base64,aaaa'}))[1].image,'iVBORTEST');
assert.equal((await post('create'))[0],200);
assert.equal((await post('chat'))[1].answer,'Hola');
revoked=true;assert.equal((await post('chat'))[0],403);
console.log('PASS IA. Sin sesión, rol, configuración, límites, herramientas, propuestas, imágenes y revocación. Sin cargo.');
