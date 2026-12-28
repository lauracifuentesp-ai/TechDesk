/**
 * Prueba del APK comprometido en GitHub. Usa el emulador Android real y
 * la API Node.js con una base de datos independiente en memoria.
 */
import {spawn,execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import assert from 'node:assert/strict';
const pkg='co.edu.techdesk.mobile';
const out='evidencias-android';
mkdirSync(out,{recursive:true});
const adb=(...args)=>execFileSync('adb',args,{encoding:'utf8',timeout:25000,maxBuffer:8*1024*1024}).trim();
const capture=name=>writeFileSync(out+'/'+name+'.png',execFileSync('adb',['exec-out','screencap','-p'],{timeout:25000,maxBuffer:12*1024*1024}));
async function waitFor(fn,label,ms=45000){
 const end=Date.now()+ms;let last;
 while(Date.now()<end){try{let r=await fn();if(r)return r}catch(e){last=e.message}await sleep(900)}
 throw new Error('Tiempo agotado: '+label+(last?' ('+last+')':''));
}
async function clickNative(text){
  const point=await waitFor(()=>{
    adb('shell','uiautomator','dump','/sdcard/techdesk-ui.xml');
    const xml=adb('shell','cat','/sdcard/techdesk-ui.xml');
    const node=[...xml.matchAll(/<node\b[^>]*>/g)].map(x=>x[0]).find(x=>x.includes('text="'+text+'"'));
    if(!node)return false;
    const b=node.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    return b?[Math.round((+b[1]+ +b[3])/2),Math.round((+b[2]+ +b[4])/2)]:false;
  },'botón nativo '+text);
  adb('shell','input','tap',String(point[0]),String(point[1]));
}
class CDP {
  constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();ws.addEventListener('message',event=>{const value=JSON.parse(event.data);const next=this.pending.get(value.id);if(next){this.pending.delete(value.id);value.error?next.reject(Error(value.error.message)):next.resolve(value.result)}})}
  static async connect(url){
    const ws=new WebSocket(url);
    await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',()=>reject(Error('No fue posible abrir DevTools')),{once:true})});
    return new CDP(ws);
  }
  call(method,params={}){
    return new Promise((resolve,reject)=>{const id=++this.id;const timer=setTimeout(()=>{this.pending.delete(id);reject(Error('Tiempo agotado en '+method))},12000);
      this.pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});this.ws.send(JSON.stringify({id,method,params}))});
  }
  async evaluate(expression){const reply=await this.call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(reply.exceptionDetails)throw new Error(reply.exceptionDetails.text);return reply.result.value}
  close(){this.ws.close()}
}
const server=spawn(process.execPath,['src/server.js'],{env:{...process.env,HOST:'127.0.0.1',PORT:'3000',DB_PATH:':memory:'},stdio:['ignore','inherit','inherit']});
let cdp,forwardPort;
const result={prueba:'APK Android real en emulador',estado:'Fallida',comprobaciones:[]};
try{
 await waitFor(async()=> (await fetch('http://127.0.0.1:3000/api/health')).ok,'API central');
 result.comprobaciones.push('API central iniciada');
 adb('install','-r','android/dist/TechDeskMobile.apk');
 result.comprobaciones.push('Instalación del APK exitosa');
 adb('shell','am','start','-W','-n',pkg+'/.MainActivity');
 await sleep(1200);capture('01_conexion');
 await clickNative('Conectar');
 const pid=await waitFor(()=>adb('shell','pidof',pkg).split(/\s+/)[0]||false,'proceso de la app');
 forwardPort=adb('forward','tcp:0','localabstract:webview_devtools_remote_'+pid);
 const target=await waitFor(async()=>{
   const r=await fetch('http://127.0.0.1:'+forwardPort+'/json/list');if(!r.ok)return false;
   const list=await r.json();return list.find(x=>x.type==='page'&&x.url.includes('/mobile/')&&x.webSocketDebuggerUrl)||false;
 },'WebView del APK y acceso a interfaz móvil',60000);
 // WebView 113+ habilita DevTools automáticamente en compilaciones de depuración.
 cdp=await CDP.connect(target.webSocketDebuggerUrl);
 await waitFor(()=>cdp.evaluate('document.readyState === "complete" && !!document.querySelector("#login-form")'),'pantalla de login');
 capture('02_inicio_sesion');
 await cdp.evaluate('document.querySelector("#demo").click(); document.querySelector("#login-form button[type=submit]").click(); true');
 await waitFor(()=>cdp.evaluate('!document.querySelector("#app").hidden && document.querySelectorAll("#tickets .ticket").length > 0'),'inicio de sesión y solicitudes');
 result.comprobaciones.push('Inicio de sesión como docente y consulta de solicitudes desde el APK');
 capture('03_solicitudes');
 const title='Prueba de APK Android';
 await cdp.evaluate(`document.querySelector('#new-ticket').click(); const f = document.querySelector('#ticket-form');f.elements.title.value=${JSON.stringify(title)};f.elements.description.value='Registro desde el APK instalado en Android';f.elements.category.value='Redes';f.elements.priority.value='Alta';f.elements.location.value='Aula de prueba';true`);
 capture('04_nueva_solicitud');
 await cdp.evaluate('document.querySelector("#ticket-form").requestSubmit(); true');
 await waitFor(()=>cdp.evaluate(`!document.querySelector('#home').hidden && Array.from(document.querySelectorAll('#tickets .ticket')).some(e=>e.textContent.includes(${JSON.stringify(title)}))`),'creación de solicitud desde Android');
 capture('05_solicitud_registrada');
 const access=await fetch('http://127.0.0.1:3000/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@techdesk.test',password:'DemoAdmin123'})});
 assert.equal(access.status,200);const {token}=await access.json();
 const query=await fetch('http://127.0.0.1:3000/api/tickets',{headers:{Authorization:'Bearer '+token}});assert.equal(query.status,200);
 const tickets=await query.json(),created=tickets.find(t=>t.title===title);assert.ok(created);assert.equal(created.status,'Abierta');
 result.comprobaciones.push('Solicitud creada en Android visible para el administrador en la API central');
 result.solicitud={id:created.id,titulo:created.title,estado:created.status};
 await cdp.evaluate(`Array.from(document.querySelectorAll('#tickets .ticket')).find(e=>e.textContent.includes(${JSON.stringify(title)})).click(); true`);
 await waitFor(()=>cdp.evaluate('!document.querySelector("#detail").hidden && document.querySelector("#detail-body").textContent.includes("Solicitud registrada")'),'historial del caso');
 capture('06_historial');
 result.comprobaciones.push('Historial de la solicitud disponible desde el APK');
 result.estado='Exitosa';console.log(JSON.stringify(result,null,2));
}catch(e){
 result.error=e.message;console.error(e);process.exitCode=1;
 try{capture('error-android')}catch{}
 try{writeFileSync(out+'/logcat.txt',adb('logcat','-d','-t','300'))}catch{}
}finally{
 writeFileSync(out+'/resultado.json',JSON.stringify(result,null,2));
 if(cdp)cdp.close();
 if(forwardPort)try{adb('forward','--remove','tcp:'+forwardPort)}catch{}
 server.kill();
}
