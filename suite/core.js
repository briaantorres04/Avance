/* SUITE DE SUPERVISIÓN · NÚCLEO COMPARTIDO (lo usan todos los módulos y la app de alineación) */
(function(g){
const Suite=g.Suite=g.Suite||{};
Suite.mods=[];
/* Configuración por planta: el prefijo del isométrico cambia, la llave de cruce no */
Suite.cfg={prefijos:{'406':'ARRMHP2'}};
Suite.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Suite.norm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
Suite.hoy=()=>new Date().toLocaleDateString('en-CA');
/* Llave de cruce SISTEMA-SECUENCIA-HOJA (ej. AP-334065-01) desde cualquier formato de isométrico.
   Devuelve null si el documento no es un isométrico (p. ej. un plano DTI). */
Suite.cruce=s=>{const m=String(s==null?'':s).trim().toUpperCase().match(/([A-Z]+-\d{4,7}-\d{2})$/);return m?m[1]:null};
/* Cualquier fecha (Date, serial de Excel, texto) a AAAA-MM-DD; null si no es válida (años fuera de 2000-2100) */
const iso=(y,m,d)=>y>=2000&&y<=2100?y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'):null;
Suite.fecha=v=>{
 if(v==null||v==='')return null;
 if(v instanceof Date)return isNaN(v)?null:iso(v.getFullYear(),v.getMonth()+1,v.getDate());
 if(typeof v==='number'){if(v<30000)return null;const d=new Date(Math.round((v-25569)*864e5));return iso(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate())}
 const t=String(v).trim();if(!t)return null;
 if(/^\d{4}-\d{2}-\d{2}/.test(t))return iso(+t.slice(0,4),+t.slice(5,7),+t.slice(8,10));
 const d=new Date(t);return isNaN(d)?null:iso(d.getFullYear(),d.getMonth()+1,d.getDate());
};
/* Almacenamiento compartido en IndexedDB (BD "suiteDB"): db('g',clave) lee, db('s',clave,valor) guarda */
Suite.db=(m,k,v,n)=>new Promise((ok,no)=>{const q=indexedDB.open(n||'suiteDB',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');
 q.onsuccess=()=>{const tx=q.result.transaction('kv',m==='g'?'readonly':'readwrite'),st=tx.objectStore('kv'),r=m==='g'?st.get(k):st.put(v,k);tx.oncomplete=()=>ok(r.result);tx.onerror=()=>no(tx.error)};q.onerror=()=>no(q.error)});
/* Utilidades de módulos: lectura de Excel, tablas, KPIs y botón de carga */
Suite.filas=ws=>XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:null,blankrows:false});
Suite.xl=async f=>XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
Suite.kp=(l,v,c)=>'<div class="c '+(c||'')+'"><span class="mu">'+l+'</span><b>'+v+'</b></div>';
/* Tabla: encabezado con # = columna numérica; celdas {h:'<html>'} sin escapar; números se alinean a la derecha */
Suite.tabla=(t,H,R,max,nota)=>'<div class="c"><b>'+t+'</b>'+(nota?'<div class="mu" style="margin:2px 0 8px">'+nota+'</div>':'')+(R.length?'<div class="tw"><table><tr>'+H.map(h=>h[0]==='#'?'<th class="n">'+h.slice(1)+'</th>':'<th>'+h+'</th>').join('')+'</tr>'+R.slice(0,max||200).map(r=>'<tr>'+r.map(v=>v&&typeof v==='object'?'<td>'+v.h+'</td>':typeof v==='number'?'<td class="n">'+v.toLocaleString('es-MX')+'</td>':'<td>'+Suite.esc(v)+'</td>').join('')+'</tr>').join('')+'</table></div>':'<p class="mu">Sin casos.</p>')+'</div>';
Suite.cab=(t,info,btn)=>'<div class="c"><b>'+t+'</b><div class="mu">'+Suite.esc(info||'Aún no hay datos cargados.')+'</div>'+(btn?'<p><button class="p" id="nb">'+btn+'</button><input id="nf" type="file" accept=".xlsx,.xlsm,.xls" hidden></p>':'')+'</div>';
Suite.ligar=(el,fn,vista)=>{const b=el.querySelector('#nb');if(!b)return;b.onclick=()=>el.querySelector('#nf').click();
 el.querySelector('#nf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await fn(f)}catch(x){alert(x.message||'No se pudo leer el archivo.')}vista(el)}};

/* Diseño compartido (clase .ui): barras, etiquetas, leyendas y minibarras */
if(typeof document!=='undefined'&&!document.getElementById('st-ui')){const s=document.createElement('style');s.id='st-ui';s.textContent='.ui .c{margin-bottom:14px}.ui table{border-collapse:separate;border-spacing:0}.ui th{position:sticky;top:0;z-index:1;background:var(--s2);font-size:11px;letter-spacing:.04em;text-transform:uppercase}.ui td,.ui th{padding:10px 12px;border-bottom:1px solid var(--bd)}.ui tr:nth-child(even) td{background:rgba(127,127,127,.07)}.ui tr:hover td{background:rgba(127,127,127,.16)}.ui .n{text-align:right;font-variant-numeric:tabular-nums}.ui .tw{max-height:560px;overflow:auto}.ui .bg{display:inline-block;padding:2px 10px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid currentColor;white-space:nowrap}.ui .ch{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:6px;font-size:11px;background:rgba(127,127,127,.18)}.ui .pip{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:5px;vertical-align:middle}.ui .hb{display:flex;align-items:center;gap:12px;margin:9px 0}.ui .hb .l{flex:0 0 210px}.ui td button{padding:5px 14px;min-height:0;font-size:12px}.ui .hb .t{flex:1;height:24px;background:var(--s2);border:1px solid var(--bd);position:relative}.ui .hb .t>i{position:absolute;left:0;top:0;bottom:0}.ui .sg{display:flex;height:100%}.ui .sg i{display:block;height:100%}.ui .hb b{flex:0 0 190px;font-family:Consolas,monospace;font-size:12px}.ui .leg{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px}.ui .leg i{display:inline-block;width:12px;height:12px;margin-right:6px;vertical-align:-2px;border-radius:2px}.ui .tl{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.ui .tl span{padding:6px 12px;border:1px solid var(--bd);border-radius:6px;font-size:12px}@media(max-width:700px){.ui .hb{flex-wrap:wrap}.ui .hb .l,.ui .hb b{flex:1 1 100%}}.ui .mb{display:inline-block;width:70px;height:8px;background:var(--s2);border:1px solid var(--bd);vertical-align:middle;margin-right:6px}.ui .mb i{display:block;height:100%}.ui input,.ui select{background:var(--s2);color:var(--tx);border:1px solid var(--bd);padding:8px;font:inherit;max-width:100%}.ui .f2{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.ui .f2 button{flex:1 1 120px}.ui .fl{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:8px}';document.head.appendChild(s)}
Suite.pc=(a,b)=>Math.round(100*a/(b||1));
Suite.hb=(l,p,txt,col,seg)=>'<div class="hb"><span class="l">'+l+'</span><div class="t">'+(seg||'<i style="width:'+Math.max(0,Math.min(100,p))+'%;background:'+col+'"></i>')+'</div><b>'+txt+'</b></div>';
Suite.stk=(a,w)=>'<div class="sg" style="width:'+(w==null?100:w)+'%">'+a.map(x=>'<i title="'+Suite.esc(x[2]||'')+'" style="width:'+Math.max(0,x[0])+'%;background:'+x[1]+(x[3]?';opacity:'+x[3]:'')+'"></i>').join('')+'</div>';
Suite.bd=(t,c)=>'<span class="bg" style="color:'+(c||'var(--mu)')+'">'+Suite.esc(t)+'</span>';
Suite.ch=t=>'<span class="ch">'+Suite.esc(t)+'</span>';
Suite.mb=(p,c)=>({h:'<span class="mb"><i style="width:'+Math.max(0,Math.min(100,p))+'%;background:'+c+'"></i></span>'+p+' %'});
Suite.leg=a=>'<div class="leg">'+a.map(x=>'<span><i style="background:'+x[1]+(x[2]?';opacity:'+x[2]:'')+'"></i>'+x[0]+'</span>').join('')+'</div>';

/* ============ IDENTIDAD LOCAL, ROLES Y BITÁCORA (fase 1, sin servidor) ============
   Identifica y deja huella, pero vive en el dispositivo: no es una firma infalsificable.
   Se diseñó para cambiarse después por cuentas de Microsoft 365 sin tocar los módulos. */
Suite.cfg.liberaSoloCalidad=true;
const R={admin:'Administrador',cabo:'Cabo',sobrestante:'Sobrestante',jefe_frente:'Jefe de frente',jefe_area:'Jefe de área',jefe_disciplina:'Jefe de disciplina',inspector_calidad:'Inspector de calidad',jefe_calidad:'Jefe de calidad',superintendente_calidad:'Superintendente de calidad',consulta:'Consulta'};
/* Roles de la primera versión, convertidos al cargar para no dejar a nadie sin permisos */
const ANT={supervisor:'sobrestante',superintendente:'jefe_area',calidad:'jefe_calidad'};
const CAMPO=['ver','capturar','cargar','auditar_propio'],JEFE=['ver','capturar','cargar','auditar'],CAL=['ver','liberar','revertir','auditar'];
const PERM={admin:['ver','capturar','cargar','usuarios','auditar'],cabo:['ver','capturar','auditar_propio'],sobrestante:CAMPO,jefe_frente:CAMPO,jefe_area:JEFE,jefe_disciplina:JEFE,inspector_calidad:['ver','liberar','auditar_propio'],jefe_calidad:CAL,superintendente_calidad:CAL,consulta:['ver']};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const enc=s=>new TextEncoder().encode(s),sub=()=>g.crypto&&g.crypto.subtle;
const weak=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return'w'+h.toString(16)};
const sha=async s=>sub()?hex(await sub().digest('SHA-256',enc(s))):weak(s);
const kdf=async(pin,salt)=>{if(!sub())return weak(salt+pin);const k=await sub().importKey('raw',enc(pin),'PBKDF2',false,['deriveBits']);return hex(await sub().deriveBits({name:'PBKDF2',salt:enc(salt),iterations:100000,hash:'SHA-256'},k,256))};
const rid=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const U=Suite.usr={roles:R,perm:PERM,lista:[],ses:null};
Suite.dev=()=>{try{let d=localStorage.getItem('suite_dev');if(!d){d='D'+Math.random().toString(36).slice(2,8).toUpperCase();localStorage.setItem('suite_dev',d)}return d}catch(e){return'D?'}};
U.cargar=async()=>{try{const v=await Suite.db('g','usuarios');U.lista=((v&&v.lista)||[]).map(x=>ANT[x.rol]?{...x,rol:ANT[x.rol]}:x)}catch(e){U.lista=[]}
 try{const s=JSON.parse(localStorage.getItem('suite_ses')||'null');U.ses=s&&s.exp>Date.now()&&U.lista.some(x=>x.id===s.id&&x.activo!==false)?s:null}catch(e){U.ses=null}return U.lista.length};
U.guardar=()=>Suite.db('s','usuarios',{v:1,lista:U.lista});
U.actual=()=>U.ses?U.lista.find(x=>x.id===U.ses.id)||null:null;
U.puede=a=>{const u=U.actual(),p=u&&PERM[u.rol];if(!p)return false;if((a==='liberar'||a==='revertir')&&Suite.cfg.liberaSoloCalidad===false)return p.includes('capturar');return p.includes(a)};
const admins=()=>U.lista.filter(x=>x.rol==='admin'&&x.activo!==false);
U.alta=async(nombre,rol,pin)=>{nombre=Suite.norm(nombre);
 if(U.lista.length&&!U.puede('usuarios'))throw new Error('Solo un administrador puede dar de alta usuarios.');
 if(!nombre)throw new Error('Escribe el nombre.');if(!R[rol])throw new Error('Rol no válido.');if(!/^\d{4,8}$/.test(String(pin)))throw new Error('El PIN debe tener de 4 a 8 dígitos.');
 if(U.lista.some(x=>Suite.norm(x.nombre).toLowerCase()===nombre.toLowerCase()))throw new Error('Ya existe un usuario con ese nombre.');
 const salt=rid()+rid(),u={id:rid(),nombre,rol,salt,h:await kdf(pin,salt),activo:true,alta:new Date().toISOString()};
 U.lista.push(u);await U.guardar();Suite.evento({mod:'usuarios',tipo:'alta',texto:nombre+' · '+R[rol]});return u};
U.cambiar=async(id,c)=>{if(!U.puede('usuarios'))throw new Error('Solo un administrador puede modificar usuarios.');
 const u=U.lista.find(x=>x.id===id);if(!u)throw new Error('Usuario no encontrado.');const esAd=u.rol==='admin'&&u.activo!==false;
 if(c.rol&&!R[c.rol])throw new Error('Rol no válido.');
 if(esAd&&admins().length<2&&((c.rol&&c.rol!=='admin')||c.activo===false))throw new Error('Debe quedar al menos un administrador activo.');
 if(c.pin!=null&&!/^\d{4,8}$/.test(String(c.pin)))throw new Error('El PIN debe tener de 4 a 8 dígitos.');
 if(c.rol&&c.rol!==u.rol){Suite.evento({mod:'usuarios',tipo:'cambio de rol',k:u.nombre,antes:R[u.rol],despues:R[c.rol]});u.rol=c.rol}
 if(c.activo!=null&&(c.activo!==false)!==(u.activo!==false)){Suite.evento({mod:'usuarios',tipo:c.activo?'reactivación':'baja',texto:u.nombre});u.activo=c.activo}
 if(c.pin!=null){u.salt=rid()+rid();u.h=await kdf(c.pin,u.salt);Suite.evento({mod:'usuarios',tipo:'cambio de PIN',texto:u.nombre})}
 await U.guardar()};
const FK='suite_fallos',fall=()=>{try{return JSON.parse(localStorage.getItem(FK)||'{}')}catch(e){return{}}};
/* 5 intentos fallidos bloquean 60 s ese usuario en este dispositivo */
U.entrar=async(id,pin)=>{const u=U.lista.find(x=>x.id===id&&x.activo!==false);if(!u)return'no';const F=fall(),f=F[id]||{n:0,t:0};
 if(f.n>=5&&Date.now()-f.t<6e4)return'bloqueado';
 if(await kdf(String(pin),u.salt)!==u.h){f.n=(f.n>=5?0:f.n)+1;f.t=Date.now();F[id]=f;try{localStorage.setItem(FK,JSON.stringify(F))}catch(e){}
  if(f.n>=5){Suite.evento({mod:'usuarios',tipo:'bloqueo',texto:'5 intentos fallidos de '+u.nombre});return'bloqueado'}return'mal'}
 delete F[id];U.ses={id,exp:Date.now()+12*36e5};try{localStorage.setItem(FK,JSON.stringify(F));localStorage.setItem('suite_ses',JSON.stringify(U.ses))}catch(e){}
 Suite.evento({mod:'usuarios',tipo:'entrada',texto:u.nombre});return'ok'};
U.entrarDirecto=u=>{U.ses={id:u.id,exp:Date.now()+12*36e5};try{localStorage.setItem('suite_ses',JSON.stringify(U.ses))}catch(e){}};
U.salir=()=>{const u=U.actual();if(u)Suite.evento({mod:'usuarios',tipo:'salida',texto:u.nombre});U.ses=null;try{localStorage.removeItem('suite_ses')}catch(e){}};
U.exportar=()=>JSON.stringify({v:1,lista:U.lista});
U.importar=async t=>{const o=JSON.parse(t);if(!o||!Array.isArray(o.lista))throw new Error('El archivo no es una lista de usuarios de la suite.');
 if(U.lista.length&&!U.puede('usuarios'))throw new Error('Solo un administrador puede importar usuarios.');
 let n=0;for(let x of o.lista){if(x&&ANT[x.rol])x={...x,rol:ANT[x.rol]};if(!x||!x.id||!x.nombre||!R[x.rol]||!x.salt||!x.h)continue;const i=U.lista.findIndex(y=>y.id===x.id);if(i<0)U.lista.push(x);else U.lista[i]=x;n++}
 await U.guardar();Suite.evento({mod:'usuarios',tipo:'importación',texto:n+' usuarios'});return n};
/* Bitácora: cada evento es un registro nuevo en su propia BD (suiteBit); nunca se edita. h = sello SHA-256 encadenado con el anterior */
const B=Suite.bit={};
const abrir=()=>new Promise((ok,no)=>{const q=indexedDB.open('suiteBit',1);q.onupgradeneeded=()=>q.result.createObjectStore('ev',{keyPath:'seq',autoIncrement:true});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const ultimo=db=>new Promise((ok,no)=>{const r=db.transaction('ev').objectStore('ev').openCursor(null,'prev');r.onsuccess=()=>ok(r.result?r.result.value:null);r.onerror=()=>no(r.error)});
const poner=(db,v)=>new Promise((ok,no)=>{const tx=db.transaction('ev','readwrite');tx.objectStore('ev').add(v);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});
const campos=e=>JSON.stringify([e.ts,e.u,e.n,e.r,e.dev,e.mod,e.tipo,e.k,e.campo,e.antes,e.despues,e.texto,e.p]);
let cola=Promise.resolve();
Suite.evento=o=>{o=o||{};const u=U.actual(),t=x=>x==null?'':String(x).slice(0,600);
 const e={ts:new Date().toISOString(),u:u?u.id:'',n:u?u.nombre:'Sin identificar',r:u?u.rol:'',dev:Suite.dev(),mod:t(o.mod),tipo:t(o.tipo),k:t(o.k),campo:t(o.campo),antes:t(o.antes),despues:t(o.despues),texto:t(o.texto)};
 return cola=cola.then(async()=>{const db=await abrir(),l=await ultimo(db);e.p=l?l.h:'';e.h=await sha(campos(e));await poner(db,e);db.close()}).catch(()=>{})};
B.lista=async()=>{const db=await abrir();const a=await new Promise((ok,no)=>{const r=db.transaction('ev').objectStore('ev').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});db.close();return a};
/* Recalcula cada sello y revisa el encadenado: detecta registros alterados o faltantes en este dispositivo */
B.verificar=async()=>{const a=await B.lista(),malos=[],rotos=[];let prev='';
 for(const e of a){if(await sha(campos(e))!==e.h)malos.push(e.seq);if(e.p!==prev&&prev!=='')rotos.push(e.seq);prev=e.h}
 return{n:a.length,malos,rotos}};
/* Todo guardado de datos de un módulo (carga de archivo, asignaciones) queda registrado con el usuario */
const db0=Suite.db;
Suite.db=(m,k,v,n)=>{if(m==='s'&&!n&&k!=='usuarios')Suite.evento({mod:String(k).split('_')[0],tipo:/_cfg$/.test(k)?'configuración':'carga',texto:(v&&v.info)||k});return db0(m,k,v,n)};
})(typeof window!=='undefined'?window:globalThis);
