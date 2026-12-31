"use strict";
/* ================= staff, instalaciones, ojeo y arreglos de negociación ================= */
/* ---------- staff: el nivel disponible depende de la división y del prestigio ---------- */
const staffBase=c=>clamp(Math.round([12,10,8,6][c.tier-1]+clamp((c.rep-[62,28,14,7][c.tier-1])/8,-1,4)),4,17);
const staffCap=c=>[20,16,13,11][c.tier-1];
refreshStaffMarket=function(){
  const roles=['asst','fit','tech','gk','youth','phys','anal','scout','scout','scout','youth','fit','tech','asst','phys','gk','anal','scout'];
  const c=userClub(),base=c?staffBase(c):8,cap=c?staffCap(c):12;
  S.staff.market=roles.map((r,i)=>genStaff(r,clamp(Math.round(base+1+gauss()*1.8+(i<7&&Math.random()<0.2?2:0)),3,cap)));
  S.staff.market.sort((a,b)=>b.ab-a.ab);
};
function raiseStaff(){
  const c=userClub();if(!c||!S.staff)return;
  S.staff.hired.forEach(s=>{const min=staffBase(c)-1;if(s.ab<min){const d=min-s.ab;s.ab=min;if(s.ja){s.ja=clamp(s.ja+d,1,20);s.jp=clamp(s.jp+d,1,20);}}});
}
const _v6Init=initClubForUser;
initClubForUser=function(){_v6Init.apply(this,arguments);raiseStaff();initFac(true);};
const trainCost=s=>Math.round(s.w*(8+s.ab)/1000)*1000;
function trainStaff(id){
  const s=S.staff.hired.find(x=>x.id===id),c=userClub();if(!s)return 'No disponible.';
  if(s.trained===userYear())return 'Ya hizo un curso esta temporada.';
  if(s.ab>=staffCap(c))return `En ${c.tier}ª división el tope es ${staffCap(c)}.`;
  if(fondos(c)<trainCost(s))return 'El club no tiene dinero para el curso.';
  pagar(c,trainCost(s));s.ab++;if(s.ja){s.ja=Math.min(20,s.ja+1);s.jp=Math.min(20,s.jp+1);}s.trained=userYear();s.w=Math.round(s.w*1.07/10)*10;return null;
}
/* efecto real del nivel, en números */
function staffFx(s){
  const a=s.ab,sg=v=>(v>=0?'+':'')+v;
  return {asst:`${sg((a*0.3).toFixed(1))} de nivel en ataque y medio`,gk:`${sg((a*0.35).toFixed(1))} de nivel del portero`,fit:`${Math.round(a*3)} % menos riesgo de lesión · recuperación +${(a*0.6).toFixed(0)}`,
    tech:`${sg(Math.round((a-10)*5))} % de progreso del primer equipo`,phys:`${Math.round(a*4)} % menos semanas de baja`,youth:`${sg(Math.round(a*2))} % de desarrollo en cantera`,
    anal:`Informe del rival ${a>=16?'preciso':a>=11?'fiable':'con margen de error'}`,scout:`Informes ${a>=15?'muy precisos':a>=10?'fiables':'imprecisos'}`}[s.role];
}
const _v6Card=staffCard;
staffCard=function(s,mode){
  const h=_v6Card(s,mode),fx=`<div class="sub"><b>Efecto:</b> ${staffFx(s)}</div>`;
  const tr=mode==='own'?`<div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn xs" data-act="strain" data-id="${s.id}" ${s.trained===userYear()||s.ab>=staffCap(userClub())?'disabled':''}>Curso +1 (${EUR(trainCost(s))})</button></div>`:'';
  return h.replace('<div class="row spread"><span class="sub">',fx+'<div class="row spread"><span class="sub">').replace(/<\/div>$/,tr+'</div>');
};
/* ---------- instalaciones ---------- */
const FAC={
  train:{nm:'Ciudad deportiva',ic:'tactics',ef:l=>`${fxPct(facD(l)*10)} de progreso de la plantilla`},
  medical:{nm:'Centro médico',ic:'plus',ef:l=>`${fxPct(-facD(l)*10)} de semanas de baja · recuperación ${fxPct(facRec(facD(l)),'')}`},
  stadium:{nm:'Estadio',ic:'shield',ef:l=>`${userClub().cap.toLocaleString('es')} asientos (+12 % por nivel)`},
  comm:{nm:'Área comercial',ic:'chart',ef:l=>`+${EUR(commIncome(l))}/sem extra`},
  data:{nm:'Red de ojeo y datos',ic:'eye',ef:l=>`${fxPct(facD(l)*15)} de velocidad de ojeo`}};
