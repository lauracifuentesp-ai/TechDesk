import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildServer } from '../src/server.js';
test('Flujo integrado: autenticación, roles, registro, seguimiento e historial',async t=>{
 const server=buildServer(':memory:');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 async function call(path,method='GET',token,body){
  const r=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()}
 }
 assert.equal((await fetch(base+'/')).status,200);
 assert.equal((await call('/api/health')).data.status,'ok');
 assert.equal((await call('/api/tickets')).status,401);
 assert.equal((await call('/api/login','POST',null,{email:'admin@techdesk.test',password:'wrong'})).status,401);
 const requester=(await call('/api/login','POST',null,{email:'docente@techdesk.test',password:'DemoDoc123'})).data.token;
 const admin=(await call('/api/login','POST',null,{email:'admin@techdesk.test',password:'DemoAdmin123'})).data.token;
 const tech=(await call('/api/login','POST',null,{email:'tecnico@techdesk.test',password:'DemoTec123'})).data.token;
 assert.ok(requester&&admin&&tech);
 const hidden=(await call('/api/tickets','POST',admin,{title:'Caso interno',description:'Prueba',location:'Oficina',category:'Redes',priority:'Alta'})).data;
 assert.equal((await call('/api/tickets/'+hidden.id,'GET',requester)).status,404);
 assert.equal((await call('/api/tickets','GET',requester)).data.some(x=>x.id===hidden.id),false);
 assert.equal((await call('/api/tickets','POST',requester,{title:'',description:'x',location:'Aula',category:'Redes',priority:'Alta'})).status,400);
 const created=await call('/api/tickets','POST',requester,{title:'Prueba de conexión',description:'Sin internet',location:'Aula 101',category:'Redes',priority:'Alta'});
 assert.equal(created.status,201);
 const id=created.data.id;
 assert.equal(created.data.status,'Abierta');
 assert.equal((await call('/api/tickets/'+id,'PATCH',requester,{status:'Resuelta'})).status,403);
 const assigned=await call('/api/tickets/'+id,'PATCH',admin,{technician_id:2,status:'En proceso'});
 assert.equal(assigned.status,200);assert.equal(assigned.data.technician_id,2);
 const solved=await call('/api/tickets/'+id,'PATCH',tech,{status:'Resuelta',note:'Conectividad restablecida'});
 assert.equal(solved.status,200);
 const detail=await call('/api/tickets/'+id,'GET',requester);
 assert.equal(detail.data.ticket.status,'Resuelta');
 assert.ok(detail.data.history.some(h=>h.event.includes('Conectividad restablecida')));
 assert.equal((await call('/api/tickets/'+id,'PATCH',admin,{status:'Cerrada'})).status,200);
 assert.equal((await call('/api/tickets/'+id,'PATCH',admin,{status:'Abierta'})).status,400);
 assert.equal((await call('/api/logout','POST',requester)).status,200);
 assert.equal((await call('/api/tickets','GET',requester)).status,401);
});
