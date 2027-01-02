"use strict";
/* ================= Club: despacho, staff plegado, finanzas por mes, dueño a mano; y cierre de temporada ================= */
UI.sub.club='despacho';
const conImagen=c=>!!(CRESTS[c.ck||c.name]||CRESTS[c.name]||zcSrc({name:c.ck||c.name}));
const mioYo=()=>{const c=userClub();return !!(c&&S.mgr.dt&&typeof esMio==='function'&&esMio(c));};
function semanaNeta(c){const gate=gateWeek(c),st=S.staff.hired.reduce((s,x)=>s+x.w,0)+academyCost(),fx=S.fac&&S.fac.cid===c.id?commIncome(S.fac.comm.l)-facUpkeep():0;return c.tv+c.sp+gate+fx-wageBill(c)-st;}
/* lo que de verdad pide una decisión, de más a menos urgente */
function pendientesClub(){
  const c=userClub(),o=[],J=c.players.map(i=>S.players[i]).filter(Boolean),net=semanaNeta(c),caja=c.caja||0,lg=leagueOf(c.id),left=Math.max(1,Math.round(((lg.sched[lg.sched.length-1]||{t:S.t}).t-S.t)/7));
  const ce=J.filter(p=>p.ce<=expY(p)&&!p.lo&&!(p.pre));if(ce.length)o.push([3,'pen',`${ce.length} ${ce.length===1?'jugador acaba':'jugadores acaban'} contrato`,ce.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,3).map(sname).join(', '),'team:contracts']);
  const sc=S.staff.hired.filter(s=>s.ce<=1);if(sc.length)o.push([2,'brief',`${sc.length} ${sc.length===1?'técnico acaba':'técnicos acaban'} contrato`,sc.slice(0,2).map(s=>s.nm).join(', '),'club:staff']);
  const vac=Object.keys(STAFF_ROLES).filter(r=>r!=='scout'&&!S.staff.hired.some(s=>s.role===r));if(vac.length)o.push([3,'brief',`${vac.length===1?'Un puesto':vac.length+' puestos'} sin cubrir en el staff`,vac.map(r=>STAFF_ROLES[r].nm).join(', '),'club:staff']);
  if(caja+net*left<0)o.push([4,'wallet','La caja acabará en números rojos',`Pierdes ${EUR(Math.abs(net))} por semana. Vende, baja sueldos o sube ingresos.`,'club:finance']);
  const room=wageLimit(c)-wageBill(c);if(room<0)o.push([3,'wallet','Te pasas del límite de sueldos',`${EUR(-room)} por semana de más`,'club:finance']);
  initFac();const ob=Object.keys(FAC).filter(k=>S.fac[k].end);ob.forEach(k=>o.push([0,FAC[k].ic,`En obras: ${FAC[k].nm}`,`Faltan ${Math.max(1,Math.ceil((S.fac[k].end-S.t)/7))} semanas`,'club:fac']));
  if(!ob.length&&c.board>=35){const k=Object.keys(FAC).filter(k=>S.fac[k].l<5&&facCost(k,S.fac[k].l)*1.6<fondos(c)).sort((a,b)=>facCost(a,S.fac[a].l)-facCost(b,S.fac[b].l))[0];if(k)o.push([1,FAC[k].ic,`Puedes mejorar: ${FAC[k].nm}`,`Cuesta ${EUR(facCost(k,S.fac[k].l))}`,'club:fac']);}
  const mej=S.staff.market.filter(s=>{if(s.role==='scout')return false;const a=S.staff.hired.find(x=>x.role===s.role);return a&&s.ab>=a.ab+2&&s.w*4+a.w*8<fondos(c)*.4;}).sort((a,b)=>b.ab-a.ab)[0];if(mej)o.push([1,STAFF_ROLES[mej.role].ic,`Hay un ${STAFF_ROLES[mej.role].nm.toLowerCase()} mejor`,`${mej.nm}, nivel ${mej.ab}`,'club:staff']);
  return o.sort((a,b)=>b[0]-a[0]);
}
function vDespacho(){
  const c=userClub(),P=pendientesClub(),net=semanaNeta(c),mio=mioYo(),D=S.mgr.dt&&S.mgr.dt.prop[c.id],af=D?D.afic:null,lg=leagueOf(c.id),caja=c.caja||0;
  const b=(l,v,t)=>`<div class="bar17"><span>${l}</span><div class="b9 ${v<35?'bad':v<55?'warn':'good'}"><i style="width:${clamp(v,2,100)}%"></i></div><b>${Math.round(v)} %</b>${t?`<small>${t}</small>`:''}</div>`;
  return `<div class="clubh" style="--h:${c.c1}">${crest(c,84)}<div><h2>${esc(c.name)}</h2><p>${esc(lg.nm)}, ${posOf(c.id)}º</p><p>${esc(c.stad||'')}</p></div></div>
   <div class="dbar"><div><small>Para fichar</small><b>${EUR(c.budget)}</b></div><div><small>Caja del club</small><b class="${caja<0?'bad':''}">${EUR(caja)}</b></div><div><small>Cada semana</small><b class="${net<0?'bad':'good'}">${net<0?'−':'+'}${EUR(Math.abs(net))}</b></div><div><small>Valor del club</small><b>${EUR(valorClub(c))}</b></div></div>
   <div class="panel"><div class="hd"><h2>Sobre tu mesa</h2></div>${P.length?P.map(x=>`<button class="mesa17 u${x[0]}" data-act="goto" data-v="${x[4]}">${ic(x[1])}<span><b>${esc(x[2])}</b><small>${esc(x[3])}</small></span>${ic('arrow','sm')}</button>`).join(''):'<p class="sub">Nada urgente. El club funciona solo esta semana.</p>'}</div>
   <div class="panel"><div class="hd"><h2>Cómo te ven</h2></div>${mio?'':b('Directiva',c.board,c.board<30?'Tu puesto está en riesgo.':'')}${af!=null?b('Afición',af):''}${b('Reputación',c.rep)}${mio?'<p class="sub">El club es tuyo: nadie puede despedirte.</p>':''}</div>
   ${mio?`<div class="panel"><div class="hd"><h2>Tu dinero en el club</h2></div><div class="acg dos"><button class="btn acb" data-act="du" data-k="mete" data-id="${c.id}" data-v=".25" ${S.mgr.dt.din<1000?'disabled':''}><b>Meter dinero</b><small>${EUR(S.mgr.dt.din*.25)} de tus ahorros</small></button><button class="btn acb" data-act="du" data-k="saca" data-id="${c.id}" data-v=".5" ${duLibre(c)<1000?'disabled':''}><b>Repartir</b><small>${duLibre(c)<1000?'El club lo necesita':EUR(duLibre(c)*.5)}</small></button></div></div>`:''}`;
}
/* ---------- staff: una línea por persona, se abre al tocar ---------- */
function stLinea(s,mode){
  const R=STAFF_ROLES[s.role],a=mode==='hire'&&s.role!=='scout'?S.staff.hired.find(x=>x.role===s.role):null,d=mode==='hire'&&s.role!=='scout'?s.ab-(a?a.ab:3):null,fin=mode==='own'&&s.ce<=1;
  return `<details class="st17 ${fin?'fin':''}"><summary>${ic(R.ic)}<span><b class="ellip">${esc(s.nm)}</b><small class="ellip">${R.nm}${fin?' · <em class="warn">acaba contrato</em>':''}</small></span>${d!=null?`<em class="${d>0?'good':d<0?'bad':'mute'}">${d>0?'+'+d:d}</em>`:''}<b class="nv">${s.ab}</b></summary>${staffCard(s,mode)}</details>`;
}
function vStaff17(){
  const H=S.staff.hired,c=userClub(),tot=H.reduce((s,x)=>s+x.w,0),K=Object.keys(STAFF_ROLES),f=UI.f.stR||'mejor',M=S.staff.market.slice(),dif=s=>{if(s.role==='scout'){const o=H.filter(x=>x.role==='scout');return o.length<2?1:s.ab-Math.min(...o.map(x=>x.ab));}const a=H.find(x=>x.role===s.role);return s.ab-(a?a.ab:3);};
  const L=(f==='mejor'?M.filter(s=>dif(s)>0):M.filter(s=>s.role===f)).sort((a,b)=>dif(b)-dif(a)||b.ab-a.ab);
  return `<div class="dbar tres"><div><small>Personas</small><b>${H.length}</b></div><div><small>Coste semanal</small><b>${EUR(tot)}</b></div><div><small>Nivel medio</small><b>${H.length?(H.reduce((s,x)=>s+x.ab,0)/H.length).toFixed(1):'–'}</b></div></div>
   <div class="panel"><div class="hd"><h2>Tu cuerpo técnico</h2><span class="sub">Nivel, de 1 a 20</span></div>${H.slice().sort((a,b)=>K.indexOf(a.role)-K.indexOf(b.role)||b.ab-a.ab).map(s=>stLinea(s,'own')).join('')}</div>
   <div class="panel"><div class="hd"><h2>Candidatos</h2></div><div class="field"><label for="st_rol">Mostrar</label><select id="st_rol"><option value="mejor">Solo los que mejoran lo que tienes</option>${K.map(r=>`<option value="${r}" ${f===r?'selected':''}>${STAFF_ROLES[r].nm}</option>`).join('')}</select></div>${L.length?L.map(s=>stLinea(s,'hire')).join(''):'<p class="sub">Ahora mismo no hay nadie mejor. Llegan candidatos nuevos cada tres semanas.</p>'}<p class="sub">Si contratas a alguien, sustituye al que ocupa su puesto y le pagas ocho semanas de indemnización.</p></div>`;
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='st_rol'){UI.f.stR=e.target.value;render();}});
/* ---------- finanzas: los movimientos, agrupados por mes ---------- */
function movMes(){
  const G=[];(S.ledger||[]).forEach(l=>{const d=dateOf(l.t),k=d.getUTCFullYear()*12+d.getUTCMonth();let g=G.find(x=>x.k===k);if(!g)G.push(g={k,t:l.t,l:[]});g.l.push(l);});
  const nom=t=>dateOf(t).toLocaleDateString('es',{month:'long',year:'numeric',timeZone:'UTC'});
  return `<div class="panel"><div class="hd"><h2>Movimientos</h2></div>${G.slice(0,8).map((g,i)=>{const s=g.l.reduce((a,x)=>a+x.v,0),W=g.l.filter(x=>x.k==='wk'||/^Semana/.test(x.txt)),R=g.l.filter(x=>!W.includes(x)),ag={};R.forEach(x=>{const q=ag[x.txt]=ag[x.txt]||{n:0,v:0};q.n++;q.v+=x.v;});
    const row=(t,v)=>`<div class="kv nw"><span>${esc(t)}</span><b class="${v<0?'bad':'good'}">${v<0?'−':'+'}${EUR(Math.abs(v))}</b></div>`;
    return `<details class="mes17" ${i?'':'open'}><summary><b>${nom(g.t)}</b><em class="${s<0?'bad':'good'}">${s<0?'−':'+'}${EUR(Math.abs(s))}</em></summary>${W.length?row(`Semanas normales (${W.length})`,W.reduce((a,x)=>a+x.v,0)):''}${Object.entries(ag).map(([t,q])=>row(q.n>1?`${t} (${q.n})`:t,q.v)).join('')}</details>`;}).join('')||'<p class="sub">Sin movimientos todavía.</p>'}</div>`;
}
function sueldosTop(){
  const c=userClub(),J=c.players.map(i=>S.players[i]).filter(Boolean).sort((a,b)=>b.w-a.w),W=wageBill(c)||1;
  return `<div class="panel"><div class="hd"><h2>Quién cobra más</h2><span class="sub">${J.length} jugadores</span></div>${J.slice(0,6).map(p=>`<button class="car17" data-act="player" data-id="${p.id}">${posTag(p.pos,p)}<b class="ellip">${esc(p.name)}</b><small class="mute">${Math.round(p.w/W*100)} %</small><em>${EUR(p.w)}</em></button>`).join('')}</div>`;
}
/* ---------- pestañas ---------- */
vClub=(f=>function(){
  const c=userClub();if(!c)return f.apply(this,arguments);const mio=mioYo(),T=[['despacho','Despacho'],['finance','Finanzas'],['staff','Staff'],['fac','Instalaciones']].concat(mio?[['dueno','Dueño']]:[],[['identity','Identidad']]),k=T.some(t=>t[0]===UI.sub.club)?UI.sub.club:(UI.sub.club='despacho'),nav=subnav('club',T);
  if(k==='despacho')return nav+vDespacho();if(k==='staff')return nav+vStaff17();if(k==='dueno'){UI.due=String(c.id);return nav+vDueno();}
  let h=f.apply(this,arguments);const i=h.indexOf('<div class="subnav"'),j=h.indexOf('</div>',i)+6;h=h.slice(0,i)+nav+h.slice(j);
  if(k==='finance'){h=h.replace(/<div class="panel"><div class="hd"><h2>Movimientos recientes<\/h2>[^]*?<\/table><\/div><\/div>/,()=>sueldosTop()+movMes());if(mio)h=h.replace(/<div class="panel"><div class="kv"><span>Fondos extra<\/span>[^]*?<\/div><\/div>/,'').replace('A mitad y al final de temporada la directiva pasa una parte a tu presupuesto de fichajes.','A mitad y al final de temporada una parte pasa a tu presupuesto de fichajes.');}
  /* siendo el dueño, el precio de las entradas se decide en un solo sitio, con lo que opina la grada */
  if(k==='finance'&&mio){const P=S.mgr.dt.prop[c.id]||{},i=h.indexOf('<div class="panel"><div class="hd"><h2>Entradas</h2>'),j=h.indexOf('<div class="panel"><div class="hd"><h2>Quién cobra más');if(i>0&&j>i){const att=attendance(c);h=h.slice(0,i)+`<div class="panel"><div class="hd"><h2>Entradas</h2><b>€${c.price.toFixed(1)}</b></div><div class="kv"><span>Asistencia</span><b>${att.toLocaleString('es')} (${Math.round(att/c.cap*100)} %)</b></div><div class="acg dos"><button class="btn" data-act="du" data-k="precio" data-id="${c.id}" data-v="-.1">Bajar 10 %</button><button class="btn" data-act="du" data-k="precio" data-id="${c.id}" data-v=".1">Subir 10 %</button></div><p class="sub">${P.precio>1.15?'La grada protesta: cada semana pierdes algo de cariño.':P.precio<.9?'Precios populares: la afición lo agradece.':'Un precio que nadie discute.'}</p></div>`+h.slice(j);}}
  if(k==='identity'&&conImagen(c))h=`<div class="idimg">${h}</div>`;
  return h;})(vClub);
