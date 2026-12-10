"use strict";
/* ================= reputacion del manager, rueda de prensa, capitan/vestuario y logros (v4.57) =================
   Se engancha a las funciones existentes sin tocarlas: commitUserMatch, commitTournMatch, leagueClose,
   moraleWeek, takeJob, dayTick y respond. Se carga el ultimo (despues de ui-season.js). */

/* ---------- 1. reputacion del manager: rangos, ventajas y registro ---------- */
const REP_RANKS=[
  {at:0,nm:'Aspirante',perk:'Sin ventajas: tienes que demostrar tu valía.',trust:0},
  {at:20,nm:'Entrenador de ascenso',perk:'Las directivas te dan 2 puntos extra de confianza al llegar.',trust:2},
  {at:32,nm:'Promesa del banquillo',perk:'Confianza inicial +4 y ofertas de clubes algo mayores.',trust:4},
  {at:45,nm:'Técnico consolidado',perk:'Confianza inicial +6. Las selecciones empiezan a fijarse en ti.',trust:6},
  {at:58,nm:'Estratega reconocido',perk:'Confianza inicial +8. Posibles ofertas de selección.',trust:8},
  {at:72,nm:'Entrenador de élite',perk:'Confianza inicial +10. Los grandes clubes te buscan.',trust:10},
  {at:86,nm:'Leyenda del banquillo',perk:'Confianza inicial +12. Puedes elegir casi cualquier proyecto.',trust:12}];
const repIdx=r=>{let k=0;REP_RANKS.forEach((x,i)=>{if(r>=x.at)k=i;});return k;};
function repInit(){
  const m=S&&S.mgr;if(!m)return null;
  if(!m.ach)m.ach={};if(!m.rlog)m.rlog=[];if(!m.str)m.str={w:0,u:0};
  if(m.rk==null)m.rk=repIdx(m.rep);
  return m;
}
function repLog(d,why){
  const m=repInit();if(!m||!why)return;
  m.rlog.unshift({Y:S.Y,t:S.t,d:Math.round(d*10)/10,why});if(m.rlog.length>25)m.rlog.length=25;
}
/* detecta subida o bajada de rango y la anuncia */
function repSync(){
  const m=repInit();if(!m)return;
  const k=repIdx(m.rep);
  if(k!==m.rk){
    const up=k>m.rk;m.rk=k;
    const R=REP_RANKS[k];
    news(up?`${m.name} asciende a «${R.nm}» en el escalafón de entrenadores.`:`${m.name} baja a «${R.nm}» en el escalafón.`,'j');
    inbox({ty:'info',title:up?`Nuevo rango: ${R.nm}`:`Rango perdido: ${R.nm}`,body:up?`Tu reputación sube a ${Math.round(m.rep)}. ${R.perk}`:`Tu reputación baja a ${Math.round(m.rep)}. Los resultados vuelven a ponerte a prueba.`});
  }
}
/* ventaja real del rango: confianza inicial al llegar a un club */
const _takeJob=takeJob;
takeJob=function(cid){
  _takeJob(cid);
  const m=repInit(),c=userClub();if(!m||!c)return;
  const t=REP_RANKS[repIdx(m.rep)].trust;if(t){c.board=clamp(c.board+t,0,100);}
  m.str={w:0,u:0};S.cap=null;repSync();save();
};

/* ---------- 2. rueda de prensa ---------- */
MSG_TYPES.press=['Rueda de prensa','gold'];
DECISIONS.push('press');
const PRESS_TONES={
  hum:{l:'Humilde: «Respeto al rival, vamos paso a paso»'},
  amb:{l:'Ambicioso: «Vamos a por los tres puntos»'},
  pol:{l:'Polémico: «Nadie nos va a callar»'},
  non:{l:'Sin declaraciones'}};
