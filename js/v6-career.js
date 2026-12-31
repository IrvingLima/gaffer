"use strict";
/* ================= carrera: postulaciones a cualquier club o selección, ofertas y vacantes ================= */
const sameLang=(a,b)=>NICKLANG[a]===NICKLANG[b];
/* 0..1: lo que pesa la reputación frente a la del club, el país y cómo le va al actual entrenador */
function seasonForm(c){
  const lg=S.leagues[c.lg];if(!lg||lg.rd<6)return 0;
  return (posOf(c.id)-expectedRank(c))/lg.ids.length; /* positivo = va peor de lo esperado */
}
const underPressure=c=>!!c.mg&&seasonForm(c)>0.22;
function jobChance(c){
  const m=S.mgr,cur=userClub(),home=m.cc||(cur&&cur.cc);
  let d=m.rep-c.rep+7;
  if(c.cc!==home)d-=sameLang(c.cc,home)?2:6;
  if((m.hist||[]).some(h=>h.cc===c.cc))d+=3;
  d+=Math.min(6,(m.titles||0)*1.5);
  let p=1/(1+Math.exp(-d/4.5));
  if(c.mg)p*=underPressure(c)?0.8:0.45; /* con entrenador en el cargo hay que convencer más a la directiva */
  return clamp(p,0.01,0.97);
}
const chanceLabel=p=>p>=0.7?['Muy probable','good']:p>=0.45?['Posible','info']:p>=0.2?['Difícil','warn']:['Casi imposible','bad'];
const pendingApps=()=>(S.apps||[]).filter(a=>!a.done);
applyFor=function(cid){
  S.apps=S.apps||[];
  if(cid===S.user||pendingApps().some(a=>a.cid===cid))return false;
  if(pendingApps().length>=5){toast('Máximo 5 candidaturas a la vez.');return false;}
  S.apps.push({cid,t:S.t,due:S.t+ri(5,12),done:false});
  inbox({ty:'info',title:'Candidatura enviada',body:`Has presentado tu candidatura a ${clubName(cid)}. Responderán en 1–2 semanas.`});return true;
};
const jobMsg=(c,title,body)=>inbox({ty:'jobOffer',title,body,cid:c.id,exp:S.t+14,ch:[{k:'accept',l:'Aceptar el puesto'},{k:'reject',l:'Rechazar'}]});
function resolveApps(){
  if(!S.mgr)return;
  pendingApps().forEach(a=>{
    if(S.t<(a.due||a.t+7))return;a.done=true;const c=S.clubs[a.cid];if(!c||c.id===S.user)return;
    if(Math.random()<jobChance(c))jobMsg(c,`${c.name} acepta tu candidatura`,`La directiva de ${c.name} (${S.leagues[c.lg].nm}, ${LG_BY_CC[c.cc].nm}) te ofrece el banquillo. Presupuesto ${EUR(c.budget)}.`);
    else{const why=c.rep>S.mgr.rep+8?'buscan un entrenador con más prestigio':c.mg&&!underPressure(c)?'mantienen a su entrenador actual':'se han decidido por otro candidato';
      inbox({ty:'info',title:`${c.name} rechaza tu candidatura`,body:`La respuesta: ${why}.`});}
  });
  if(S.apps.length>30)S.apps=S.apps.filter(a=>!a.done).concat(S.apps.filter(a=>a.done).slice(-10));
}
/* ofertas: solo de clubes acordes a tu reputación y a cómo te ha ido */
jobOffersSeason=function(sum){
  const rep=S.mgr.rep,cur=userClub(),home=S.mgr.cc,u=sum&&sum.user;
  const good=u&&(u.champion||u.rankOk),bonus=u&&u.champion?6:good?2:-3;
  if(cur&&u&&!good)return; /* tras un mal año nadie llama a quien ya tiene equipo */
  const fit=c=>(!cur||c.id!==cur.id)&&c.rep<=rep+bonus&&c.rep>=rep-(cur?6:22)&&(!c.mg||underPressure(c))&&(c.cc===home||sameLang(c.cc,home)||rep>=50);
  let cand=S.clubs.filter(fit);
  if(!cur&&cand.length<2)cand=S.clubs.filter(c=>c.rep<=rep&&(c.cc===home||sameLang(c.cc,home)));
  const n=cur?(u&&u.champion?2:Math.random()<0.6?1:0):ri(2,3),w=c=>c.rep+(c.cc===home?14:sameLang(c.cc,home)?7:0)+Math.random()*10;
  cand.map(c=>[c,w(c)]).sort((a,b)=>b[1]-a[1]).slice(0,n).forEach(([c])=>jobMsg(c,`Oferta de ${c.name}`,`${c.name} (${S.leagues[c.lg].nm}, ${LG_BY_CC[c.cc].nm}) quiere contratarte${u&&u.champion?' tras tu título':''}. Presupuesto ${EUR(c.budget)}.`));
};
/* selecciones */
const ntNeed=cc=>Math.round(26+NAT[cc].yq*30);
const ntChance=cc=>clamp(1/(1+Math.exp(-((S.mgr.rep-ntNeed(cc))+(cc===S.mgr.cc?5:0))/5)),0.01,0.95);
function ntApply(cc){
  S.ntApps=S.ntApps||[];
  if(S.nt||S.ntApps.some(a=>a.cc===cc&&!a.done))return false;
  S.ntApps.push({cc,due:S.t+ri(7,14),done:false});return true;
}
const ntMsg=(cc,body)=>inbox({ty:'ntjob',title:`La selección de ${NAT[cc].nm} te quiere`,body,exp:S.t+30,ch:[{k:'accept',l:'Aceptar el cargo'},{k:'decline',l:'Rechazar'}],cc});
function resolveNtApps(){
  (S.ntApps||[]).forEach(a=>{if(a.done||S.t<a.due||!S.mgr)return;a.done=true;
    if(!S.nt&&Math.random()<ntChance(a.cc))ntMsg(a.cc,'Tu candidatura ha convencido a la federación. Dirigirás la selección a la vez que tu club.');
    else inbox({ty:'info',title:`${NAT[a.cc].nm} elige a otro seleccionador`,body:'Con más reputación tendrás más opciones.'});});
}
ntOfferWeek=function(){
  const c=userClub();if(!c||S.nt||!S.mgr)return;
  if(S.ntDecl&&S.t-S.ntDecl<240)return;
  if(S.mgr.rep<ntNeed(c.cc)-12||Math.random()>0.07||S.inbox.some(m=>m.ty==='ntjob'&&!m.done))return;
  ntMsg(c.cc,`Tu trabajo (reputación ${Math.round(S.mgr.rep)}) llama la atención de la federación. Jugarás los parones y los torneos sin dejar tu club.`);
};
/* ---------- pantalla de empleos ---------- */
UI.job={tab:'vac',cc:'',tier:1,q:''};
function jobRows(list){
  if(!list.length)return '<div class="empty">No hay clubes con este filtro.</div>';
  const ap=pendingApps();
  return `<div class="scroll"><table><tr><th>Club</th><th>Situación</th><th class="n">Rep.</th><th>Opciones</th><th></th></tr>${list.map(x=>{const [l,k]=chanceLabel(jobChance(x)),sent=ap.some(a=>a.cid===x.id);
    return `<tr><td>${clubTag(x.id,22)}<div class="sub">${LG_BY_CC[x.cc].nm} · ${S.leagues[x.lg].nm} · ${EUR(x.budget)}</div></td><td class="sub">${!x.mg?'Vacante':underPressure(x)?'En peligro':esc(x.mg.n)}</td><td class="n">${Math.round(x.rep)}</td><td><span class="chip ${k}">${l}</span></td><td class="n"><button class="btn xs pri" data-act="apply" data-id="${x.id}" ${sent?'disabled':''}>${sent?'Enviada':'Postularme'}</button></td></tr>`;}).join('')}</table></div>`;
}
function vJobs(){
  const J=UI.job,m=S.mgr;J.cc=J.cc||m.cc;
  let h=`<div class="panel"><div class="hd"><h2>Empleos</h2><span class="sub">Tu reputación ${Math.round(m.rep)} · ${pendingApps().length}/5 candidaturas</span></div><div class="seg setseg">${[['vac','Vacantes'],['all','Clubes'],['nt','Selecciones']].map(([k,l])=>`<button class="${J.tab===k?'on':''}" data-act="jtab" data-v="${k}">${l}</button>`).join('')}</div>`;
  if(J.tab==='vac')h+=jobRows(S.clubs.filter(x=>x.id!==S.user&&(!x.mg||underPressure(x))).sort((a,b)=>jobChance(b)*40+b.rep-jobChance(a)*40-a.rep).slice(0,40));
  else if(J.tab==='all')h+=`<div class="row" style="gap:8px;margin:10px 0"><select id="j_cc" aria-label="País">${LEAGUES.map(L=>`<option value="${L.cc}" ${J.cc===L.cc?'selected':''}>${L.nm}</option>`).join('')}</select><select id="j_tier" aria-label="División">${[1,2,3,4].map(t=>`<option value="${t}" ${+J.tier===t?'selected':''}>${t}ª división</option>`).join('')}</select></div>`+jobRows(S.clubs.filter(x=>x.id!==S.user&&x.cc===J.cc&&x.tier===+J.tier).sort((a,b)=>b.rep-a.rep));
  else h+=S.nt?`<p class="sub">Ya diriges a ${esc(NAT[S.nt.cc].nm)}.</p>`:`<div class="scroll"><table><tr><th>Selección</th><th>Opciones</th><th></th></tr>${NATS.map(n=>n[0]).sort((a,b)=>NAT[b].yq-NAT[a].yq).slice(0,48).map(cc=>{const [l,k]=chanceLabel(ntChance(cc)),sent=(S.ntApps||[]).some(a=>a.cc===cc&&!a.done);return `<tr><td>${flag(cc,12)} ${esc(NAT[cc].nm)}</td><td><span class="chip ${k}">${l}</span></td><td class="n"><button class="btn xs pri" data-act="ntapply" data-v="${cc}" ${sent?'disabled':''}>${sent?'Enviada':'Postularme'}</button></td></tr>`;}).join('')}</table></div>`;
  return h+'</div>';
}
const _vCareer=vCareer;
vCareer=function(){
  if(UI.sub.career!=='jobs')return _vCareer.apply(this,arguments);
  return subnav('career',[['profile','Perfil'],['achv','Logros'],['locker','Vestuario'],['inbox','Mensajes'],['jobs','Empleos'],['history','Historial']])+vJobs();
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;
  if(b.dataset.act==='jtab'){UI.job.tab=b.dataset.v;render();}
  else if(b.dataset.act==='ntapply'){if(ntApply(b.dataset.v)){toast('Candidatura enviada.');save();}render();}});
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.id==='j_cc'||t.id==='j_tier')){UI.job[t.id==='j_cc'?'cc':'tier']=t.value;render();}});

