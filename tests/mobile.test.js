import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildServer } from '../src/server.js';
test('Móvil: entrega de interfaz y registro desde perfil solicitante visible para administración',async t=>{
  const server=buildServer(':memory:');await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  for(const [path,type] of [['/mobile/','text/html'],['/mobile/style.css','text/css'],['/mobile/app.js','text/javascript'],['/mobile/manifest.webmanifest','application/manifest+json'],['/mobile/icon-192.png','image/png'],['/mobile/icon-512.png','image/png']]){
    const response=await fetch(base+path);
    assert.equal(response.status,200,path);
    assert.ok(response.headers.get('content-type').startsWith(type),path);
    assert.ok((await response.arrayBuffer()).byteLength>100,path);
  }
  const html=await (await fetch(base+'/mobile/')).text();
  assert.match(html,/TechDesk Móvil/);assert.match(html,/ticket-form/);
  const manifest=await (await fetch(base+'/mobile/manifest.webmanifest')).json();
  assert.equal(manifest.start_url,'/mobile/');
  assert.equal(manifest.display,'standalone');
  const call=async(path,method='GET',token,data)=>{const r=await fetch(base+'/api/'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});return {status:r.status,body:await r.json()}};
  const doc=(await call('login','POST',null,{email:'docente@techdesk.test',password:'DemoDoc123'})).body.token;
  const admin=(await call('login','POST',null,{email:'admin@techdesk.test',password:'DemoAdmin123'})).body.token;
  const created=await call('tickets','POST',doc,{title:'Caso móvil',description:'Registro de prueba',category:'Redes',location:'Aula 302',priority:'Alta'});
  assert.equal(created.status,201);
  const id=created.body.id;
  assert.ok((await call('tickets','GET',admin)).body.some(t=>t.id===id));
  assert.equal((await call('tickets/'+id,'PATCH',admin,{status:'En proceso',technician_id:2})).status,200);
  const detail=(await call('tickets/'+id,'GET',doc)).body;
  assert.equal(detail.ticket.status,'En proceso');
  assert.ok(detail.history.some(h=>h.event==='Estado: Abierta → En proceso'));
  assert.equal((await call('tickets/'+id,'PATCH',doc,{status:'Resuelta'})).status,403);
});
