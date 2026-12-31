"use strict";
/* ================= Equipo: tablas con columnas de verdad (plantilla, estadísticas y contratos) =================
   Caben enteras en el celular: se cambia de grupo de columnas en vez de deslizar o partir cada fila. */
const EQ_VI={
  gen:['General',[['ovr','Nivel'],['pot','Pot.'],['fit','Física'],['age','Edad']]],
  tem:['Temporada',[['pj','PJ'],['g','Goles'],['a','Asist.'],['avg','Nota']]],
  con:['Contrato',[['w','Sueldo'],['val','Valor'],['ce','Termina']]]};
const EQ_ST={gol:['Ataque',[['pj','PJ'],['g','Goles'],['a','Asist.'],['ga','G+A'],['avg','Nota']]],jue:['Juego',[['pj','PJ'],['sh','Tiros'],['yc','Tarj.'],['cs','P. a 0'],['mvp','MVP']]]};
const EQ_LIN={GK:'Porteros',DEF:'Defensas',MID:'Mediocampistas',FWD:'Delanteros'},EQ_ORD={GK:0,DEF:1,MID:2,FWD:3};
const eqF=()=>UI.f.eq||(UI.f.eq={v:'gen',k:'pos',up:false,st:'gol',ck:'ce',cup:true});
const eqFin=p=>{const f=finC(p);return String(f[0]).split(' ')[1]+' '+String(f[1]).slice(-2);};
function eqVal(r,k){const p=r.p;return k==='val'?valueOf(p):k==='n'?p.name:['ovr','pot','fit','age','w','ce'].includes(k)?p[k]:r[k];}
function eqCel(r,k,on){
  const p=r.p,c=(t,x='')=>`<span class="eqc ${x} ${on?'k':''}">${t}</span>`;
  if(k==='ovr')return c(ovrChip(p));
  if(k==='fit')return `<span class="eqc eqf ${on?'k':''}" style="--p:${Math.round(p.fit)}%;--c:var(--${p.fit>=75?'good':p.fit>=55?'warn':'bad'})">${Math.round(p.fit)}<i></i></span>`;
  if(k==='avg')return c(r.pj?`<span class="rt ${r.avg>=7?'hi':r.avg<6?'lo':''}">${r.avg.toFixed(1)}</span>`:'—',r.pj?'':'z');
  if(k==='w')return c(EUR(p.w));if(k==='val')return c(EUR(valueOf(p)));
  if(k==='ce')return c(eqFin(p),p.ce<=expY(p)?'warn':'');
  const v=eqVal(r,k);return c(v,!v&&k!=='age'?'z':'');
}
function eqSub(p){
  const o=[];if(p.inj)o.push(`<span class="bad">Baja ${p.inj} sem.</span>`);if(p.lock)o.push(p.lock==='start'?'Fijo':'Descansa');if(p.tl)o.push('<span class="info">En venta</span>');if(p.h)o.push('Canterano');
  return `${planChip(p)}${flag(p.nat,11)} ${o.join(', ')||NAT[p.nat].nm}`;
}
/* dos con el mismo apellido llevan la inicial delante */
const eqNom=(p,m)=>{const n=shortName(p,m);return userClub().players.some(i=>i!==p.id&&S.players[i]&&shortName(S.players[i],m)===n)?p.name[0]+'. '+n:n;};
const eqPos=(p,xi)=>posTag(p.pos,p).replace('class="pos ',`class="pos ${xi?'xi ':''}`);
const eqFila=(r,cols,k,xi,act)=>`<div class="eqr" role="row" data-act="${act||'player'}" data-id="${r.p.id}">${eqPos(r.p,xi)}<span class="eqn"><b>${esc(eqNom(r.p,16))}</b><small>${eqSub(r.p)}</small></span>${cols.map(([c])=>eqCel(r,c,c===k)).join('')}</div>`;
const eqCab=(cols,k,up,act,ini)=>`<div class="eqr eqh" role="row"><button class="${k===ini?'on':''}" data-act="${act}" data-v="${ini}">${ini==='pos'?'Por posición':'Jugador'}</button>${cols.map(([c,l])=>`<button class="${k===c?'on':''}" data-act="${act}" data-v="${c}" aria-label="Ordenar por ${l}${k===c?(up?', de menor a mayor':', de mayor a menor'):''}">${l}</button>`).join('')}</div>`;
const eqOrd=(rows,k,up)=>rows.sort((a,b)=>{const x=eqVal(a,k),y=eqVal(b,k);return (typeof x==='string'?x.localeCompare(y,'es'):x-y)*(up?1:-1)||b.p.ovr-a.p.ovr;});
const eqSeg=(o,v,act)=>`<div class="seg eqv" role="group" aria-label="Columnas">${Object.keys(o).map(k=>`<button class="${v===k?'on':''}" aria-pressed="${v===k}" data-act="${act}" data-v="${k}">${o[k][0]}</button>`).join('')}</div>`;
function eqPlantilla(){
  const F=eqF(),V=EQ_VI[F.v],cols=V[1],k=F.k==='pos'||cols.some(c=>c[0]===F.k)?F.k:'pos',xi=new Set(lineup(S.user).xi.map(x=>x.p.id));
  const rows=teamStatsRows(false).filter(r=>UI.f.sq==='ALL'||r.p.pos===UI.f.sq),fila=r=>eqFila(r,cols,k,xi.has(r.p.id));
  const cuerpo=k==='pos'?Object.keys(EQ_ORD).map(g=>{const l=rows.filter(r=>r.p.pos===g).sort((a,b)=>xi.has(b.p.id)-xi.has(a.p.id)||b.p.ovr-a.p.ovr);return l.length?`<div class="eqg"><span>${EQ_LIN[g]}</span><small>${l.length}, media ${Math.round(l.reduce((s,r)=>s+r.p.ovr,0)/l.length)}</small></div>${l.map(fila).join('')}`:'';}).join(''):eqOrd(rows,k,F.up).map(fila).join('');
  return eqSeg(EQ_VI,F.v,'eqv')+`<div class="eqt" role="table" aria-label="Plantilla" style="--n:${cols.length};--w:${F.v==='con'?'56px':'44px'}">${eqCab(cols,k,F.up,'eqk','pos')}${cuerpo||'<div class="empty">No tienes jugadores en esa posición.</div>'}</div><p class="eqp">Los de etiqueta rellena <span class="pos xi MID">MC</span> son titulares.</p>`;
}
function eqStats(){
  const F=eqF(),cols=EQ_ST[F.st][1],key=UI.f.stKey||'pj',k=cols.some(c=>c[0]===key)?key:'pj',pos=UI.f.stPos||'ALL';
  const rows=eqOrd(teamStatsRows(!!UI.f.stTotal).filter(r=>pos==='ALL'||r.p.pos===pos),k,false);
  return eqSeg(EQ_ST,F.st,'eqs')+`<div class="eqt" role="table" aria-label="Estadísticas" style="--n:5;--w:38px">${eqCab(cols,k,false,'stsort','-').replace(/<button class="" data-act="stsort" data-v="-">Jugador<\/button>/,'<button class="" tabindex="-1">Jugador</button>')}${rows.map(r=>eqFila(r,cols,k)).join('')}</div>`;
}
function eqContratos(){
  const F=eqF(),all=userClub().players.map(i=>({p:S.players[i]})),ya=all.filter(r=>r.p.ce<=expY(r.p)).sort((a,b)=>b.p.ovr-a.p.ovr),res=eqOrd(all.filter(r=>r.p.ce>expY(r.p)),F.ck,F.cup),cols=EQ_VI.con[1];
  return `${ya.length?`<div class="eqt"><div class="eqg"><span>Terminan esta temporada</span><small>${ya.length}</small></div>${ya.map(({p})=>`<div class="eqx">${posTag(p.pos,p)}<span class="eqn" data-act="player" data-id="${p.id}"><b>${esc(eqNom(p,18))}</b><small>Nivel ${p.ovr}, ${p.age} años</small><small>${EUR(p.w)}/sem, vale ${EUR(valueOf(p))}</small></span><button class="btn pri" data-act="renew" data-id="${p.id}">Renovar</button></div>`).join('')}</div>`:''}
   ${res.length?`<div class="eqt" role="table" aria-label="Contratos" style="--n:3;--w:56px"><div class="eqg"><span>Con contrato</span><small>${res.length}</small></div>${eqCab(cols,F.ck,F.cup,'eqc','n')}${res.map(r=>eqFila(r,cols,F.ck,false,'renew')).join('')}</div><p class="eqp">Toca a un jugador para renovarlo.</p>`:''}`;
}
vTeam=(f=>function(){
  let h=f.apply(this,arguments);const t=UI.sub.team;
  /* Tabla/Tarjetas sube al encabezado y los filtros ocupan el ancho */
  if(t==='squad'){let sw='';h=h.replace(/<div class="seg"><button class="[^"]*" data-act="cards"[^]*?<\/div>/,m=>{sw=m;return '';}).replace(/<span class="sub">Salarios [^<]*<\/span>/,()=>sw).replace('<div class="row spread" style="margin-bottom:10px"><div class="seg"','<div style="margin-bottom:10px"><div class="seg eqv"');}
  if(t==='stats')h=h.replace('<div class="seg" role="group" aria-label="Posición" style','<div class="seg eqv" role="group" aria-label="Posición" style');
  if(t==='squad'){const k=UI.f.cards?'<div class="fcs">':'<div class="scroll"><table><tr><th>Pos</th>';h=h.replace(k,()=>planFranja()+k);}
  if(t==='squad'&&!UI.f.cards)return h.replace(/<div class="scroll"><table><tr><th>Pos<\/th>[^]*?<\/table><\/div>/,()=>eqPlantilla()).replace(/<p class="sub" style="margin-bottom:0">Toca un jugador[^<]*<\/p>/,'');
  if(t==='stats')return h.replace(/<div class="scroll"><table class="tstab">[^]*?<\/table><\/div>/,()=>eqStats());
  if(t==='contracts')return h.replace(/<div class="scroll"><table><tr><th>Jugador<\/th>[^]*?<\/table><\/div>/,()=>eqContratos());
  return h;
})(vTeam);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act="eqv"],[data-act="eqk"],[data-act="eqs"],[data-act="eqc"]');if(!b||!S)return;
  const F=eqF(),v=b.dataset.v,a=b.dataset.act,sube=['age','ce','n','pos'];
  if(a==='eqv')F.v=v;else if(a==='eqs')F.st=v;
  else if(a==='eqk'){F.up=F.k===v?!F.up:sube.includes(v);F.k=v;}
  else{F.cup=F.ck===v?!F.cup:sube.includes(v);F.ck=v;}
  e.stopImmediatePropagation();e.preventDefault();render();
},true);