/* ================= objetivos según país y torneo ================= */
const myCont=()=>Object.values(S.tn||{}).find(T=>T.kind==='cont'&&T.teams&&T.teams.includes(S.user)&&T.champion==null&&T.n>4);
const contStage=T=>{const r=clubRankIn(T);return r<=4?[2,'semifinales']:r<=8?[4,'cuartos de final']:r<=20?[8,'octavos de final']:[0,'la eliminatoria'];};
const clubRankIn=T=>1+T.teams.filter(i=>S.clubs[i].skill>userClub().skill).length;
GOALS.cont={w:x=>myCont()?60:0,t:x=>contStage(myCont())[0]||16,txt:v=>{const T=myCont();return `Llegar a ${v<=2?'semifinales':v<=4?'cuartos de final':v<=8?'octavos de final':'la eliminatoria'}${T?' de la '+T.nm:' internacional'}`;},
  val:x=>S.obj.st.contBest||99,tip:'Rota la plantilla para llegar fresco a las noches internacionales.',max:true,fmt:v=>v>=99?'sin eliminatorias':v+' equipos'};
function trackCont(){
  if(S.user==null||!S.obj||!S.obj.st)return;
  Object.values(S.tn||{}).forEach(T=>{if(T.kind!=='cont')return;T.rounds.forEach(r=>{if(r.ties&&r.ties.some(t=>t.a===S.user||t.b===S.user))S.obj.st.contBest=Math.min(S.obj.st.contBest||99,r.m);});});
}
const _v6Goal=mainGoal;
mainGoal=function(c,lg){
  _v6Goal.apply(this,arguments);
  const L=LG_BY_CC[c.cc];
  if(L.lig&&c.tier===1&&S.obj.rank){const r=Math.min(S.obj.rank,lg.ids.length);
    if(r<=8){S.obj.rtxt=r<=3?'Liguilla entre los 4 primeros y pelear el título':'Clasificar a la Liguilla (top 8)';S.obj.rank=r<=3?4:8;}}
};
/* ================= logros según tu club y país ================= */
const CONT_OF=cc=>REG_CLUB.SA.includes(cc)?['LI','Copa Libertadores']:['MX','US'].includes(cc)?['CC','Copa de Campeones Concacaf']:REG_CLUB.AS.includes(cc)?['AS','Champions de Asia']:REG_CLUB.AF.includes(cc)?['AF','Champions de África']:['CL','Liga de Campeones'];
const ACH_BASE=ACH.slice(),ACH_GENERIC=['ch1','ch3','cup','eur','c4','road','save','star'];
/* logros de club: cada uno lleva la división en la que se ganó, no la que tiene el club hoy */
function clubAch(k,c,tier){
  const lg=S.leagues.find(l=>l.cc===c.cc&&l.tier===tier)||S.leagues[c.lg],nl=lg.nm,cn=LG_BY_CC[c.cc].nm;
  return k==='lg'?{id:`lg:${c.id}:${tier}`,nm:tier===1?`Campeón de ${cn}`:`Campeón de ${nl}`,d:tier===1?`Gana la ${nl} de ${cn} con ${c.name}.`:`Gana la ${nl} de ${cn} con ${c.name}.`,ic:'🏆'}
   :k==='up'?{id:`up:${c.id}:${tier}`,nm:`Ascenso desde ${nl}`,d:`Sube a ${c.name} de ${nl}.`,ic:'⬆️'}
   :k==='sv'?{id:'sv:'+c.id,nm:'Permanencia',d:`Mantén a ${c.name} en la ${nl} de ${cn}.`,ic:'🩹'}:{id:'tp:'+c.id,nm:'Dar la campanada',d:`Termina en la mitad alta de la ${nl} con ${c.name}.`,ic:'📈'};
}
function syncAch(){
  const c=userClub(),m=repInit();if(!m)return;
  const list=ACH_BASE.filter(a=>!ACH_GENERIC.includes(a.id));
  if(c){
    const [cid,cnm]=CONT_OF(c.cc),add=(id,nm,d,ic)=>list.push({id,nm,d,ic}),L=S.leagues[c.lg];
    if(c.tier===1){
      list.push(clubAch('lg',c,1));
      if(c.skill>=L.ids.reduce((s,i)=>s+S.clubs[i].skill,0)/L.ids.length)add('co:'+c.id,cnm,`Gana la ${cnm} con ${c.name}.`,'🌍');else list.push(clubAch('sv',c,1),clubAch('tp',c,1));
    }else{if(!LG_BY_CC[c.cc].closed)list.push(clubAch('up',c,c.tier));list.push(clubAch('lg',c,c.tier));}
    add('cp:'+c.id,CUP_NAMES[c.cc]||'Copa nacional',`Gana la ${CUP_NAMES[c.cc]||'copa'} con ${c.name}.`,'🥇');
    if(c.rival!=null&&S.clubs[c.rival])add('dy:'+c.id,'El clásico es nuestro',`Gana 3 veces a ${S.clubs[c.rival].name}.`,'🔥');
  }
  Object.entries(m.ach||{}).forEach(([id,a])=>{if(!list.some(x=>x.id===id)){const b=ACH_BASE.find(x=>x.id===id);list.push(b||{id,nm:a.nm||id,d:a.d||'',ic:a.ic||'🏅'});}});
  ACH.length=0;ACH.push(...list);
}
function giveClub(id,ctx){const m=repInit(),A=ACH.find(x=>x.id===id);if(!A||m.ach[id])return;achGive(id,ctx);if(m.ach[id])Object.assign(m.ach[id],{nm:A.nm,d:A.d,ic:A.ic});}
/* entrega un logro aunque el club ya haya cambiado de división */
function giveDef(A){const m=repInit();if(!m||m.ach[A.id])return;if(!ACH.some(x=>x.id===A.id))ACH.push(A);giveClub(A.id);}
function checkClubAch(sum){
  const c=userClub(),m=repInit();if(!c||!m)return;syncAch();
  (S.hist.tn||[]).forEach(t=>{if(t.cid!==c.id||t.Y<(m.since||0)||t.mg===0)return;if(t.id==='cup:'+c.cc)giveClub('cp:'+c.id);
    if(t.id===CONT_OF(c.cc)[0])giveDef({id:'co:'+c.id,nm:CONT_OF(c.cc)[1],d:`Gana la ${CONT_OF(c.cc)[1]} con ${c.name}.`,ic:'🌍'});});
  const u=sum&&sum.user,h=m.hist&&m.hist[m.hist.length-1];
  if(u&&h&&h.club===c.name){const t=h.tier||1;if(u.champion)giveDef(clubAch('lg',c,t));if(h.mv==='up')giveDef(clubAch('up',c,t));
    if(t===1){if(h.mv!=='down')giveClub('sv:'+c.id);if(u.pos<=u.n/2)giveClub('tp:'+c.id);}}
}
const _v6AchM=achMatch;achMatch=function(my,op){syncAch();_v6AchM.apply(this,arguments);checkClubAch();};
const _v6AchS=achSeason;achSeason=function(sum){syncAch();_v6AchS.apply(this,arguments);checkClubAch(sum);};
const _v6vA=vAchv;vAchv=function(){syncAch();return _v6vA.apply(this,arguments);};
const _v6Commit=commitUserMatch;
commitUserMatch=function(M){
  const c=userClub(),mine=c&&c.rival!=null&&(M.hid===c.rival||M.aid===c.rival);
  _v6Commit.apply(this,arguments);
  if(mine){const home=M.hid===c.id;if((home?M.hg:M.ag)>(home?M.ag:M.hg)){S.mgr.derby=S.mgr.derby||{};S.mgr.derby[c.id]=(S.mgr.derby[c.id]||0)+1;if(S.mgr.derby[c.id]>=3){syncAch();giveClub('dy:'+c.id);}}}
};

