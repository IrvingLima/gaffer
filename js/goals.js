"use strict";
/* ================= objetivos de la directiva: según el club, su momento y la temporada anterior ================= */

/* lo que pasó la última vez que dirigiste este club */
function lastHere(c){const h=(S.mgr&&S.mgr.hist)||[];for(let i=h.length-1;i>=0;i--)if(h[i].club===c.name&&h[i].pos!=null)return h[i];return null;}

/* el objetivo principal sube o baja con la historia reciente */
function mainGoal(c,lg){
  const n=lg.ids.length,L=LG_BY_CC[c.cc],last=lastHere(c),safe=n-L.ud-1,o=S.obj;
  if(!last)return;
  const set=(rank,txt)=>{o.rank=clamp(rank,1,n);o.rtxt=txt;};
  const top=r=>r===1?'Ganar el título':`Terminar entre los ${r} primeros`;
  if(last.champion&&c.tier===1&&last.mv!=='up')set(2,'Defender el título: acabar entre los 2 primeros');
  else if(last.mv==='up')expectedRank(c)<=n*0.35?set(Math.round(n/2),'Recién ascendidos y con equipo: acabar en la mitad alta'):set(safe,'Consolidarse tras el ascenso: evitar el descenso');
  else if(L.closed&&c.tier>1)return;
  else if(last.mv==='down')set(L.ud,'Volver a subir a la primera oportunidad');
  else if(c.tier>1&&last.pos>L.ud&&last.pos<=L.ud+4)set(L.ud,'El año pasado faltó poco: toca ascender');
  else if(last.pos<=4&&c.tier===1&&o.rank>last.pos){const r=Math.max(2,last.pos);set(r,`Confirmar el ${last.pos}º puesto: ${top(r).toLowerCase()}`);}
  else if(last.pos<o.rank-3&&c.tier===1){const r=Math.max(3,Math.round((o.rank+last.pos)/2));set(r,top(r));}
}