function pressImportance(nm){
  const c=userClub();if(!c)return null;
  const opp=S.clubs[nm.h===c.id?nm.a:nm.h];if(!opp)return null;
  if(c.rival===opp.id)return {why:`Derbi contra ${opp.name}. La ciudad entera lo espera.`,w:2};
  if(nm.kind!=='league')return {why:`${nm.label} contra ${opp.name}. Un partido a vida o muerte.`,w:2};
  const lg=leagueOf(c.id),n=lg.ids.length,pm=posOf(c.id),po=posOf(opp.id),left=lg.sched.length-lg.rd;
  if(lg.rd>=4&&pm<=3&&po<=3)return {why:`Cara a cara por el título contra ${opp.name} (${po}º).`,w:2};
  if(lg.rd>=4&&pm>n-4&&po>n-4)return {why:`Partido de la permanencia contra ${opp.name}.`,w:2};
  if(left<=2)return {why:`Recta final de la liga contra ${opp.name}.`,w:1};
  return null;
}
function pressCheck(){
  if(!S||S.user==null||S.pend)return;
  const nm=nextUserMatch();if(!nm)return;
  const d=nm.t-S.t;if(d<1||d>2)return;
  const key=nm.t+'|'+nm.h+'|'+nm.a;
  if(S.pressKey===key)return;
  const imp=pressImportance(nm);if(!imp)return;
  S.pressKey=key;
  inbox({ty:'press',title:'Rueda de prensa antes del partido',body:imp.why+' Los periodistas esperan tus palabras. Lo que digas pesará en el vestuario, la directiva y la afición.',exp:nm.t,pmt:key,
    ch:[{k:'hum',l:PRESS_TONES.hum.l},{k:'amb',l:PRESS_TONES.amb.l},{k:'pol',l:PRESS_TONES.pol.l},{k:'non',l:PRESS_TONES.non.l}]});
}
function squadMood(c,d){
  c.players.map(i=>S.players[i]).filter(Boolean).forEach(p=>{if(p.mo==null)p.mo=70;p.mo=clamp(Math.round((p.mo+d)*10)/10,0,100);});
}
function pressRespond(m,key){
  const c=userClub();m.done=true;
  S.press={tone:key,t:S.t,pmt:m.pmt};
  if(key==='hum'){squadMood(c,1);c.board=clamp(c.board+0.5,0,100);}
  else if(key==='amb'){squadMood(c,1.5);}
  else if(key==='pol'){squadMood(c,3);}
  save();
  return key==='hum'?'Mensaje de calma: el vestuario respira y la prensa te respeta. Sin riesgo.':
    key==='amb'?'Subes la presión. Si ganas, serás el héroe; si pierdes, tocará dar explicaciones.':
    key==='pol'?'Declaraciones explosivas. El vestuario se crece y el partido se vuelve una apuesta de todo o nada.':'Sales sin declarar. Nada cambia.';
}
const _respond=respond;
respond=function(id,key){
  const m=S.inbox.find(x=>x.id===id);
  if(m&&!m.done&&m.ty==='press')return pressRespond(m,key);
  return _respond(id,key);
};
/* resultado del partido para la rueda de prensa */
function pressResolve(win,lose){
  const P=S.press;if(!P||S.t-P.t>3){S.press=null;return;}
  const c=userClub(),m=repInit();S.press=null;if(!c)return;
  const T=P.tone;let msg=null;
  if(T==='amb'){
    if(win){c.board=clamp(c.board+2,0,100);m.rep=clamp(m.rep+0.3,5,98);msg='Cumpliste lo que prometiste: la afición te adora (+2 confianza, +0,3 reputación).';repLog(0.3,'Cumpliste tu promesa en rueda de prensa');}
    else if(lose){c.board=clamp(c.board-2,0,100);m.rep=clamp(m.rep-0.3,5,98);squadMood(c,-1);msg='Prometiste ganar y perdiste: la prensa te señala (-2 confianza, -0,3 reputación).';repLog(-0.3,'Prometiste ganar y perdiste');}
  }else if(T==='pol'){
    if(win){c.board=clamp(c.board+1,0,100);m.rep=clamp(m.rep+0.6,5,98);squadMood(c,1);msg='La apuesta salió bien: tu carácter es noticia en todo el país (+0,6 reputación).';repLog(0.6,'Declaraciones polémicas y victoria');}
    else if(lose){c.board=clamp(c.board-2,0,100);m.rep=clamp(m.rep-0.5,5,98);squadMood(c,-3);msg='Hablaste de más y perdiste. El vestuario se hunde y la directiva no está contenta (-2 confianza, -0,5 reputación).';repLog(-0.5,'Declaraciones polémicas y derrota');}
  }else if(T==='hum'){if(lose){c.board=clamp(c.board+0.5,0,100);msg='Tu discurso sereno amortigua la derrota.';}}
  if(msg){inbox({ty:'info',title:'Tras la rueda de prensa',body:msg});news(msg,'n');}
  c.board=Math.round(c.board*10)/10;repSync();
}

