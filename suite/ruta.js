/* MÓDULO · RUTA DE CONSTRUCCIÓN: una fila por isométrico con el orden lógico del trabajo.
   Montaje → Soportes → Soldadura → Alineación.
   · Montaje y Soportes: avance reportado por Construcción (no se verifican hasta la alineación).
   · Soldadura: se considera verificada cuando todas las juntas están soldadas y con VT aceptada (Calidad).
   · Alineación: verifica el conjunto. Un isométrico queda «listo para verificar» cuando las tres etapas anteriores cuadran.
   El orden avisa, no bloquea: se puede evaluar un isométrico aunque falte una etapa, pero la ruta dice qué falta.
   No captura nada: todo se calcula con los datos que ya están cargados en los demás módulos. */
(function(g){const S=g.Suite,esc=S.esc,R=S.ruta={};
const ob=o=>Object.values(o||{}),pl=x=>{const m=String(x).match(/(?:^|[-_\s])(\d{3})(?=[-_\s]|$)/);return m?m[1]:'—'};
const alin=()=>{try{return JSON.parse(localStorage.getItem('evalAlin1'))||{}}catch(e){return{}}};
const lk=(k,t)=>({h:'<a href="#consulta/'+encodeURIComponent(S.cruce(k)||String(k).toUpperCase())+'">'+esc(t||k)+'</a>'});
/* Estados posibles de cada etapa (texto fijo para poder segmentar la tabla) */
R.E={m:['Completo','Parcial','Sin montar','Sin dato'],p:['Instalados','Parcial','Por instalar','Sin dato'],w:['VT aceptada','VT en proceso','Sin VT','Por soldar','Con rechazo','Sin dato'],a:['Liberada','Trabajada','Evaluada','Listo para verificar','Sin evaluar']};
/* Qué módulos tienen datos, para decir «Sin dato» solo cuando falta el archivo o el isométrico */
R.carga=()=>({m:!!(S.montaje&&S.montaje.d&&Object.keys(S.montaje.d).length),p:!!(S.soportes&&S.soportes.d&&Object.keys(S.soportes.d).length),w:!!(S.soldadura&&S.soldadura.d&&Object.keys(S.soldadura.d).length)});
R.calc=()=>{const M=(S.montaje&&S.montaje.d)||{},P=(S.soportes&&S.soportes.d)||{},W={},A={},o={};
 ob(S.soldadura&&S.soldadura.d).forEach(x=>{W[S.cruce(x.iso)||x.iso]=x});
 const T=alin();Object.keys(T).forEach(z=>{A[S.cruce(z)||z]=T[z]});
 new Set([...Object.keys(M),...Object.keys(P),...Object.keys(W),...Object.keys(A)]).forEach(k=>{
  const m=M[k],p=P[k],w=W[k],a=A[k],iso=(m&&m.iso)||(p&&p.iso)||(w&&w.iso)||k,r={k,iso,pl:(m&&m.pl&&String(m.pl).trim())||pl(iso)};
  /* Montaje */
  if(!m){r.m='Sin dato';r.dm=''}else{r.m=m.n>0&&m.nm===m.n?'Completo':m.nm>0?'Parcial':'Sin montar';r.dm=m.nm+' de '+m.n+' spools'}
  /* Soportes */
  if(!p||!p.n){r.p='Sin dato';r.dp=''}else{r.p=p.por===0?'Instalados':p.ok>0?'Parcial':'Por instalar';r.dp=p.ok+' de '+p.n+' soportes'+(p.lib?' · '+p.lib+' liberados':'')}
  /* Soldadura: verificada = todas soldadas y con VT aceptada */
  if(!w||!w.tot){r.w='Sin dato';r.dw=''}else{const por=w.tot-w.sold;r.w=w.rej>0?'Con rechazo':por>0?'Por soldar':w.sv>0?'Sin VT':w.vt>=w.sold?'VT aceptada':'VT en proceso';
   r.dw=w.sold+' de '+w.tot+' juntas'+(por>0&&w.fw>w.fws?' · '+(w.fw-w.fws)+' de sitio por soldar':'')+(w.sv?' · '+w.sv+' sin VT':'')+(w.rej?' · '+w.rej+' con rechazo':'')}
  /* Alineación: verifica el conjunto */
  const lista=r.m==='Completo'&&r.p==='Instalados'&&r.w==='VT aceptada';r.lista=lista;
  r.a=a&&a.est==='Liberado'?'Liberada':a&&a.est==='Trabajado'?'Trabajada':a&&a.res?'Evaluada':lista?'Listo para verificar':'Sin evaluar';
  /* Qué falta antes de verificar y siguiente paso */
  const f=[];if(r.m!=='Completo')f.push('Montaje');if(r.p!=='Instalados')f.push('Soportes');if(r.w!=='VT aceptada')f.push('Soldadura');r.f=f;
  r.s=r.a==='Liberada'?'Concluido':r.a==='Trabajada'?'Liberación de Calidad':f.length?(
   r.m!=='Completo'?(r.m==='Sin dato'?'Sin dato de montaje':'Terminar de montar'):
   r.p!=='Instalados'?(r.p==='Sin dato'?'Sin dato de soportes':'Instalar soportes'):
   r.w==='Con rechazo'?'Atender rechazo de soldadura':r.w==='Por soldar'?'Soldar':r.w==='Sin dato'?'Sin dato de soldadura':'VT de Calidad'):'Verificar alineación';
  o[k]=r});
 return o};
/* Conteos por etapa (embudo) sobre los isométricos de la ruta */
R.resumen=L=>{const n=L.length,c=(f)=>L.filter(f).length;return{n,m:c(x=>x.m==='Completo'),p:c(x=>x.p==='Instalados'),w:c(x=>x.w==='VT aceptada'),lista:c(x=>x.lista&&x.a==='Listo para verificar'),ev:c(x=>x.a==='Evaluada'),tr:c(x=>x.a==='Trabajada'),li:c(x=>x.a==='Liberada'),
  atras:c(x=>!x.lista&&(x.a==='Evaluada'||x.a==='Trabajada'||x.a==='Liberada'))}};
R.vista=el=>{const O=R.calc(),L=Object.values(O),ld=R.carga(),T=R.resumen(L),pn=(a,b)=>Math.round(100*a/(b||1)),pw='var(--ac)',ok='var(--ok)';
 const faltan=[['Montaje',ld.m],['Soportes',ld.p],['Soldadura',ld.w]].filter(x=>!x[1]).map(x=>x[0]);
 const orden={'Listo para verificar':0,'Sin evaluar':1,'Evaluada':2,'Trabajada':3,'Liberada':4},ordS=x=>x.lista?0:x.f.length;
 L.sort((a,b)=>(orden[a.a]-orden[b.a])||(a.f.length-b.f.length)||String(a.iso).localeCompare(String(b.iso),'es',{numeric:true}));
 const rows=L.map(x=>[lk(x.iso),x.pl,x.m,x.p,x.w,x.a,x.s,[x.dm,x.dp,x.dw].filter(Boolean).join(' · ')||'—']);
 el.innerHTML='<div class="ui"><div class="mu" style="margin:0 0 10px">Ruta de cada isométrico en el orden en que se trabaja: se monta, se soporta, se suelda y el conjunto se verifica en la alineación. Montaje y Soportes son avance reportado; Soldadura está verificada cuando todas sus juntas tienen VT aceptada. El orden avisa, no bloquea.</div>'+
  '<div class="c" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><a class="bt" href="../index.html">Abrir Alineación ↗</a><span class="mu">Aquí se verifica el conjunto. Empieza por los isométricos «Listo para verificar» de la tabla.</span></div>'+
  (faltan.length?'<div class="c wa">Faltan datos de: <b>'+faltan.join(', ')+'</b>. Los isométricos sin dato de esa etapa aparecen como «Sin dato» y no pueden quedar listos para verificar.</div>':'')+
  (L.length?'<div class="kp">'+S.kp('Isométricos en la ruta',T.n)+S.kp('Listos para verificar alineación',T.lista,T.lista?'ok':'')+S.kp('Alineación trabajada, falta liberar',T.tr,T.tr?'wa':'ok')+S.kp('Alineación evaluada sin el resto cerrado',T.atras,T.atras?'er':'ok')+'</div>'+
   '<div class="c"><b>Embudo de la ruta</b><div class="mu">Cuántos isométricos han llegado a cada etapa, sobre el total.</div>'+
   S.hb('Montaje completo',pn(T.m,T.n),T.m+' · '+pn(T.m,T.n)+' %',pw)+S.hb('Soportes instalados',pn(T.p,T.n),T.p+' · '+pn(T.p,T.n)+' %',pw)+S.hb('Soldadura con VT aceptada',pn(T.w,T.n),T.w+' · '+pn(T.w,T.n)+' %',pw)+
   S.hb('Alineación liberada',pn(T.li,T.n),T.li+' · '+pn(T.li,T.n)+' %',ok)+'</div>'+
   '<div class="c"><b>¿Dónde se detiene el trabajo?</b><div class="mu">Isométricos por «siguiente paso»: la barra más larga es el cuello de botella de la ruta.</div>'+
   (()=>{const C={};L.forEach(x=>{C[x.s]=(C[x.s]||0)+1});const K=Object.keys(C).sort((a,b)=>C[b]-C[a]),mx=C[K[0]]||1;return K.map(k=>S.hb(k,Math.round(100*C[k]/mx),C[k]+' · '+pn(C[k],T.n)+' %',k==='Concluido'?ok:k==='Verificar alineación'?'var(--wa)':pw)).join('')})()+'</div>'+
   '<div class="c"><b>Verificar alineación</b><div class="mu">La verificación se hace en la aplicación de Alineación; los isométricos «Listo para verificar» de esta tabla son los que corresponde revisar primero.</div><a class="bt" href="../index.html">Abrir Alineación</a></div>'+
   S.tabla('Ruta por isométrico',['Isométrico','Planta','Montaje','Soportes','Soldadura','Alineación','Siguiente paso','Detalle'],rows,200,'Primero los listos para verificar. Segmenta por una etapa para ver cuántos están en cada estado.'):
   '<div class="c mu">Carga el avance de Montaje, los soportes y el reporte FR para ver la ruta.</div>')+'</div>'};
/* PROGRAMA: lo que falta por hacer, acumulado en un solo lado (montaje, soportes, soldadura) y segmentable */
R.programa=()=>{const M=(S.montaje&&S.montaje.d)||{},P=(S.soportes&&S.soportes.d)||{},W={},O=R.calc(),o=[];
 ob(S.soldadura&&S.soldadura.d).forEach(x=>{W[S.cruce(x.iso)||x.iso]=x});
 Object.keys(O).forEach(k=>{const r=O[k],m=M[k],p=P[k],w=W[k];
  const a=m?Math.max(0,m.n-m.nm):0,b=p&&p.n?Math.max(0,p.por||0):0,c=w?Math.max(0,w.tot-w.sold):0,d=w?Math.max(0,w.fw-w.fws):0;
  if(a+b+c>0)o.push({k,iso:r.iso,pl:r.pl,un:(m&&m.un)||'—',a,b,c,d,t:a+b+c,s:r.s})});
 return o};
R.vistaPrograma=el=>{const L=R.programa(),ld=R.carga(),sm=f=>L.reduce((x,y)=>x+y[f],0),pn=(a,b)=>Math.round(100*a/(b||1)),faltan=[['Montaje',ld.m],['Soportes',ld.p],['Soldadura',ld.w]].filter(x=>!x[1]).map(x=>x[0]);
 L.sort((x,y)=>y.t-x.t||String(x.iso).localeCompare(String(y.iso),'es',{numeric:true}));
 const PL={};L.forEach(x=>{const q=PL[x.pl]=PL[x.pl]||{n:0,a:0,b:0,c:0,d:0};q.n++;q.a+=x.a;q.b+=x.b;q.c+=x.c;q.d+=x.d});
 el.innerHTML='<div class="ui"><div class="mu" style="margin:0 0 10px">Todo lo que falta por hacer, junto: spools por montar, soportes por instalar y juntas por soldar. Usa el filtro de planta o «Segmentar por → Unidad» o «Siguiente paso» para acotar; los totales de arriba son de toda la planta.</div>'+
  (faltan.length?'<div class="c wa">Faltan datos de: <b>'+faltan.join(', ')+'</b>. Esa columna aparece en cero.</div>':'')+
  (L.length?'<div class="kp">'+S.kp('Isométricos con trabajo pendiente',L.length)+S.kp('Spools por montar',sm('a'),sm('a')?'wa':'ok')+S.kp('Soportes por instalar',sm('b'),sm('b')?'wa':'ok')+S.kp('Juntas por soldar',sm('c'),sm('c')?'wa':'ok')+S.kp('De sitio por soldar',sm('d'))+'</div>'+
   S.tabla('Pendiente acumulado por planta',['Planta','#Isométricos','#Spools por montar','#Soportes por instalar','#Juntas por soldar','#De sitio por soldar'],Object.keys(PL).sort().map(k=>{const q=PL[k];return[k,q.n,q.a,q.b,q.c,q.d]}),20)+
   S.tabla('Programa por isométrico',['Isométrico','Planta','Unidad','#Spools por montar','#Soportes por instalar','#Juntas por soldar','#De sitio por soldar','#Total pendiente','Siguiente paso'],L.map(x=>[lk(x.iso),x.pl,x.un,x.a,x.b,x.c,x.d,x.t,x.s]),300,'Ordenado por lo que más falta. Total pendiente suma spools, soportes y juntas; son unidades distintas, úsalo solo para ordenar.'):
   '<div class="c mu">No hay trabajo pendiente con los datos cargados, o aún no se cargan Montaje, Soportes y el reporte FR.</div>')+'</div>'};
S.mods.push({id:'ruta',nom:'Ruta',desc:'Ruta de construcción por isométrico',vista:R.vista,resumen:k=>{const r=R.calc()[k];return r?'Ruta: montaje '+r.m.toLowerCase()+' · soportes '+r.p.toLowerCase()+' · soldadura '+r.w.toLowerCase()+' · alineación '+r.a.toLowerCase()+' · siguiente: '+r.s.toLowerCase():''}});
})(typeof window!=='undefined'?window:globalThis);