const fxPct=(v,u)=>v===0?'nivel normal':(v>0?'+':'')+v+(u===''?'':' %');
function initFac(reset){
  const c=userClub();if(!c)return;
  if(S.fac&&S.fac.cid===c.id&&!reset)return;
  const base=clamp([3,2,2,1][c.tier-1]+(c.tier===1&&c.skill>=80?1:0),1,4);
  S.fac={cid:c.id};Object.keys(FAC).forEach(k=>{S.fac[k]={l:base,s:base,end:0};});
}
/* lo normal depende de la división: un club de cuarta con instalaciones de cuarta no parte con desventaja */
const FAC_NORMA=[3,2,2,1],facN=k=>{const c=userClub();return c&&S.fac&&S.fac.cid===c.id&&S.fac[k]?S.fac[k].l-FAC_NORMA[c.tier-1]:0;},facD=l=>l-FAC_NORMA[userClub().tier-1];
/* recuperación semanal: mejorar suma 2 por nivel; quedarse atrás resta 1, nunca más de 2 */
const facRec=n=>n>0?n*2:Math.max(-2,n);
const facL=k=>S.fac&&S.fac.cid===S.user&&S.fac[k]?S.fac[k].l:3;
const commIncome=l=>{const c=userClub();return Math.round(c.sp*0.07*(l-S.fac.comm.s)/100)*100;};
const facCost=(k,l)=>Math.round(Math.max(150000,wageBill(userClub())*[8,14,24,40][l-1]*(k==='stadium'?1.8:1))/1e4)*1e4;
const facWeeks=(k,l)=>(k==='stadium'?14:6)+l*4;
const facUpkeep=()=>{if(!S.fac||S.fac.cid!==S.user)return 0;const c=userClub();return Object.keys(FAC).reduce((t,k)=>t+Math.round(wageBill(c)*0.006*Math.max(0,S.fac[k].l-S.fac[k].s)),0);};
function facUpgrade(k){
  initFac();const f=S.fac[k],c=userClub();
  if(f.end)return 'Ya está en obras.';if(f.l>=5)return 'Nivel máximo.';
  if(Object.keys(FAC).filter(x=>S.fac[x].end).length>=2)return 'Máximo dos obras a la vez.';
  if(c.board<35)return 'La directiva no autoriza obras con tan poca confianza.';
  const cost=facCost(k,f.l);if(fondos(c)<cost)return 'El club no puede pagar la obra ('+EUR(cost)+').';
  pagar(c,cost);f.end=S.t+facWeeks(k,f.l)*7;news(`Comienzan las obras: ${FAC[k].nm}.`,'n');return null;
}
function facTick(){
  if(!S.fac||S.fac.cid!==S.user)return;const c=userClub();
  Object.keys(FAC).forEach(k=>{const f=S.fac[k];if(!f.end||S.t<f.end)return;f.end=0;f.l++;
    if(k==='stadium'){c.cap=Math.round(c.cap*1.12/100)*100;}
    inbox({ty:'info',title:`Obra terminada: ${FAC[k].nm}`,body:`Nivel ${f.l}. ${FAC[k].ef(f.l)}.`});});
}
function vFac(){
  initFac();const c=userClub();
  return `<div class="panel"><div class="hd"><h2>Instalaciones</h2><span class="sub">Presupuesto ${EUR(c.budget)} · mantenimiento extra ${EUR(facUpkeep())}/sem</span></div><div class="cards">${Object.entries(FAC).map(([k,F])=>{const f=S.fac[k];
    return `<div class="msg"><div class="row spread nw"><div class="row nw" style="gap:10px">${ic(F.ic,'lg')}<b>${F.nm}</b></div><span class="chip acc">Nivel ${f.l}/5</span></div><div class="wbar" style="margin:8px 0"><i style="width:${f.l*20}%"></i></div><div class="sub">Ahora: ${F.ef(f.l)}</div>
    ${f.end?`<div class="why">En obras: faltan ${Math.ceil((f.end-S.t)/7)} semanas.</div>`:f.l>=5?'<div class="sub">Al máximo.</div>':`<div class="row spread" style="margin-top:6px"><span class="sub">${facWeeks(k,f.l)} semanas</span><button class="btn sm pri" data-act="facup" data-v="${k}">Mejorar (${EUR(facCost(k,f.l))})</button></div>`}</div>`;}).join('')}
    <div class="msg"><div class="row spread"><b>Academia juvenil</b><span class="chip acc">Nivel ${S.ac.lvl}/5</span></div><div class="sub">Se mejora en Cantera.</div></div></div></div>`;
}
const _v6Club=vClub;
vClub=function(){
  const tabs=[['staff','Staff'],['fac','Instalaciones'],['finance','Finanzas'],['identity','Identidad']];
  if(UI.sub.club==='fac')return subnav('club',tabs)+vFac();
  let h=_v6Club.apply(this,arguments);
  h=h.replace(subnav('club',[['staff','Staff'],['finance','Finanzas'],['identity','Identidad']]),subnav('club',tabs));
  return UI.sub.club==='identity'?h+crestPanel():h;
};
/* ---------- ojeo: regiones, posición concreta, nivel mínimo y ficha con puntos fuertes ---------- */
const regionNats=r=>NATS.filter(n=>n[2]===r).map(n=>n[0]).sort((a,b)=>NAT[b].yq-NAT[a].yq).slice(0,8);
const _v6Set=setMission;
setMission=function(sid,cfg){
  _v6Set.apply(this,arguments);const m=S.scout.miss[sid];
  m.sp=cfg.sp||'ALL';m.minOvr=cfg.minOvr||0;m.region=cfg.region||'';
  if(m.region){m.list=regionNats(m.region);if(m.list.length)m.nat=m.list[0];}
};
SC_TESTS.sp=(p,m)=>!m.sp||m.sp==='ALL'||p.sp===m.sp||(p.alt||[]).includes(m.sp);
SC_TESTS.ovr=(p,m)=>!m.minOvr||p.ovr>=m.minOvr;
Object.assign(SC_NAMES,{sp:'posición concreta',ovr:'nivel mínimo'});
const _v6Scout=scoutWeek;
scoutWeek=function(){
  Object.values(S.scout.miss||{}).forEach(m=>{if(m.region&&m.list&&!m.follow)m.nat=m.list[m.wk%m.list.length];});
  _v6Scout.apply(this,arguments);
};
const _v6Raise=raiseK;
raiseK=function(p,s,inc){return _v6Raise(p,s,inc*(1+facN('data')*0.15));};
const _v6Mis=mMission;
mMission=function(){
  const M=UI.mis||{},sel=(id,label,opts,cur)=>`<div class="field"><label for="${id}">${label}</label><select id="${id}">${opts.map(([v,l])=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${l}</option>`).join('')}</select></div>`;
  const extra=sel('ms_reg','Recorrer una región entera',[['','No, solo la nación elegida']].concat(Object.entries(REGIONS)),M.region||'')
    +sel('ms_sp','Posición concreta',[['ALL','Cualquiera']].concat(Object.keys(SPL).map(k=>[k,SPL[k]+' · '+SPN[k]])),M.sp||'ALL')
    +sel('ms_min','Nivel actual mínimo',[[0,'Cualquiera'],[60,'60+'],[70,'70+'],[75,'75+'],[80,'80+']],M.minOvr||0);
  return _v6Mis.apply(this,arguments).replace('<div class="field"><label>Edad máxima',extra+'<div class="field"><label>Edad máxima');
};
const _v6Sync=syncMis;
syncMis=function(){_v6Sync();const g=id=>document.getElementById(id);if(g('ms_reg'))UI.mis.region=g('ms_reg').value;if(g('ms_sp'))UI.mis.sp=g('ms_sp').value;if(g('ms_min'))UI.mis.minOvr=+g('ms_min').value;};
const _v6SCard=scoutCard;
scoutCard=function(pid){
  const h=_v6SCard(pid),p=S.players[pid];if(!h||!p||!p.a||(S.know[pid]||0)<50)return h;
  const names=ATTL[p.pos==='GK'?'gk':'out'],r=names.map((n,i)=>[n,p.a[i]]).sort((a,b)=>b[1]-a[1]);
  return h.replace('<div class="sc-know">',`<p class="sub">Fuerte en <b>${r[0][0]}, ${r[1][0]}</b> · flojo en ${r[r.length-1][0]} · ${traitOf(p)}</p><div class="sc-know">`);
};
/* ---------- negociación ---------- */
/* el precio sugerido nunca queda por debajo de lo que el club pide: ofrecerlo cierra el acuerdo */
estFee=function(p){
  if(p.where==='free')return 0;
  const n=S.neg&&S.neg[p.id],mult=n&&!n.dead?n.askMult:(S.memo&&S.memo[p.id]&&S.t-S.memo[p.id].t<400?1.05:1);
  return Math.ceil(askOf(p).fee*mult*(1+Math.abs(estNoise(p)))/1000)*1000;
};
const _v6Get=negGet;
negGet=function(pid){
  const n=S.neg&&S.neg[pid],p=S.players[pid];
  if(n&&p&&p.club!==S.user){
    const old=S.t-(n.touch!=null?n.touch:n.t0)>45;
    if((n.stage==='done'&&!p.pre)||(!n.dead&&old)||(n.pre&&!p.pre&&!canPrecontract(p)))delete S.neg[pid];
  }
  return _v6Get(pid);
};
const _v6NC=negClub;
negClub=function(pid){const r=_v6NC.apply(this,arguments);if(S.neg&&S.neg[pid])S.neg[pid].touch=S.t;return r;};
const _v6NP=negPlayer;
negPlayer=function(pid,t){
  const p=S.players[pid],n=negGet(pid);n.touch=S.t;
  if(!n.pre&&p.where!=='free'){const closed=negClosedReason(p);if(closed)return {state:'closed',msg:closed,counters:[]};}
  return _v6NP.apply(this,arguments);
};
/* al pasar al contrato, la propuesta inicial es una que el agente firma */
const _v6MO=mOffer;
mOffer=function(pid){
  const p=S.players[pid],n=negGet(pid),O=UI.offer;
  if(n.stage==='player'&&O.seeded!==pid){const A=agentTerms(p,n);O.seeded=pid;O.sign=A.minSign;O.wage=A.wage(A.minSign,O.years);}
  return _v6MO.apply(this,arguments);
};
/* ---------- semana y carga ---------- */
const _v6Day=dayTick;
dayTick=function(){
  _v6Day.apply(this,arguments);
  if(S.user!=null){facTick();trackCont();tellCont();}
  resolveApps();resolveNtApps();
};
function v6Migrate(){
  if(!S||!S.clubs)return;
  applyRealNames();
  if(S.tn&&S.nextQual)ensureCalCups();
  if(S.user!=null&&!S.v6&&S.staff){initFac();raiseStaff();refreshStaffMarket();S.v6=1;}
}
const _v6World=genWorld;
genWorld=function(){const w=_v6World.apply(this,arguments);S.v6=1;applyRealNames();ensureCalCups();return w;};
const _v6Ident=applyIdentity;
applyIdentity=function(){_v6Ident.apply(this,arguments);v6Migrate();};
crestInit();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;
  if(b.dataset.act==='strain'){const err=trainStaff(+b.dataset.id);toast(err||'Curso completado: +1 nivel.');save();render();}
  else if(b.dataset.act==='facup'){const k=b.dataset.v;ask(`¿Mejorar ${FAC[k].nm}? Cuesta ${EUR(facCost(k,S.fac[k].l))}.`,()=>{const err=facUpgrade(k);toast(err||'Obras en marcha.');save();},'Mejorar');}
});
