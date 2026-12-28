import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  const salt=randomBytes(16).toString('hex');
  return salt+':'+scryptSync(password,salt,64).toString('hex');
}
export function verifyPassword(password, value) {
  const [salt, hash]=value.split(':');
  return timingSafeEqual(scryptSync(password,salt,64),Buffer.from(hash,'hex'));
}
export const ticketSelect = `SELECT t.*, r.name AS requester_name, u.name AS technician_name
 FROM tickets t JOIN users r ON r.id=t.requester_id LEFT JOIN users u ON u.id=t.technician_id`;
export function openDatabase(path) {
  if(path!==':memory:') mkdirSync(dirname(path),{recursive:true});
  const db=new DatabaseSync(path);
  db.exec(readFileSync(new URL('../database/schema.sql',import.meta.url),'utf8'));
  if(db.prepare('SELECT COUNT(*) AS n FROM users').get().n===0) {
    const add=db.prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)');
    add.run('Administración TI','admin@techdesk.test',hashPassword('DemoAdmin123'),'admin');
    add.run('Técnico de soporte','tecnico@techdesk.test',hashPassword('DemoTec123'),'technician');
    add.run('Docente de prueba','docente@techdesk.test',hashPassword('DemoDoc123'),'requester');
    const ticket=db.prepare('INSERT INTO tickets(title,description,category,location,priority,status,requester_id,technician_id) VALUES(?,?,?,?,?,?,?,?)');
    const examples=[
      ['Sin conexión a Wi-Fi','El equipo no logra conectarse a la red institucional.','Redes','Aula 204','Alta','En proceso',3,2],
      ['Proyector no muestra imagen','El proyector enciende, pero no reconoce la entrada de video.','Hardware','Sala multimedia','Media','Abierta',3,null],
      ['Instalación de software','Se solicita instalar una herramienta de uso académico.','Software','Biblioteca','Baja','Resuelta',3,2]
    ];
    for(const example of examples){
      const id=ticket.run(...example).lastInsertRowid;
      db.prepare('INSERT INTO ticket_history(ticket_id,actor_id,event) VALUES(?,?,?)').run(id,3,'Solicitud registrada');
    }
  }
  return db;
}
