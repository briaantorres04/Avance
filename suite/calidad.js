/* MÓDULO · CALIDAD: bandeja de liberaciones y alertas de avance por revisar (aviso para Construcción).
   Flujo: Construcción concluye → Calidad libera. Se calcula con los datos que ya están cargados:
   · Alineación: Trabajado (construcción) sin Liberado (reporte de liberación, Calidad).
   · Soportes: Instalado sin Liberado (reporte de liberación, Calidad).
   · Soldadura: junta soldada sin resultado de VT (Calidad hace el VT; las pruebas no destructivas son posteriores).
   · Paquetes: dossier completo y pendiente del recorrido de la línea (Calidad), o liberable sin recorrido si se desactiva.
   El único dato que se captura aquí es el recorrido de cada paquete. Lo demás se libera en su fuente. */
(function(g){const S=g.Suite,esc=S.esc,C=S.calidad={t:'pend',rec:{},req:true,sel:''};
const ob=o=>Object.values(o||{}),pl=x=>{const m=String(x).match(/(?:^|[-_\s])(\d{3})(?=[-_\s]|$)/);return m?m[1]:'—'};
const dias=f=>{if(!f)return'';const d=Math.floor((Date.parse(S.hoy())-Date.parse(f))/864e5);return isNaN(d)?'':Math.max(0,d)};
const lk=(k,t)=>({h:'<a href="#consulta/'+encodeURIComponent(S.cruce(k)||String(k).toUpperCase())+'">'+esc(t||k)+'</a>'});
C.cargar=async()=>{try{const v=await S.db('g','calidad_cfg');if(v){C.rec=v.rec||{};C.req=v.req!==false}}catch(e){}return Object.keys(C.rec).length};
C.guardar=()=>S.db('s','calidad_cfg',{rec:C.rec,req:C.req}).catch(()=>{});
const alin=()=>{try{return JSON.parse(localStorage.getItem('evalAlin1'))||{}}catch(e){return{}}};
const PQ=()=>{try{if(S.paquetes&&S.paquetes.pk&&S.paquetes.pk.length){S.paquetes.calc();return ob(S.paquetes.R).filter(q=>!q.prob)}}catch(e){}return[]};
/* Estado del dossier de un paquete */
C.dossier=q=>{const f=[...q.f];if(q.ncp)f.push(q.ncp+' NCD posteriores a la prueba');return{ok:q.dat&&!f.length&&q.n>0,f}};
C.cola=()=>{const o=[];
 Object.keys(alin()).forEach(k=>{const s=alin()[k];if(s.est==='Trabajado')o.push(['Alineación',k,'Trabajado por construcción; falta reporte de liberación',s.ftrab||'',1,'App de alineación'])});
 ob(S.soportes&&S.soportes.d).forEach(t=>{if(t.ins>0)o.push(['Soportes',t.iso,t.ins+' soportes instalados sin reporte de liberación',t.ult||'',t.ins,'Checklist de soportes'])});
 ob(S.soldadura&&S.soldadura.d).forEach(x=>{if(x.sv>0)o.push(['Soldadura (VT)',x.iso,x.sv+' juntas soldadas sin VT'+(x.rej?' · '+x.rej+' con rechazo':''),x.last||'',x.sv,'Reporte FR'])});
 PQ().forEach(q=>{const d=C.dossier(q);if(d.ok&&!C.rec[q.nk])o.push(['Paquete',q.id,C.req?'Dossier completo; falta recorrido de la línea':'Dossier completo; liberable sin recorrido','',q.n,'Pruebas hidrostáticas'])});
 return o};
/* Avance por revisar: reglas simples que cruzan lo reportado entre módulos */
C.sobre=()=>{const M=S.montaje&&S.montaje.d,W={},P=S.soportes&&S.soportes.d,T=alin(),o=[];
 ob(S.soldadura&&S.soldadura.d).forEach(x=>{W[S.cruce(x.iso)||x.iso]=x});
 if(M)Object.keys(M).forEach(k=>{const m=M[k],w=W[k],p=P&&P[k];
  if(m.nm===0){const a=[];if(w&&w.fws>0)a.push(w.fws+' juntas de sitio soldadas');if(p&&p.ok>0)a.push(p.ok+' soportes instalados');if(a.length)o.push([m.iso,'Avance sin montaje reportado',a.join(' y ')+' con 0 spools montados','Montaje',pl(m.iso)])}
  if(m.e==='Montado'&&m.fm&&dias(m.fm)>30&&w&&p&&w.fw>0&&w.fws===0&&p.ok===0)o.push([m.iso,'Montado sin avance posterior','Montado hace '+dias(m.fm)+' días; sin juntas de sitio soldadas ni soportes instalados','Montaje',pl(m.iso)]);
  const a=T[k]||Object.keys(T).map(z=>[z,T[z]]).find(z=>S.cruce(z[0])===k);const s=a&&(a.est?a:a[1]);
  if(s&&s.est&&m.e!=='Montado')o.push([m.iso,'Alineación sin montaje completo','Alineación '+s.est.toLowerCase()+' y el montaje está '+m.nm+' de '+m.n+' spools','Alineación',pl(m.iso)])});
 return o};
const kpi=(l,v,c)=>S.kp(l,v,v?c:'ok');
const rubros=['Alineación','Soportes','Soldadura (VT)','Paquete'];
C.vista=el=>{
 const tabs=[['pend','Pendientes de liberar'],['paq','Dossier de paquetes'],['sob','Avance por revisar']],puede=S.usr&&S.usr.puede('liberar');
 const L=C.cola(),S2=C.sobre(),Q=PQ(),f=x=>x?x:'—';
 let h='';
 if(C.t==='pend'){
  const n=r=>L.filter(x=>x[0]===r).length;
  h='<div class="mu" style="margin:0 0 10px">Construcción concluye y Calidad libera. Esta lista se arma sola con los datos cargados; cada liberación se registra en su fuente (app de alineación, checklist, reporte FR). «Días» cuenta desde el último dato de ese isométrico.</div>'+
   '<div class="kp">'+[['Soldadura (VT)','Soldadura sin inspección'],['Soportes','Soportes sin inspección'],['Alineación','Alineación por liberar'],['Paquete','Paquetes con dossier completo']].map(r=>kpi(r[1],n(r[0]),'wa')).join('')+'</div>'+
   S.tabla('Concluido por construcción · pendiente de liberación de Calidad',['Rubro','Isométrico / paquete','Planta','Pendiente','#Cantidad','Último dato','#Días','Dónde se libera'],
    L.sort((a,b)=>(dias(b[3])||0)-(dias(a[3])||0)).map(x=>[x[0],x[0]==='Paquete'?x[1]:lk(x[1]),x[0]==='Paquete'?'—':pl(x[1]),x[2],x[4],f(x[3]),dias(x[3])===''?'—':dias(x[3]),x[5]]),200,L.length?'Lo más antiguo primero. Usa el filtro de planta y «Segmentar por → Rubro».':'')}
 else if(C.t==='paq'){
  const rows=Q.sort((a,b)=>String(a.id).localeCompare(String(b.id),'es',{numeric:true})).map(q=>{const d=C.dossier(q),r=C.rec[q.nk],ck=(v,t)=>v?'✗ '+v:'✓',
   est=r?'Liberado · recorrido '+r.f:d.ok?(C.req?'Listo para recorrido':'Liberable sin recorrido'):'Dossier incompleto';
   return[q.id,q.sis||'—',q.n,ck(q.sm),ck(q.sp),ck(q.jp),ck(q.vt+q.rj),ck(q.ncp),est,r?{h:'<span class="mu">'+esc(r.u||'')+'</span>'}:(d.ok&&puede?{h:'<button data-a="rec" data-k="'+esc(q.nk)+'">'+(C.req?'Registrar recorrido':'Liberar')+'</button>'}:'')]});
  h='<div class="c"><b>Dossier de paquetes</b><div class="mu" style="margin:4px 0 8px">Un paquete está listo cuando montaje, soportes, soldadura, VT, rechazos y NCD posteriores están en verde. Hoy la liberación es con el recorrido de la línea con Calidad; si el dossier resulta suficiente, se puede desactivar el recorrido.</div>'+
   '<label class="mu"><input type="checkbox" data-a="req"'+(C.req?' checked':'')+(S.usr&&S.usr.puede('usuarios')?'':' disabled')+'> Requiere recorrido de la línea (solo administrador)</label></div>'+
   (Q.length?S.tabla('Paquetes',['Paquete','Sistema','#Isos','Montaje','Soportes','Soldadura','VT / rechazo','NCD','Estado','Recorrido'],rows,200,'✓ cumplido · ✗ n = pendientes'):'<div class="c mu">Carga la lista de paquetes en Pruebas hidrostáticas para ver el dossier.</div>')}

 if(C.t==='sob'){el.innerHTML='<div class="tabs">'+tabs.map(t=>'<a href="#calidad/'+t[0]+'" class="'+(t[0]===C.t?'on':'')+'">'+t[1]+'</a>').join('')+'</div><div id="cv"></div>';C.revisar(el.querySelector('#cv'));return}
 el.innerHTML='<div class="tabs">'+tabs.map(t=>'<a href="#calidad/'+t[0]+'" class="'+(t[0]===C.t?'on':'')+'">'+t[1]+'</a>').join('')+'</div><div class="ui">'+h+'</div>';
 el.onclick=async e=>{const b=e.target.closest('button[data-a="rec"]');if(!b)return;const U=S.usr;
  if(!U.puede('liberar')){alert('Solo Calidad puede registrar el recorrido o liberar.');return}
  const q=Q.find(x=>x.nk===b.dataset.k);if(!q||!C.dossier(q).ok)return;const u=U.actual();
  C.rec[q.nk]={f:S.hoy(),u:u?u.nombre:''};await C.guardar();S.evento({mod:'calidad',tipo:'liberación',k:q.id,texto:(C.req?'Recorrido de la línea registrado':'Paquete liberado sin recorrido')+' · '+q.id});C.vista(el)};
 el.onchange=async e=>{if(e.target.dataset.a==='req'&&S.usr.puede('usuarios')){C.req=e.target.checked;await C.guardar();S.evento({mod:'calidad',tipo:'configuración',texto:'Recorrido de línea '+(C.req?'requerido':'no requerido')});C.vista(el)}else if(e.target.dataset.a==='req')e.target.checked=C.req}};
C.revisar=el=>{const S2=C.sobre(),kpi2=(l,v,c)=>S.kp(l,v,v?c:'ok');
 el.innerHTML='<div class="ui"><div class="mu" style="margin:0 0 10px">Aviso para Construcción: avance reportado que no cuadra con lo que reportan otros módulos. Son señales para verificar en campo, no errores confirmados.</div>'+
  '<div class="kp">'+kpi2('Avance sin montaje',S2.filter(x=>x[1]==='Avance sin montaje reportado').length,'er')+kpi2('Montado sin avance posterior',S2.filter(x=>x[1]==='Montado sin avance posterior').length,'wa')+kpi2('Alineación sin montaje',S2.filter(x=>x[1]==='Alineación sin montaje completo').length,'er')+'</div>'+
  (S.montaje&&S.montaje.d?S.tabla('Isométricos con avance por revisar',['Isométrico','Planta','Alerta','Detalle','Origen'],S2.map(x=>[lk(x[0]),x[4],x[1],x[2],x[3]]),200,S2.length?'':'Sin avances por revisar con los datos cargados.'):'<div class="c wa">Carga el avance de Montaje para activar este aviso.</div>')+'</div>'};
S.mods.push({id:'calidad',nom:'Calidad',desc:'Liberaciones pendientes de Calidad',vista:C.vista,cargar:C.cargar,resumen:k=>{const a=C.cola().filter(x=>S.cruce(x[1])===k);return a.length?'Pendiente de Calidad: '+a.map(x=>x[0]+' ('+x[2]+')').join(' | '):''}});
})(typeof window!=='undefined'?window:globalThis);