/* ---------- 3. capitan y vestuario ---------- */
const capScore=p=>{
  const t=traitOf(p);
  return p.ovr*0.35+Math.min(12,Math.max(0,p.age-22)*1.2)+(t==='Líder'?14:t==='Profesional'?7:t==='Disciplinado'?4:t==='Irregular'?-4:t==='Perezoso'?-8:0)+((p.mo==null?70:p.mo)-70)*0.12+Math.min(8,(p.ap||0)/6);
};
function capCandidates(){
  const c=userClub();if(!c)return [];
  return c.players.map(i=>S.players[i]).filter(p=>p&&p.where==='first'&&!(p.lo)).sort((a,b)=>capScore(b)-capScore(a)).slice(0,8);
}
const capWhy=p=>{const t=traitOf(p),w=[];if(t==='Líder'||t==='Profesional'||t==='Disciplinado')w.push(t);if(p.age>=28)w.push('veterano');if((p.mo==null?70:p.mo)>=75)w.push('moral alta');if(p.ap>=60)w.push('mucha experiencia');return w.join(' · ')||'sin galones';};
function coreIds(){
  const c=userClub();if(!c)return [];
  return c.players.map(i=>S.players[i]).filter(p=>p&&p.where==='first'&&p.age>=28).sort((a,b)=>(b.ap||0)-(a.ap||0)).slice(0,4).map(p=>p.id);
}
function setCaptain(pid){
  const p=S.players[pid];if(!p||p.club!==S.user)return 'Ese jugador no está en tu plantilla.';
  S.cap=pid;
  const t=traitOf(p);
  news(`${p.name} es el nuevo capitán.`,'n');
  if(t==='Perezoso'||t==='Irregular')inbox({ty:'info',title:'Capitán discutible',body:`${p.name} es ${t.toLowerCase()}: parte del vestuario duda de su liderazgo.`});
  return null;
}
const _moraleWeek=moraleWeek;
moraleWeek=function(){
  _moraleWeek();
  const c=userClub();if(!c||!repInit())return;
  const pl=c.players.map(i=>S.players[i]).filter(p=>p&&p.where==='first');
  /* capitan: contagia su moral al vestuario */
  if(S.cap!=null){
    const cp=S.players[S.cap];
    if(!cp||cp.club!==S.user||cp.where!=='first'){
      if(cp)news(`${cp.name} ya no es capitán.`,'n');
      S.cap=null;squadMood(c,-1);
      inbox({ty:'info',title:'Sin capitán',body:'Tu capitán ya no está en el primer equipo. El vestuario echa en falta un líder: elige uno en Carrera → Vestuario.'});
    }else{
      const mo=cp.mo==null?70:cp.mo,lead=traitOf(cp)==='Líder'?2:1,d=mo>=70?0.25*lead:mo<40?-0.3:0;
      if(d)pl.forEach(p=>{if(p.id!==cp.id){if(p.mo==null)p.mo=70;p.mo=clamp(Math.round((p.mo+d)*10)/10,0,100);}});
    }
  }
  /* veteranos con peso: si se va uno de los de siempre, el resto lo nota */
  const core=S.core||[],now=coreIds();
  const gone=core.filter(id=>{const p=S.players[id];return !p||p.club!==S.user;});
  if(gone.length&&S.core&&S.core.length){
    const names=gone.map(id=>S.players[id]?S.players[id].name:'un veterano').join(', ');
    pl.forEach(p=>{if(p.mo==null)p.mo=70;const veteran=core.includes(p.id);p.mo=clamp(Math.round((p.mo-(veteran?3:0.8))*10)/10,0,100);});
    news(`Malestar en el vestuario por la salida de ${names}.`,'n');
    inbox({ty:'info',title:'Vestuario tocado',body:`La salida de ${names} ha sentado mal entre los veteranos. Algunos jugadores bajan de moral unas semanas.`});
  }
  S.core=now;
  if(S.cap==null&&!S.capNag&&pl.length>=11){S.capNag=true;inbox({ty:'info',title:'Elige capitán',body:'Tu equipo no tiene capitán. El brazalete da liderazgo al vestuario: elígelo en Carrera → Vestuario.'});}
};

