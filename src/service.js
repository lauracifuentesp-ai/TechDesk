import { randomBytes } from 'node:crypto';
import { verifyPassword, ticketSelect } from './db.js';
export class HttpError extends Error{constructor(status,message){super(message);this.status=status}}
const priorities=['Baja','Media','Alta','Crítica'];
const statuses=['Abierta','En proceso','Resuelta','Cerrada'];
const categories=['Hardware','Software','Redes','Cuentas y accesos','Otros'];
const transitions={'Abierta':['En proceso','Cerrada'],'En proceso':['Abierta','Resuelta'],'Resuelta':['En proceso','Cerrada'],'Cerrada':[]};
const text=(v,label,max=250)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw new HttpError(400,label+' es obligatorio (máximo '+max+' caracteres).');return v.trim()};
const choice=(v,options,label)=>{if(!options.includes(v))throw new HttpError(400,label+' no válido.');return v};
export function createService(db){
 const sessions=new Map();
 const clean=u=>({id:u.id,name:u.name,email:u.email,role:u.role});
 const publicTicket=id=>db.prepare(ticketSelect+' WHERE t.id=?').get(id);
 function ticketFor(user,id){const t=publicTicket(id);if(!t||(user.role==='requester'&&t.requester_id!==user.id))throw new HttpError(404,'Solicitud no encontrada.');return t}
 function history(id,user,event){db.prepare('INSERT INTO ticket_history (ticket_id,actor_id,event) VALUES (?,?,?)').run(id,user.id,event)}
 return {
   login({email,password}){
     if(typeof email!=='string'||typeof password!=='string'||password.length>256)throw new HttpError(401,'Credenciales incorrectas.');
     const user=db.prepare('SELECT * FROM users WHERE email=?').get(email.trim().toLowerCase());
     if(!user||!verifyPassword(password,user.password_hash))throw new HttpError(401,'Credenciales incorrectas.');
     const token=randomBytes(32).toString('hex');sessions.set(token,{user:clean(user),expires:Date.now()+8*3600*1000});return {token,user:clean(user)};
   },
   authenticate(token){const session=sessions.get(token);if(!session||session.expires<Date.now()){sessions.delete(token);throw new HttpError(401,'Inicia sesión para continuar.')}return session.user},
   logout(token){sessions.delete(token)},
   list(user){return user.role==='requester'?db.prepare(ticketSelect+' WHERE t.requester_id=? ORDER BY t.id DESC').all(user.id):db.prepare(ticketSelect+' ORDER BY t.id DESC').all()},
   detail(user,id){const ticket=ticketFor(user,id);return {ticket,history:db.prepare('SELECT h.*, u.name AS actor_name FROM ticket_history h JOIN users u ON h.actor_id=u.id WHERE h.ticket_id=? ORDER BY h.id DESC').all(id)}},
   technicians(user){if(user.role==='requester')throw new HttpError(403,'No autorizado.');return db.prepare("SELECT id,name FROM users WHERE role='technician' ORDER BY name").all()},
   create(user,data){
      const values=[text(data.title,'Título',120),text(data.description,'Descripción',1000),choice(data.category,categories,'Categoría'),text(data.location,'Ubicación',100),choice(data.priority,priorities,'Prioridad'),user.id];
      db.exec('BEGIN');
      try { const id=db.prepare('INSERT INTO tickets(title,description,category,location,priority,requester_id) VALUES (?,?,?,?,?,?)').run(...values).lastInsertRowid;
      history(id,user,'Solicitud registrada');db.exec('COMMIT');return publicTicket(id); }catch(e){db.exec('ROLLBACK');throw e}
   },
   update(user,id,data){
      if(user.role==='requester')throw new HttpError(403,'No tienes permiso para modificar la gestión.');
      const t=ticketFor(user,id);
      const status=data.status===undefined?t.status:choice(data.status,statuses,'Estado');
      const priority=data.priority===undefined?t.priority:choice(data.priority,priorities,'Prioridad');
      if(t.status!==status&&!transitions[t.status].includes(status))throw new HttpError(400,'No se permite ese cambio de estado.');
      let tech=data.technician_id===undefined?t.technician_id:data.technician_id;
      if(tech!==null&&(!Number.isInteger(tech)||!db.prepare("SELECT id FROM users WHERE id=? AND role='technician'").get(tech)))throw new HttpError(400,'Técnico no válido.');
      if(user.role==='technician'&&((t.technician_id!==null&&t.technician_id!==user.id)||(tech!==t.technician_id&&tech!==user.id)))throw new HttpError(403,'Solo puedes gestionar solicitudes sin asignación o asignadas a ti.');
      if(t.status==='Cerrada'&&(status!==t.status||priority!==t.priority||tech!==t.technician_id))throw new HttpError(400,'Una solicitud cerrada no se modifica.');
      const changes=[];
      if(status!==t.status)changes.push('Estado: '+t.status+' → '+status);
      if(priority!==t.priority)changes.push('Prioridad: '+t.priority+' → '+priority);
      if(tech!==t.technician_id)changes.push('Asignación: '+(tech===null?'Sin asignar':db.prepare('SELECT name FROM users WHERE id=?').get(tech).name));
      if(data.note!==undefined&&data.note!=='')changes.push('Nota: '+text(data.note,'Nota',500));
      db.exec('BEGIN');
      try{db.prepare("UPDATE tickets SET status=?, priority=?, technician_id=?, updated_at=datetime('now') WHERE id=?").run(status,priority,tech,id);for(const change of changes)history(id,user,change);db.exec('COMMIT');return publicTicket(id)}catch(e){db.exec('ROLLBACK');throw e}
   }
 }
}
