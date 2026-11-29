/* ACCESO · pantallas de entrada, usuarios y bitácora (fase 1, identificación local sin servidor).
   Identifica y deja huella en este dispositivo; no es una firma infalsificable. */
(function(g){const S=g.Suite,U=S.usr,E=S.esc,A=S.acceso={};
if(typeof document!=='undefined'&&!document.getElementById('st-acc')){const s=document.createElement('style');s.id='st-acc';
 s.textContent='.ov{position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}.ov .c{width:100%;max-width:420px;margin:0}.ov h2{margin:0 0 4px;font-size:20px}.ov label{display:block;font-size:12px;color:var(--mu);margin:12px 0 4px}.ov input,.ov select{width:100%;min-height:44px;padding:0 12px;font:16px inherit;background:var(--s2);color:var(--tx);border:1px solid var(--bd)}.ov .row{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.ov .row button{flex:1 1 100%}.ov .msg{min-height:20px;margin-top:10px;font-size:13px}.ov a.lk{display:inline-block;margin-top:14px;color:var(--mu);font-size:12px;cursor:pointer;text-decoration:underline}.chip{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}.chip b{font-size:13px}.chip a,.chip button{min-height:36px;padding:6px 10px;font-size:12px;background:var(--s2);border:1px solid var(--bd);color:var(--tx);text-decoration:none;font-weight:700;cursor:pointer}.ui .aviso{border-left:4px solid var(--wa)}.ui .fl label{font-size:11px;color:var(--mu);display:block}';document.head.appendChild(s)}
const $=(r,s)=>r.querySelector(s);
const bajar=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)};
const loc=ts=>{const d=new Date(ts);return isNaN(d)?ts:d.toLocaleString('es-MX',{hour12:false})};
const rol=r=>U.roles[r]||'—';