/* ---------- 4. logros ---------- */
const ACH=[
  {id:'win1',nm:'Primera victoria',d:'Gana tu primer partido como entrenador.',ic:'⚽'},
  {id:'w5',nm:'Racha de cinco',d:'Encadena 5 victorias seguidas.',ic:'🔥'},
  {id:'w10',nm:'Imparable',d:'Encadena 10 victorias seguidas.',ic:'🚀'},
  {id:'u10',nm:'Muro defensivo',d:'10 partidos seguidos sin perder.',ic:'🧱'},
  {id:'u15',nm:'Invicto',d:'15 partidos seguidos sin perder.',ic:'🛡️'},
  {id:'gol4',nm:'Goleada histórica',d:'Gana por 4 goles de diferencia o más.',ic:'💥'},
  {id:'ch1',nm:'Campeón de liga',d:'Gana una liga de 1ª división.',ic:'🏆'},
  {id:'ch3',nm:'Dinastía',d:'Gana 3 ligas de 1ª división.',ic:'👑'},
  {id:'cup',nm:'Rey de copas',d:'Gana un torneo de copa.',ic:'🥇'},
  {id:'eur',nm:'Noche europea',d:'Gana una competición continental.',ic:'🌍'},
  {id:'up1',nm:'Ascenso',d:'Asciende de división.',ic:'⬆️'},
  {id:'up2',nm:'Doble salto',d:'Asciende dos temporadas seguidas.',ic:'⏫'},
  {id:'c4',nm:'Cuarta división campeona',d:'Gana la liga de una 4ª división.',ic:'🌱'},
  {id:'road',nm:'Carretera a la gloria',d:'Llega a 1ª división tras haber dirigido en 4ª.',ic:'🛣️'},
  {id:'save',nm:'Milagro de la permanencia',d:'Cumple un objetivo de permanencia en la zona baja.',ic:'🩹'},
  {id:'youth',nm:'Cantera de oro',d:'Ten 5 canteranos en tu primer equipo a la vez.',ic:'🌟'},
  {id:'star',nm:'Una estrella en casa',d:'Ten en plantilla a un jugador de nivel 85 o más.',ic:'💎'},
  {id:'abroad',nm:'Mánager del mundo',d:'Dirige en dos países distintos.',ic:'✈️'},
  {id:'s5',nm:'Cinco temporadas',d:'Completa 5 temporadas como entrenador.',ic:'📅'},
  {id:'s10',nm:'Una década',d:'Completa 10 temporadas como entrenador.',ic:'🕰️'},
  {id:'rep58',nm:'Estratega reconocido',d:'Alcanza reputación 58.',ic:'📈'},
  {id:'rep86',nm:'Leyenda del banquillo',d:'Alcanza reputación 86.',ic:'🌠'},
  {id:'cap',nm:'Brazalete',d:'Elige a tu primer capitán.',ic:'🎖️'},
  {id:'press',nm:'Maestro de la prensa',d:'Cumple tu promesa en 3 ruedas de prensa.',ic:'🎤'}];