/* catálogo de objetivos secundarios. w = peso (0 = no aplica a este club) */
const GOALS={
  gf:{w:x=>3,t:x=>Math.round(x.m*(1.7-0.8*x.pct)),txt:v=>`Marcar al menos ${v} goles en liga`,val:x=>x.row.gf,tip:'Mentalidad ofensiva y un delantero en forma.'},
  ga:{max:true,w:x=>x.last&&x.last.ga>x.m*1.3?5:2,t:x=>Math.round(x.m*(0.9+0.8*x.pct)),txt:v=>`Encajar como mucho ${v} goles en liga`,val:x=>x.row.ga,tip:'Refuerza la defensa y baja la línea en partidos grandes.'},
  pts:{w:x=>2,t:x=>Math.round(x.m*(2.05-1.05*x.pct)),txt:v=>`Sumar al menos ${v} puntos`,val:x=>x.row.pts,tip:'Los empates fuera también cuentan.'},
  cs:{w:x=>2,t:x=>Math.max(3,Math.round(x.m*(0.3-0.17*x.pct))),txt:v=>`Dejar la portería a cero en ${v} partidos de liga`,val:x=>x.st.cs,tip:'Un buen portero y defensas descansados.'},
  streak:{w:x=>2,t:x=>x.pct<0.3?5:x.pct<0.65?4:3,txt:v=>`Encadenar ${v} victorias seguidas en liga`,val:x=>x.st.best,tip:'Mantén el once cuando la moral esté alta.'},
  home:{max:true,w:x=>2,t:x=>Math.max(1,Math.round(x.m/2*(0.16+0.35*x.pct))),txt:v=>`Perder como mucho ${v} partidos de liga en casa`,val:x=>x.st.homeL,tip:'En casa se puede apretar más.'},
  derby:{w:x=>x.rival?5:0,t:x=>1,txt:(v,x)=>`Ganar al menos ${v} derbi contra ${x.rival}`,val:x=>x.st.derbyW,tip:'La charla del descanso pesa más en los derbis.'},
  scorer:{w:x=>3,t:x=>Math.max(6,Math.round(x.m*(0.42-0.16*x.pct))),txt:v=>`Que un jugador marque ${v} goles`,val:x=>Math.max(0,...x.sq.map(p=>p.g||0)),tip:'Dale continuidad a tu mejor delantero.'},
  assist:{w:x=>2,t:x=>Math.max(4,Math.round(x.m*(0.2-0.07*x.pct))),txt:v=>`Que un jugador dé ${v} asistencias en liga`,val:x=>Math.max(0,...x.sq.map(p=>(p.ls&&p.ls.a)||0)),tip:'Extremos y mediapuntas son quienes más asisten.'},
  u21:{w:x=>x.c.phil==='cantera'?6:x.young>=3?4:x.young>=2?2:0,t:x=>Math.min(4,Math.max(2,x.young-1)),txt:v=>`Dar 12+ partidos a ${v} jugadores de 21 años o menos`,val:x=>x.sq.filter(p=>p.age<=21&&p.ap>=12).length,tip:'Rótalos en copa y en los partidos asequibles.'},
  grow:{w:x=>x.prospects>=4?(x.c.phil==='fichajes'?2:4):0,t:x=>x.c.tier>=3?4:3,txt:v=>`Hacer que ${v} jugadores suban 3 puntos o más`,val:x=>x.sq.filter(p=>x.st.ov0[p.id]!=null&&p.ovr-x.st.ov0[p.id]>=3).length,tip:'Minutos, plan de entrenamiento y buen staff.'},
  rejuv:{max:true,w:x=>x.age>=27?6:0,t:x=>Math.floor((x.age-0.8)*10)/10,txt:v=>`Rejuvenecer la plantilla: edad media de ${v} o menos`,val:x=>x.age,tip:'Vende veteranos y sube canteranos.'},
  sales:{w:x=>x.c.phil==='fichajes'?1:x.poor?6:x.c.tier>=3?3:1,t:x=>Math.max(100000,Math.round(x.value*(x.poor?0.15:0.08)/5e4)*5e4),txt:v=>`Ingresar ${EUR(v)} en ventas`,val:x=>x.st.sales,fmt:EUR,tip:'Pon en venta a quien no cuente.'},
  wages:{max:true,w:x=>x.poor?5:x.tight?3:0,t:x=>Math.round(x.bill*(x.poor?0.92:1)/1000)*1000,txt:v=>`Cerrar el año con salarios de ${EUR(v)}/sem o menos`,val:x=>x.bill,fmt:EUR,tip:'Libera sueldos altos antes de fichar.'},
  signing:{w:x=>!x.poor&&(x.c.phil==='fichajes'?5:x.c.tier<=2?2:1),t:x=>1,txt:(v,x)=>`Fichar un jugador de 24 años o menos que pase a ser titular (12+ partidos)`,val:x=>x.sq.filter(p=>p.since!=null&&p.since>=x.st.t0&&p.age<=24&&!p.h&&p.ap>=12).length,tip:'Mira «Alcanzables ahora» en el Mercado.'}
};

function goalCtx(){
  const c=userClub(),lg=S.leagues[c.lg],n=lg.ids.length,sq=c.players.map(i=>S.players[i]).filter(Boolean),bill=wageBill(c);
  const rv=c.rival!=null?S.clubs[c.rival]:null;
  return {c,lg,sq,bill,m:(n-1)*2,pct:clamp((expectedRank(c)-1)/(n-1),0,1),row:lg.tab[c.id],st:S.obj.st,last:lastHere(c),
    rival:rv&&rv.lg===c.lg?rv.name:null,
    age:sq.length?+(sq.reduce((s,p)=>s+p.age,0)/sq.length).toFixed(1):0,
    young:sq.filter(p=>p.age<=21).length,prospects:sq.filter(p=>p.age<=23&&p.pot-p.ovr>=6).length,
    value:sq.reduce((s,p)=>s+valueOf(p),0),poor:c.budget<bill*8,tight:bill>wageLimit(c)*0.92};
}

