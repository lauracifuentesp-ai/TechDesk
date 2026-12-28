import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDatabase } from './db.js';
import { createService, HttpError } from './service.js';
const defaultPath=fileURLToPath(new URL('../data/techdesk.sqlite',import.meta.url));
const assets={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/mobile':'mobile/index.html','/mobile/':'mobile/index.html','/mobile/index.html':'mobile/index.html','/mobile/style.css':'mobile/style.css','/mobile/app.js':'mobile/app.js','/mobile/manifest.webmanifest':'mobile/manifest.webmanifest','/mobile/icon-192.png':'mobile/icon-192.png','/mobile/icon-512.png':'mobile/icon-512.png'};
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.png':'image/png'};
async function body(req){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>20000)throw new HttpError(413,'Solicitud demasiado grande.')}try{const value=JSON.parse(raw);if(!value||Array.isArray(value)||typeof value!=='object')throw Error();return value}catch{throw new HttpError(400,'JSON no válido.')}} 
export function buildServer(path=process.env.DB_PATH||defaultPath){
 const db=openDatabase(path),svc=createService(db);
 const server=createServer(async(req,res)=>{
   const url=new URL(req.url,'http://localhost'),p=url.pathname,m=req.method;
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Referrer-Policy','no-referrer');
   const json=(status,content)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(content))};
   try{
     if(m==='GET'&&assets[p]){const f=assets[p];const bytes=await readFile(new URL('../web/'+f,import.meta.url));res.writeHead(200,{'Content-Type':types[f.slice(f.lastIndexOf('.'))],'Cache-Control':'no-cache','Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});return res.end(bytes)}
     if(m==='GET'&&p==='/api/health')return json(200,{status:'ok'});
     if(m==='POST'&&p==='/api/login')return json(200,svc.login(await body(req)));
     if(!p.startsWith('/api/'))throw new HttpError(404,'Ruta no encontrada.');
     const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
     const user=svc.authenticate(token);
     if(m==='POST'&&p==='/api/logout'){svc.logout(token);return json(200,{ok:true})}
     if(m==='GET'&&p==='/api/me')return json(200,user);
     if(m==='GET'&&p==='/api/technicians')return json(200,svc.technicians(user));
     if(m==='GET'&&p==='/api/tickets')return json(200,svc.list(user));
     if(m==='POST'&&p==='/api/tickets')return json(201,svc.create(user,await body(req)));
     const match=p.match(/^\/api\/tickets\/(\d+)$/);
     if(match&&m==='GET')return json(200,svc.detail(user,Number(match[1])));
     if(match&&m==='PATCH')return json(200,svc.update(user,Number(match[1]),await body(req)));
     throw new HttpError(404,'Ruta no encontrada.');
   }catch(e){if(!e.status)console.error(e);if(!res.headersSent)json(e.status||500,{error:e.status?e.message:'Error interno del servidor.'});else res.end()}
 });
 server.on('close',()=>db.close());
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||3000);
 buildServer().listen(port,host,()=>console.log('TechDesk disponible en http://'+host+':'+port));
}