/* con tu propio club al mando, estadio y área comercial se amplían en un solo sitio */
vDueno=(f=>function(){let h=f.apply(this,arguments);const c=userClub();if(!c||!h.includes(`data-act="dudeja"`))return h;
  const q=(t)=>{const i=h.indexOf(`<div class="panel"><div class="hd"><h2>${t}</h2>`);if(i<0)return;const j=h.indexOf('<div class="panel">',i+10);if(j>0)h=h.slice(0,i)+h.slice(j);};
  if(UI.tab==='club')['Cuentas de la semana','Entradas'].forEach(q);
  return h.replace(/<div class="panel"><div class="hd"><h2>Política de fichajes<\/h2><\/div><p class="sub">Aquí fichas tú[^]*?<\/div>/,'').replace(/<div class="crece">[^]*?<\/div><\/div><\/div>/,m=>`<p class="sub">El estadio, el área comercial y el resto se mejoran en Instalaciones.</p><button class="btn wide" data-act="goto" data-v="club:fac">Ir a Instalaciones</button></div>`);})(vDueno);

/* ================= cierre de temporada ================= */
function caminoSVG(P,n){
  if(!P||P.length<4)return '';const w=340,h=130,X=i=>14+i/(P.length-1)*(w-28),Y=p=>16+(p-1)/(n-1)*(h-38),mejor=Math.min(...P),peor=Math.max(...P),q=P.map((p,i)=>`${X(i).toFixed(1)},${Y(p).toFixed(1)}`),e=P.length-1;
  return `<svg class="hval cam" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tu puesto jornada a jornada: mejor ${mejor}º, peor ${peor}º, final ${P[e]}º"><line x1="14" x2="${w-14}" y1="${Y(1)}" y2="${Y(1)}"/><line x1="14" x2="${w-14}" y1="${Y(n)}" y2="${Y(n)}"/><polyline class="li" points="${q.join(' ')}"/><circle cx="${X(e)}" cy="${Y(P[e])}" r="6"/><text x="14" y="${h-4}">Mejor ${mejor}º, peor ${peor}º</text><text x="${w-14}" y="${h-4}" text-anchor="end">Final ${P[e]}º</text></svg>`;
}
const titularTemp=(u,h,c)=>u.champion?`Campeones de ${u.lg}`:h&&h.mv==='up'?'¡Ascenso!':h&&h.mv==='down'?'Descenso':u.pos<=3?'Entre los mejores':u.rankOk?'Objetivo cumplido':u.pos>u.n*.75?'Año para olvidar':'A medio camino';
mSummary=(f=>function(){
  const m=S.summary,u=m&&m.user;if(!u)return f.apply(this,arguments);
  const x=u.x||{},A=u.aw,H=(S.mgr.hist||[]).filter(q=>q.pos!=null&&q.lg===u.lg),h=H[H.length-1],c=(h&&S.clubs.find(q=>q.name===h.club))||userClub()||S.clubs[0],ok=(v,t,s)=>`<div class="obj"><span class="ck ${v?'ok':'no'}">${ic(v?'check':'x','sm')}</span><div><b>${esc(t)}</b>${s?`<div class="sub">${esc(s)}</div>`:''}</div></div>`;
  const tono=u.champion?'oro':h&&h.mv==='up'?'sube':h&&h.mv==='down'?'baja':'',mejor=[['nota','Mejor nota'],['gol','Goleador'],['asi','Asistente'],['sube','Más ha crecido']].filter(k=>x[k[0]]);
  const mias=A?['MVP','BOT','ASI','GUA','JOV'].filter(k=>A[k]&&A[k][2]===c.id).length+A.xi.filter(q=>q[2]===c.id).length:0,tr=u.champion?trofeoImg({k:'liga',id:`liga-${u.cc}-${u.tier||1}`,cc:u.cc},120):'';
  const otros=(m.tn||[]).filter(q=>q.txt!=='No disputada'),n0=x.ing-x.gas;
  return `<div class="modal" data-act="mbg"><div class="box wide fin17 ${tono}" role="dialog" aria-modal="true" aria-label="Fin de temporada ${esc(m.label)}" style="--h:${c.c1}">
   <header><button class="xbtn" data-act="mclose" aria-label="Cerrar">${ic('x')}</button><div class="fin17e">${tr||crest(c,112)}</div><p>${esc(c.name)}, ${esc(m.label)}</p><h2>${esc(titularTemp(u,h,c))}</h2><div class="pos17"><b>${u.pos}º</b><span>${esc(u.lg)}<small>${u.pts} puntos${u.n?`, ${u.n} equipos`:''}</small></span></div></header>
   ${x.pj?`<div class="num17">${[['PJ',x.pj],['G',x.w],['E',x.d],['P',x.l],['GF',u.gf],['GC',u.ga]].map(([l,v])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>`:''}
   ${x.camino&&x.camino.length>3?`<section><h3>Tu camino en la tabla</h3>${caminoSVG(x.camino.concat(u.pos),x.n)}</section>`:''}
   ${mejor.length?`<section><h3>Los tuyos</h3><div class="mej17">${mejor.map(([k,l])=>`<button data-act="player" data-id="${x[k].id}"><small>${l}</small><b>${x[k].v}</b><span>${esc(x[k].n)}</span></button>`).join('')}</div></section>`:''}
   ${A?`<section><h3>Premios de ${esc(u.lg)}</h3>${mias?`<p class="gold">${mias===1?'Un premio se queda':`${mias} premios se quedan`} en casa.</p>`:''}${podio(A,1)}<details class="mas9"><summary>Once ideal</summary>${onceHTML(A.xi)}</details></section>`:''}
   <section><h3>${mioYo()?'Tus metas':'Lo que pedía la directiva'}</h3>${u.rtxt?ok(u.rankOk,u.rtxt,`Acabaste ${u.pos}º`):''}${m.cupTxt?ok(m.cupOk,m.cupTxt):''}${u.yTarget?ok(u.youthOk,'Canteranos con minutos',`${u.yd} de ${u.yTarget}`):''}${ok(u.finOk,'Presupuesto en positivo')}${(m.goals||[]).map(g=>ok(g.ok,g.txt,g.prog)).join('')}</section>
   ${otros.length?`<section><h3>Otras competiciones</h3>${otros.map(q=>`<div class="kv"><span>${esc(q.nm)}</span><b class="${q.champ?'gold':''}">${esc(q.txt)}</b></div>`).join('')}</section>`:''}
   <section><h3>El dinero</h3><div class="kv"><span>Premio de la liga</span><b class="good">+${EUR(u.prize||0)}</b></div>${m.bonus?`<div class="kv"><span>Bono del patrocinador</span><b class="good">+${EUR(m.bonus)}</b></div>`:''}${x.pj?`<div class="kv"><span>Fichajes (${x.alta}) y ventas (${x.baja})</span><b class="${n0<0?'bad':'good'}">${n0<0?'−':'+'}${EUR(Math.abs(n0))}</b></div><div class="kv"><span>Valor de la plantilla</span><b>${EUR(x.valor)}</b></div>`:''}</section>
   <section><h3>Suben y bajan</h3>${(m.mine||[]).map(q=>`<div class="sb17"><b class="good">Suben a ${esc(q.a)}</b><span>${q.up.map(esc).join(', ')}</span><b class="bad">Bajan a ${esc(q.b)}</b><span>${q.down.map(esc).join(', ')}</span></div>`).join('')||'<p class="sub">En tu división no hay ascensos ni descensos.</p>'}</section>
   ${(m.lost||[]).length||m.grads?`<section><h3>Movimientos en casa</h3>${(m.lost||[]).length?`<div class="sb17"><b>Se van al acabar contrato</b><span>${m.lost.map(esc).join(', ')}</span></div>`:''}${m.grads?`<p class="sub">${m.grads} ${m.grads===1?'canterano cumple':'canteranos cumplen'} su etapa en la academia.</p>`:''}</section>`:''}
   <section><details class="mas9"><summary>Campeones en el mundo</summary>${m.champs.map(q=>`<div class="kv nw"><span>${esc(LG_BY_CC[q.cc]?LG_BY_CC[q.cc].nm:q.lg)}</span><span class="row nw" style="gap:6px">${S.clubs[q.cid]?crest(S.clubs[q.cid],22):''}<b class="ellip">${esc(q.club)}</b></span></div>`).join('')}</details></section>
   <footer><button class="btn pri lg wide" data-act="mclose">Empezar la nueva temporada</button></footer></div></div>`;})(mSummary);
/* se puede volver a ver desde el historial */
historyHTML=(f=>function(){const h=f.apply(this,arguments);return S.summary&&S.summary.user?`<button class="btn wide" data-act="sum17">Ver el resumen de ${esc(S.summary.label)}</button>`+h:h;})(historyHTML);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="sum17"]');if(!b)return;e.stopImmediatePropagation();openModal({type:'summary'});},true);
/* ajustes: copiar los fallos anotados para poder arreglarlos */
mSettings=(f=>function(){const h=f.apply(this,arguments);let n=0;try{n=JSON.parse(localStorage.getItem(FALLOS_K)||'[]').length;}catch(e){}const ver=`<div class="field"><label>Versión ${VER}</label><button class="btn" data-act="act17">${AC.nueva?'Actualizar a la '+AC.nueva:'Buscar actualización y recargar'}</button></div>`;return h.replace(/<\/div><\/div>\s*$/,ver+(!n?'</div></div>':`<div class="field"><label>Informe de fallos</label><button class="btn" data-act="fallos17">Copiar ${n} ${n===1?'fallo':'fallos'}</button></div></div></div>`));})(mSettings);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="fallos17"]');if(!b)return;e.stopImmediatePropagation();const t=localStorage.getItem(FALLOS_K)||'';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Copiado. Pégalo en el chat.'),()=>toast('No se pudo copiar.'));},true);
/* desde Club → Dueño, las acciones se abren en Mi dinero */
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="accion"],[data-act="bolsa"]');if(b&&S&&UI.tab==='club'){UI.tab='career';UI.sub.career='dinero';}},true);
/* la portada ya se había dibujado antes de cargar estos módulos: se repite con todo en su sitio */
if(!S||UI.menu)render();
