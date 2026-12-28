'use strict';
const $=id=>document.getElementById(id),roleNames={admin:'Administrador',technician:'Técnico',requester:'Solicitante'};
let token=sessionStorage.getItem('td_token')||'',user=null,tickets=[],view='dashboard';
const demo={admin:['admin@techdesk.test','DemoAdmin123'],technician:['tecnico@techdesk.test','DemoTec123'],requester:['docente@techdesk.test','DemoDoc123']};
const element=(tag,value,cls)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node};
const badge=value=>element('span',value,'badge '+value.toLowerCase().replace(/ /g,'-'));
async function api(path,method='GET',data){
 const response=await fetch('/api/'+path,{method,headers:{...(token?{'Authorization':'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});
 const json=await response.json();if(!response.ok)throw new Error(json.error||'No fue posible completar la operación.');return json;
}
function notice(message,failed=false){$('notice').hidden=false;$('notice').textContent=message;$('notice').className=failed?'failed':'';setTimeout(()=>{$('notice').hidden=true},4500)}
function signOut(){token='';user=null;sessionStorage.removeItem('td_token');$('workspace').hidden=true;$('login').hidden=false}
async function signedIn(u){user=u;$('login').hidden=true;$('workspace').hidden=false;$('user-name').textContent=u.name;$('user-role').textContent=roleNames[u.role];$('avatar').textContent=u.name[0];$('welcome').textContent='Hola, '+u.name+'.';switchView('dashboard');await refresh()}
$('login-form').addEventListener('submit',async e=>{e.preventDefault();$('login-error').textContent='';try{const result=await api('login','POST',Object.fromEntries(new FormData(e.target)));token=result.token;sessionStorage.setItem('td_token',token);await signedIn(result.user)}catch(error){$('login-error').textContent=error.message}});
for(const button of document.querySelectorAll('[data-demo]'))button.addEventListener('click',()=>{const [email,password]=demo[button.dataset.demo];$('login-form').elements.email.value=email;$('login-form').elements.password.value=password});
$('logout').addEventListener('click',async()=>{try{await api('logout','POST')}finally{signOut()}});
function switchView(v){view=v;$('page-title').textContent=v==='dashboard'?'Resumen':'Solicitudes';$('list-title').textContent=v==='dashboard'?'Solicitudes recientes':'Todas las solicitudes';$('metrics').hidden=v!=='dashboard';$('nav-dashboard').classList.toggle('active',v==='dashboard');$('nav-tickets').classList.toggle('active',v==='tickets');render()}
$('nav-dashboard').addEventListener('click',()=>switchView('dashboard'));
$('nav-tickets').addEventListener('click',()=>switchView('tickets'));
async function refresh(){try{tickets=await api('tickets');render()}catch(error){notice(error.message,true)}}
$('refresh').addEventListener('click',refresh);
for(const id of ['search','filter-status','filter-priority'])$(id).addEventListener(id==='search'?'input':'change',render);
function render(){
 $('metrics').replaceChildren();
 for(const [label,count,color] of [['Total de solicitudes',tickets.length,'#176d68'],['Abiertas',tickets.filter(t=>t.status==='Abierta').length,'#5588cf'],['En proceso',tickets.filter(t=>t.status==='En proceso').length,'#d1a229'],['Resueltas y cerradas',tickets.filter(t=>['Resuelta','Cerrada'].includes(t.status)).length,'#40a47a']]){
 const card=element('div',undefined,'metric'),line=element('p'),dot=element('span',undefined,'indicator');dot.style.background=color;line.append(dot,document.createTextNode(label));card.append(line,element('div',count,'count'));$('metrics').append(card)}
 const query=$('search').value.toLowerCase().trim(),status=$('filter-status').value,priority=$('filter-priority').value;
 const filtered=tickets.filter(t=>(!query||[t.title,t.location,t.category,String(t.id)].join(' ').toLowerCase().includes(query))&&(!status||t.status===status)&&(!priority||t.priority===priority));
 $('ticket-rows').replaceChildren();$('empty').hidden=filtered.length>0;
 for(const t of (view==='dashboard'?filtered.slice(0,8):filtered)){
   const tr=element('tr');const td=()=>{const cell=element('td');tr.append(cell);return cell};
   td().append(element('strong',t.title),element('small','TD-'+String(t.id).padStart(4,'0')+' · '+t.requester_name));
   td().append(element('strong',t.category),element('small',t.location));td().append(badge(t.priority));td().append(badge(t.status));td().textContent=t.technician_name||'Sin asignar';
   const btn=element('button','Ver detalle','link-button');btn.addEventListener('click',()=>openTicket(t.id));td().append(btn);$('ticket-rows').append(tr)
 }
}
function newTicket(){$('ticket-form').reset();$('create-error').textContent='';$('editor').showModal()}
$('new-ticket').addEventListener('click',newTicket);$('nav-new').addEventListener('click',newTicket);
for(const btn of document.querySelectorAll('[data-close]'))btn.addEventListener('click',()=>$(btn.dataset.close).close());
$('ticket-form').addEventListener('submit',async e=>{e.preventDefault();try{const t=await api('tickets','POST',Object.fromEntries(new FormData(e.target)));$('editor').close();notice('Solicitud TD-'+String(t.id).padStart(4,'0')+' registrada correctamente.');await refresh()}catch(error){$('create-error').textContent=error.message}});
const formatDate=value=>new Date(value.replace(' ','T')+'Z').toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'});
function field(label,node){const l=element('label',label);l.append(node);return l}
function select(name,values,current){const s=element('select');s.name=name;for(const [value,label] of values){const option=element('option',label);option.value=value;s.append(option)}s.value=String(current??'');return s}
async function openTicket(id){
 try{
  const {ticket:t,history}=await api('tickets/'+id),container=$('detail-content');container.replaceChildren();
  const head=element('div',undefined,'dialog-head'),close=element('button','×','close');close.setAttribute('aria-label','Cerrar');close.addEventListener('click',()=>$('detail').close());head.append(element('h2','TD-'+String(t.id).padStart(4,'0')+' · '+t.title),close);container.append(head);
  const badges=element('div');badges.append(badge(t.status),document.createTextNode(' '),badge(t.priority));container.append(badges);
  container.append(element('p',t.description,'detail-info'));
  const data=element('div',undefined,'detail-data');for(const s of ['Solicitante: '+t.requester_name,'Ubicación: '+t.location,'Categoría: '+t.category,'Técnico: '+(t.technician_name||'Sin asignar'),'Registro: '+formatDate(t.created_at)])data.append(element('div',s));container.append(data);
  if(user.role!=='requester'&&(user.role==='admin'||t.technician_id===null||t.technician_id===user.id)&&t.status!=='Cerrada'){
    const techs=await api('technicians'),form=element('form'),fields=element('div',undefined,'fields');
    const transitions={Abierta:['Abierta','En proceso','Cerrada'],'En proceso':['En proceso','Abierta','Resuelta'],Resuelta:['Resuelta','En proceso','Cerrada']};
    fields.append(field('Estado',select('status',transitions[t.status].map(x=>[x,x]),t.status)),field('Prioridad',select('priority',['Baja','Media','Alta','Crítica'].map(x=>[x,x]),t.priority)));form.append(fields);
    const options=[['','Sin asignar'],...techs.filter(x=>user.role==='admin'||x.id===user.id).map(x=>[String(x.id),x.name])];form.append(field('Técnico asignado',select('technician_id',options,t.technician_id)));
    const note=element('textarea');note.name='note';note.maxLength=500;note.rows=2;form.append(field('Nota de seguimiento',note));
    const error=element('p','','error'),save=element('button','Guardar cambios','primary');save.type='submit';form.append(error,save);form.addEventListener('submit',async e=>{e.preventDefault();try{const payload=Object.fromEntries(new FormData(form));payload.technician_id=payload.technician_id?Number(payload.technician_id):null;await api('tickets/'+id,'PATCH',payload);$('detail').close();notice('Solicitud actualizada.');await refresh()}catch(err){error.textContent=err.message}});container.append(form)
  }
  const list=element('ul',undefined,'history');for(const h of history){const li=element('li',h.event);li.append(element('small',h.actor_name+' · '+formatDate(h.created_at)));list.append(li)}container.append(element('h3','Historial de actividad'),list);if(!$('detail').open)$('detail').showModal();
 }catch(err){notice(err.message,true)}
}
if(token)api('me').then(signedIn).catch(signOut);