/* Pantalla de entrada: primer uso (crear administrador) o inicio de sesión con PIN */
A.pantalla=ok=>{const ov=document.createElement('div');ov.className='ov';document.body.appendChild(ov);
 const listo=()=>{ov.remove();A.chip();ok&&ok()};
 if(!U.lista.length){
  ov.innerHTML='<div class="c"><h2>Primer uso: crear administrador</h2><div class="mu">El administrador da de alta a las demás personas y asigna sus roles. Este registro vive en este dispositivo.</div><label>Nombre completo</label><input id="n" autocomplete="off"><label>PIN (4 a 8 dígitos)</label><input id="p" type="password" inputmode="numeric" maxlength="8" autocomplete="off"><label>Repite el PIN</label><input id="p2" type="password" inputmode="numeric" maxlength="8" autocomplete="off"><div class="msg er" id="m"></div><div class="row"><button class="p" id="ok">Crear administrador y entrar</button><button id="om">Continuar sin usuarios por ahora</button></div><a class="lk" id="im">Ya tengo una lista de usuarios (importar archivo)</a><input id="fi" type="file" accept=".json" hidden></div>';
  $(ov,'#ok').onclick=async()=>{const m=$(ov,'#m');try{if($(ov,'#p').value!==$(ov,'#p2').value)throw new Error('Los PIN no coinciden.');const u=await U.alta($(ov,'#n').value,'admin',$(ov,'#p').value);U.entrarDirecto(u);S.evento({mod:'usuarios',tipo:'entrada',texto:u.nombre});listo()}catch(e){m.textContent=e.message}};
  $(ov,'#om').onclick=()=>{try{sessionStorage.setItem('suite_omitir','1')}catch(e){}listo()};
  $(ov,'#im').onclick=()=>$(ov,'#fi').click();
  $(ov,'#fi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await U.importar(await f.text());ov.remove();A.pantalla(ok)}catch(x){$(ov,'#m').textContent=x.message}};
  return}
 const act=U.lista.filter(u=>u.activo!==false);
 ov.innerHTML='<div class="c"><h2>Entrar a la suite</h2><div class="mu">Elige tu nombre y escribe tu PIN.</div><label>Usuario</label><select id="u">'+act.map(u=>'<option value="'+E(u.id)+'">'+E(u.nombre)+' · '+E(rol(u.rol))+'</option>').join('')+'</select><label>PIN</label><input id="p" type="password" inputmode="numeric" maxlength="8" autocomplete="off"><div class="msg er" id="m"></div><div class="row"><button class="p" id="ok">Entrar</button></div></div>';
 const ir=async()=>{const m=$(ov,'#m'),r=await U.entrar($(ov,'#u').value,$(ov,'#p').value);
  if(r==='ok')return listo();$(ov,'#p').value='';m.textContent=r==='bloqueado'?'Demasiados intentos. Espera un minuto.':'PIN incorrecto.'};
 $(ov,'#ok').onclick=ir;$(ov,'#p').onkeydown=e=>{if(e.key==='Enter')ir()};$(ov,'#p').focus()};
A.iniciar=async()=>{await U.cargar();let om=false;try{om=!!sessionStorage.getItem('suite_omitir')}catch(e){}
 if(U.actual()||om){A.chip();return}return new Promise(ok=>A.pantalla(ok))};

/* Franja de usuario en el encabezado */
A.chip=()=>{const el=document.getElementById('us');if(!el)return;const u=U.actual();
 el.innerHTML=u?'<div class="chip"><span><b>'+E(u.nombre)+'</b> · '+E(rol(u.rol))+'</span>'+(U.puede('usuarios')?'<a href="#usuarios">Usuarios</a>':'')+(U.puede('auditar')||U.puede('auditar_propio')?'<a href="#bitacora">Bitácora</a>':'')+'<button id="sl">Salir</button></div>'
  :'<div class="chip"><span class="mu">Sin usuario</span><button id="en">'+(U.lista.length?'Entrar':'Activar usuarios')+'</button></div>';
 const s=$(el,'#sl');if(s)s.onclick=()=>{U.salir();try{sessionStorage.removeItem('suite_omitir')}catch(e){}location.hash='';location.reload()};
 const n=$(el,'#en');if(n)n.onclick=()=>{try{sessionStorage.removeItem('suite_omitir')}catch(e){}A.pantalla(()=>location.reload())}};

/* Pantalla de usuarios (administrador) */
A.usuarios=el=>{
 if(U.lista.length&&!U.puede('usuarios')){el.innerHTML='<div class="ui"><div class="c aviso">Solo el administrador puede ver esta pantalla.</div></div>';return}
 const sel=(id,v)=>'<select data-id="'+E(id)+'" data-a="rol">'+Object.keys(U.roles).map(r=>'<option value="'+r+'"'+(r===v?' selected':'')+'>'+E(U.roles[r])+'</option>').join('')+'</select>';
 const R=U.lista.map(u=>[u.nombre,{h:sel(u.id,u.rol)},{h:S.bd(u.activo===false?'Inactivo':'Activo',u.activo===false?'var(--er)':'var(--ok)')},{h:'<button data-a="pin" data-id="'+E(u.id)+'">Cambiar PIN</button> <button data-a="act" data-id="'+E(u.id)+'">'+(u.activo===false?'Reactivar':'Dar de baja')+'</button>'}]);
 el.innerHTML='<div class="ui"><div class="c aviso"><b>Identificación local</b><div class="mu" style="margin-top:4px">Los usuarios y la bitácora viven en este dispositivo. Identifican y dejan huella, pero no son una firma infalsificable: quien tenga acceso al navegador podría alterarlos. Para validez formal se pasará a cuentas de Microsoft 365.</div></div>'+
  S.tabla('Usuarios',['Nombre','Rol','Estado',''],R,200)+
  '<div class="c"><b>Agregar usuario</b><div class="fl"><div><label>Nombre completo</label><input id="an" autocomplete="off"></div><div><label>Rol</label>'+sel('nuevo','sobrestante').replace('data-a="rol"','id="ar"')+'</div><div><label>PIN (4 a 8 dígitos)</label><input id="ap" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div><button class="p" id="aa">Agregar</button></div><div class="er" id="am" style="margin-top:8px"></div></div>'+
  '<div class="c"><b>Copiar usuarios a otro dispositivo</b><div class="mu" style="margin:2px 0 8px">Cada dispositivo tiene su propia lista. Exporta el archivo e impórtalo en el otro (los PIN viajan cifrados, no en claro).</div><button id="ex">Exportar usuarios</button> <button id="im">Importar usuarios</button><input id="fi" type="file" accept=".json" hidden></div></div>';
 const rec=()=>A.usuarios(el),ms=m=>{const x=$(el,'#am');if(x)x.textContent=m};
 el.querySelectorAll('select[data-a=rol]').forEach(s=>s.onchange=async()=>{try{await U.cambiar(s.dataset.id,{rol:s.value})}catch(e){alert(e.message)}rec()});
 el.querySelectorAll('button[data-a=pin]').forEach(b=>b.onclick=async()=>{const u=U.lista.find(x=>x.id===b.dataset.id),p=prompt('Nuevo PIN para '+u.nombre+' (4 a 8 dígitos):');if(p==null)return;try{await U.cambiar(u.id,{pin:p});alert('PIN actualizado.')}catch(e){alert(e.message)}});
 el.querySelectorAll('button[data-a=act]').forEach(b=>b.onclick=async()=>{const u=U.lista.find(x=>x.id===b.dataset.id);try{await U.cambiar(u.id,{activo:u.activo===false})}catch(e){alert(e.message)}rec()});
 $(el,'#aa').onclick=async()=>{try{await U.alta($(el,'#an').value,$(el,'#ar').value,$(el,'#ap').value);rec()}catch(e){ms(e.message)}};
 $(el,'#ex').onclick=()=>{bajar(new Blob([U.exportar()],{type:'application/json'}),'usuarios_suite_'+S.hoy()+'.json');S.evento({mod:'usuarios',tipo:'exportación',texto:'Lista de usuarios'})};
 $(el,'#im').onclick=()=>$(el,'#fi').click();
 $(el,'#fi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=await U.importar(await f.text());alert(n+' usuarios importados.')}catch(x){alert(x.message)}rec()}};

/* Bitácora: consulta, filtros, exportación y verificación de integridad */
const F={q:'',m:'',u:'',d:''};
A.bitacora=async el=>{
 const act=U.actual(),todo=U.puede('auditar')||!U.lista.length;
 if(U.lista.length&&!todo&&!U.puede('auditar_propio')){el.innerHTML='<div class="ui"><div class="c aviso">Tu rol no puede consultar la bitácora.</div></div>';return}
 let L=(await S.bit.lista()).reverse();if(!todo)L=L.filter(e=>e.u===(act&&act.id));
 const mods=[...new Set(L.map(e=>e.mod))].sort(),us=[...new Set(L.map(e=>e.n))].sort(),q=F.q.toLowerCase();
 const V=L.filter(e=>(!F.m||e.mod===F.m)&&(!F.u||e.n===F.u)&&(!F.d||e.ts.slice(0,10)>=F.d)&&(!q||[e.n,e.mod,e.tipo,e.k,e.campo,e.antes,e.despues,e.texto].join(' ').toLowerCase().includes(q)));
 const sem=Date.now()-7*864e5,op=(a,v,t)=>'<option value="'+E(v)+'"'+(F[a]===v?' selected':'')+'>'+E(t||v)+'</option>';
 const det=e=>[e.campo&&e.campo+': '+(e.antes||'—')+' → '+(e.despues||'—'),e.texto].filter(Boolean).join(' · ');
 el.innerHTML='<div class="ui">'+(todo?'':'<div class="c aviso">Tu rol solo muestra tus propios registros.</div>')+
  '<div class="kp">'+S.kp('Eventos',L.length)+S.kp('Personas',new Set(L.filter(e=>e.u).map(e=>e.u)).size)+S.kp('Últimos 7 días',L.filter(e=>new Date(e.ts)>=sem).length)+S.kp('Sin identificar',L.filter(e=>!e.u).length,L.some(e=>!e.u)?'wa':'ok')+'</div>'+
  '<div class="c"><b>Filtros</b><div class="fl"><div><label>Buscar</label><input id="fq" value="'+E(F.q)+'" placeholder="isométrico, texto…"></div><div><label>Módulo</label><select id="fm"><option value="">Todos</option>'+mods.map(m=>op('m',m)).join('')+'</select></div><div><label>Persona</label><select id="fu"><option value="">Todas</option>'+us.map(m=>op('u',m)).join('')+'</select></div><div><label>Desde</label><input id="fd" type="date" value="'+E(F.d)+'"></div></div>'+
  '<div class="fl"><button id="ex">Exportar a Excel</button><button id="vf">Verificar integridad</button></div><div id="vr" class="mu" style="margin-top:8px"></div></div>'+
  S.tabla('Registro de actividad',['Fecha y hora','Persona','Rol','Módulo','Acción','Isométrico','Detalle'],V.slice(0,300).map(e=>[loc(e.ts),e.n,rol(e.r),e.mod,e.tipo,e.k,{h:'<span style="white-space:normal">'+E(det(e))+'</span>'}]),300,V.length>300?'Se muestran los 300 más recientes de '+V.length+'. Exporta para ver todos.':V.length+' eventos, del más reciente al más antiguo.')+'</div>';
 const rd=()=>A.bitacora(el);
 $(el,'#fq').onchange=e=>{F.q=e.target.value;rd()};$(el,'#fm').onchange=e=>{F.m=e.target.value;rd()};$(el,'#fu').onchange=e=>{F.u=e.target.value;rd()};$(el,'#fd').onchange=e=>{F.d=e.target.value;rd()};
 $(el,'#vf').onclick=async()=>{const r=await S.bit.verificar(),x=$(el,'#vr');x.className=r.malos.length||r.rotos.length?'er':'ok';
  x.textContent=r.malos.length||r.rotos.length?'Se detectaron alteraciones: '+r.malos.length+' registros con sello distinto y '+r.rotos.length+' cortes en el encadenado (números '+[...r.malos,...r.rotos].slice(0,10).join(', ')+').':r.n+' eventos revisados: todos los sellos coinciden y el encadenado está completo en este dispositivo.'};
 $(el,'#ex').onclick=()=>{const H=['Fecha y hora','Persona','Rol','Dispositivo','Módulo','Acción','Isométrico','Campo','Antes','Después','Detalle','Sello'],A2=[H,...V.map(e=>[loc(e.ts),e.n,rol(e.r),e.dev,e.mod,e.tipo,e.k,e.campo,e.antes,e.despues,e.texto,e.h])],
  quien=act?act.nombre+' ('+rol(act.rol)+')':'Sin identificar',nom='Bitacora_suite_'+S.hoy();
  S.evento({mod:'bitacora',tipo:'exportación',texto:V.length+' eventos'});
  if(g.XLSX){const w=XLSX.utils.book_new(),s=XLSX.utils.aoa_to_sheet(A2);s['!cols']=H.map((h,i)=>({wch:i===10?50:i===11?20:16}));XLSX.utils.book_append_sheet(w,s,'Bitácora');
   XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([['Exportado por','Fecha y hora','Dispositivo','Eventos incluidos'],[quien,new Date().toLocaleString('es-MX',{hour12:false}),S.dev(),V.length]]),'Registro de exportación');
   bajar(new Blob([XLSX.write(w,{bookType:'xlsx',type:'array'})],{type:'application/octet-stream'}),nom+'.xlsx')}
  else{const c=v=>{const t=String(v==null?'':v);return/[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};bajar(new Blob(['﻿'+A2.map(r=>r.map(c).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),nom+'.csv')}}};
S.mods.push({id:'usuarios',nom:'Usuarios',vista:A.usuarios},{id:'bitacora',nom:'Bitácora',vista:A.bitacora});
})(typeof window!=='undefined'?window:globalThis);