function achGive(id,ctx){
  const m=repInit();if(!m||m.ach[id])return;
  const A=ACH.find(x=>x.id===id);if(!A)return;
  const c=userClub();
  m.ach[id]={t:S.t,Y:S.Y,club:c?c.name:'',txt:ctx||''};
  news(`Logro desbloqueado: ${A.nm}.`,'g');
  inbox({ty:'info',title:`Logro: ${A.nm}`,body:`${A.d}${ctx?' '+ctx:''}`});
  (S.celebrate=S.celebrate||[]).push({champ:false,nm:A.nm,txt:'Logro desbloqueado: '+A.d});
}
/* tras cada partido */
function achMatch(my,op){
  const m=repInit(),c=userClub();if(!m||!c)return;
  if(my>op)m.str.w++;else m.str.w=0;
  if(my>=op)m.str.u++;else m.str.u=0;
  if(my>op)achGive('win1');
  if(m.str.w>=5)achGive('w5');if(m.str.w>=10)achGive('w10');
  if(m.str.u>=10)achGive('u10');if(m.str.u>=15)achGive('u15');
  if(my-op>=4)achGive('gol4');
  const first=c.players.map(i=>S.players[i]).filter(p=>p&&p.where==='first');
  if(first.filter(p=>p.h).length>=5)achGive('youth');
  if(first.some(p=>p.ovr>=85))achGive('star');
  if(S.cap!=null)achGive('cap');
  if(m.rep>=58)achGive('rep58');if(m.rep>=86)achGive('rep86');
  if((m.pressOk||0)>=3)achGive('press');
}
/* tras cerrar la temporada de liga */
function achSeason(sum){
  const m=repInit();if(!m||!sum||!sum.user)return;
  const h=m.hist,last=h[h.length-1],c=userClub();if(!last)return;
  if(last.champion&&last.tier===1){achGive('ch1');if(m.titles>=3)achGive('ch3');}
  if(last.champion&&last.tier===4)achGive('c4');
  if(last.mv==='up'){achGive('up1');const prev=h[h.length-2];if(prev&&prev.mv==='up')achGive('up2');}
  if(c&&c.tier===1&&h.some(x=>x.tier===4))achGive('road');
  if(sum.user.rankOk&&S.obj&&S.obj.rank&&S.obj.rank>=sum.user.n-3&&last.tier!==undefined)achGive('save');
  if(new Set(h.map(x=>x.cc)).size>=2)achGive('abroad');
  if(h.length>=5)achGive('s5');if(h.length>=10)achGive('s10');
  (sum.tn||[]).forEach(t=>{if(!t.champ)return;
    if(/champions|europa|conference|libertadores|sudamericana|concacaf|continental/i.test(t.nm))achGive('eur');else achGive('cup');});
  if(m.rep>=58)achGive('rep58');if(m.rep>=86)achGive('rep86');
}

/* ---------- enganches ---------- */
const _commitUserMatch=commitUserMatch;
commitUserMatch=function(M){
  const m=repInit(),mine=S.user;
  _commitUserMatch(M);
  if(!m||mine==null)return;
  const home=M.hid===mine,my=home?M.hg:M.ag,op=home?M.ag:M.hg,rival=S.clubs[home?M.aid:M.hid],c=userClub();
  if(c&&rival){
    const d=my>op?(rival.rep>c.rep+10?0.35:0.15):my<op?-0.1:0;
    if(d){m.rep=clamp(m.rep+d,5,98);}
  }
  if(S.press&&S.press.tone==='amb'&&my>op||S.press&&S.press.tone==='pol'&&my>op)m.pressOk=(m.pressOk||0)+1;
  pressResolve(my>op,my<op);
  achMatch(my,op);repSync();
};
const _commitTournMatch=commitTournMatch;
commitTournMatch=function(M){
  const mine=S.user;
  _commitTournMatch(M);
  if(mine==null||!repInit())return;
  const home=M.hid===mine,my=home?M.hg:M.ag,op=home?M.ag:M.hg;
  if(S.press&&S.press.tone!=='non'){if(my>op&&(S.press.tone==='amb'||S.press.tone==='pol'))S.mgr.pressOk=(S.mgr.pressOk||0)+1;pressResolve(my>op,my<op);}
  achMatch(my,op);repSync();
};
const _leagueClose=leagueClose;
leagueClose=function(sum,sel){
  const m=repInit(),before=m?m.rep:0;
  _leagueClose(sum,sel);
  if(!m||!sum||!sum.user)return;
  const u=sum.user,d=m.rep-before;
  if(Math.abs(d)>=0.1)repLog(d,`${u.pos}º en ${u.lg}${u.champion?' · campeón':''}${u.rankOk?'':' · objetivo fallado'}`);
  achSeason(sum);repSync();
};
const _dayTick=dayTick;
dayTick=function(){_dayTick();try{pressCheck();}catch(_){}};