/* ================= torneos internacionales: también desde la primera temporada ================= */
function ensureCalCups(){
  for(const id in CONT){const def=CONT[id];if(!def.cal||!def.q||!Object.keys(def.q).length||(S.tn||{})[id])continue;
    const ys=Object.keys(def.q).map(x=>(S.leagues.find(l=>l.cc===x&&l.tier===1)||{}).Y);
    if(!ys.every(y=>y&&y===ys[0]))continue;
    const first=def.cup?def.cup[0][0]:def.gd&&def.gd[0];if(!first||dayOf(ys[0],first[0],first[1])<=S.t+2)continue;
    createCont(id,S.nextQual,ys[0]);}
}
function tellCont(){
  if(S.user==null)return;
  Object.values(S.tn||{}).forEach(T=>{if(T.kind!=='cont'||!T.teams||!T.teams.includes(S.user)||T.told===S.user||T.champion!=null)return;T.told=S.user;
    const first=T.rounds[0]&&T.rounds[0].dates[0],t0=(T.gdates&&T.gdates[0])||first;
    inbox({ty:'info',title:`Jugarás la ${T.nm}`,body:`${userClub().name} está inscrito.${t0>S.t?' Primer partido hacia el '+fmtD(t0)+'.':''} Lo verás en Liga → Copas.`});});
}
