'use strict';
const $=id=>document.getElementById(id);
const roles={admin:'Administración',technician:'Técnico de soporte',requester:'Solicitante'};
let token=sessionStorage.getItem('td_mobile_session')||'',user=null,tickets=[],page='home',noticeTimer;
const el=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e};
const badge=v=>el('span',v,'tag '+v.toLowerCase().replaceAll(' ','-'));
const code=id=>'TD-'+String(id).padStart(4,'0');
function showNotice(message,failed=false){clearTimeout(noticeTimer);const n=$('notice');n.textContent=message;n.className=failed?'failed':'';n.hidden=false;noticeTimer=setTimeout(()=>n.hidden=true,4500)}
async function api(path,method='GET',data){
 const response=await fetch('/api/'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});
 const json=await response.json();if(!response.ok){if(response.status===401&&path!=='login'){signOut();$('login-error').textContent='Tu sesión expiró. Inicia sesión de nuevo.'}throw new Error(json.error||'No fue posible completar la operación.')}return json;
}
function navigate(name){page=name;for(const id of ['home','create','detail'])$(id).hidden=id!==name;$('nav-home').removeAttribute('aria-current');$('nav-new').removeAttribute('aria-current');if(name==='home')$('nav-home').setAttribute('aria-current','page');if(name==='create')$('nav-new').setAttribute('aria-current','page');window.scrollTo(0,0)}
function signOut(){token='';user=null;tickets=[];sessionStorage.removeItem('td_mobile_session');$('app').hidden=true;$('login').hidden=false;$('login-form').elements.password.value='';$('detail-body').replaceChildren();$('tickets').replaceChildren();$('notice').hidden=true}
async function signedIn(profile){user=profile;$('login').hidden=true;$('app').hidden=false;$('role').textContent=roles[profile.role]||'Usuario';$('greeting').textContent='Hola, '+profile.name;$('login-error').textContent='';navigate('home');await load()}
$('demo').addEventListener('click',()=>{$('login-form').elements.email.value='docente@techdesk.test';$('login-form').elements.password.value='DemoDoc123'});
$('login-form').addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('[type=submit]');b.disabled=true;$('login-error').textContent='';try{const session=await api('login','POST',Object.fromEntries(new FormData(e.target)));token=session.token;sessionStorage.setItem('td_mobile_session',token);await signedIn(session.user)}catch(error){$('login-error').textContent=error.message}finally{b.disabled=false}});
$('logout').addEventListener('click',async()=>{try{await api('logout','POST')}catch{}finally{signOut()}});
function render(){if(!user)return;$('pending').textContent=tickets.filter(t=>['Abierta','En proceso'].includes(t.status)).length;$('done').textContent=tickets.filter(t=>['Resuelta','Cerrada'].includes(t.status)).length;
 const list=$('tickets');list.replaceChildren();const status=$('filter').value,filtered=tickets.filter(t=>!status||t.status===status);$('empty').hidden=filtered.length>0;
 for(const t of filtered){const item=el('button',undefined,'ticket');item.type='button';item.append(el('span',code(t.id)+' · '+t.category,'ticket-meta'),el('span',t.title,'ticket-title'),el('span',t.location,'ticket-meta'));const tags=el('span',undefined,'tag-row');tags.append(badge(t.status),badge(t.priority));item.append(tags);item.addEventListener('click',()=>detail(t.id));list.append(item)}
}
async function load(){try{tickets=await api('tickets');render()}catch(error){if(user)showNotice(error.message,true)}}
$('filter').addEventListener('change',render);$('refresh').addEventListener('click',load);
function newTicket(){$('ticket-form').reset();$('create-error').textContent='';navigate('create')}
$('new-ticket').addEventListener('click',newTicket);$('nav-new').addEventListener('click',newTicket);for(const id of ['nav-home','back-create','back-detail'])$(id).addEventListener('click',()=>navigate('home'));
$('ticket-form').addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('[type=submit]');b.disabled=true;$('create-error').textContent='';try{const t=await api('tickets','POST',Object.fromEntries(new FormData(e.target)));await load();navigate('home');showNotice('Solicitud '+code(t.id)+' registrada correctamente.')}catch(error){if(user)$('create-error').textContent=error.message}finally{b.disabled=false}});
const date=value=>{const d=new Date(value.replace(' ','T')+'Z');return isNaN(d.getTime())?value:d.toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'})};
async function detail(id){try{const {ticket:t,history}=await api('tickets/'+id),root=$('detail-body');root.replaceChildren();root.append(el('p',code(t.id),'kicker'),el('h1',t.title));const tags=el('div',undefined,'tag-row');tags.append(badge(t.status),badge(t.priority));root.append(tags);const card=el('div',undefined,'detail-card');card.append(el('h2','Descripción'),el('p',t.description));for(const value of ['Ubicación: '+t.location,'Categoría: '+t.category,'Solicitante: '+t.requester_name,'Técnico: '+(t.technician_name||'Sin asignar'),'Registro: '+date(t.created_at)])card.append(el('p',value,'muted'));root.append(card);const h=el('div',undefined,'detail-card');h.append(el('h2','Historial de actividad'));const list=el('ul',undefined,'history');for(const old of history){const item=el('li',old.event);item.append(el('small',old.actor_name+' · '+date(old.created_at)));list.append(item)}h.append(list);root.append(h);navigate('detail')}catch(error){if(user)showNotice(error.message,true)}}
if(token)api('me').then(signedIn).catch(signOut);