/* tres objetivos distintos, evitando los de la temporada pasada */
function pickGoals(){
  const c=userClub();if(!c||!S.obj||c.lg==null)return;
  if(typeof ensureRival==='function')ensureRival();
  S.obj.lg=c.lg;S.obj.st={streak:0,best:0,homeL:0,cs:0,derbyW:0,sales:0,t0:S.t,ov0:Object.fromEntries(c.players.map(i=>[i,S.players[i].ovr]))};
  const x=goalCtx(),prev=S.objPrev||[];
  const pool=Object.keys(GOALS).map(k=>({k,w:+GOALS[k].w(x)||0})).filter(g=>g.w>0&&!prev.includes(g.k));
  const out=[];
  while(out.length<3&&pool.length){
    let r=Math.random()*pool.reduce((s,g)=>s+g.w,0),i=0;
    while(i<pool.length-1&&(r-=pool[i].w)>0)i++;
    const k=pool.splice(i,1)[0].k;out.push({k,v:GOALS[k].t(x)});
    /* nada de pedir dos veces lo mismo con otro nombre */
    const twin={ga:['cs'],cs:['ga'],pts:['streak'],gf:['scorer'],scorer:['gf'],sales:['wages'],wages:['sales'],u21:['grow'],grow:['u21']}[k];
    (twin||[]).forEach(t=>{const j=pool.findIndex(g=>g.k===t);if(j>=0)pool.splice(j,1);});
  }
  S.obj.list=out;S.objPrev=out.map(g=>g.k);
}

/* estado de cada objetivo ahora mismo */
function goalState(){
  const c=userClub();if(!c||!S.obj||!S.obj.list)return [];
  const x=goalCtx();
  return S.obj.list.map(g=>{
    const G=GOALS[g.k],now=G.val(x),ok=G.max?now<=g.v:now>=g.v,f=G.fmt||(v=>v);
    return {k:g.k,txt:G.txt(g.v,x),ok,tip:G.tip,prog:G.max?`Ahora ${f(now)} (tope ${f(g.v)})`:`${f(now)} de ${f(g.v)}`};
  });
}
function goalsHTML(){
  return goalState().map(g=>{
    /* un tope sin partidos jugados todavía no está «cumplido» */
    const done=g.ok&&userClub()&&S.leagues[userClub().lg].tab[S.user].p>0;
    return `<div class="obj"><span class="ck ${done?'ok':''}">${done?ic('check','sm'):''}</span><div><b>${esc(g.txt)}</b><div class="sub">${g.prog} · ${esc(g.tip)}</div></div></div>`;
  }).join('');
}

const _goGen=genObjectives;
genObjectives=function(){
  _goGen.apply(this,arguments);
  const c=userClub();if(!c||c.lg==null)return;
  mainGoal(c,S.leagues[c.lg]);pickGoals();
};

/* balance al cierre: cada secundario cumplido suma confianza, cada fallo resta */
const _goClose=leagueClose;
leagueClose=function(sum,sel){
  const c=userClub(),mine=c&&sel(c.cc)&&S.obj&&S.obj.list&&S.obj.lg===c.lg;
  const done=mine?goalState():null;
  _goClose.apply(this,arguments);
  if(!done)return;
  const hits=done.filter(g=>g.ok).length;
  sum.goals=done;
  c.board=clamp(Math.round(c.board+hits*4-(done.length-hits)*2),0,100);
  if(hits===done.length&&hits)S.mgr.rep=clamp(S.mgr.rep+2,5,98);
};

/* rachas, porterías a cero, casa y derbis se apuntan partido a partido */
const _goCommit=commitUserMatch;
commitUserMatch=function(M){
  const league=!!S.pend,st=S.obj&&S.obj.st;
  _goCommit.apply(this,arguments);
  if(!league||!st)return;
  const home=M.hid===S.user,my=home?M.hg:M.ag,op=home?M.ag:M.hg;
  if(my>op){st.streak++;st.best=Math.max(st.best,st.streak);if(M.derby)st.derbyW++;}else st.streak=0;
  if(op===0)st.cs++;
  if(home&&my<op)st.homeL++;
};
const _goSell=sellPlayer;
sellPlayer=function(pid,fee){
  const r=_goSell.apply(this,arguments);
  if(!r&&S.obj&&S.obj.st)S.obj.st.sales+=fee||0;
  return r;
};
/* partidas empezadas antes de esta versión */
if(typeof render==='function'){
  const _goRender=render;
  render=function(){
    if(S&&S.user!=null&&S.obj&&S.obj.rank&&!S.obj.list&&!S.ch)pickGoals();
    _goRender.apply(this,arguments);
  };
  if(S)render();
}
