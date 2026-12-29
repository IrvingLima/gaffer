"use strict";
/* ================= rumores, charla del descanso, rivalidad y desafíos con semilla (solo lógica) ================= */

/* ---------- rivalidad ---------- */
function ensureRival(){
  const c=userClub();if(!c)return null;
  if(c.rival!=null&&c.rival!==c.id)return S.clubs[c.rival];
  const same=S.clubs.filter(x=>x.id!==c.id&&x.cc===c.cc&&x.city===c.city),pool=same.length?same:S.leagues[c.lg].ids.filter(i=>i!==c.id).map(i=>S.clubs[i]);
  const r=pool.slice().sort((a,b)=>Math.abs(a.skill-c.skill)-Math.abs(b.skill-c.skill)||a.id-b.id)[0];
  if(r)c.rival=r.id;
  return r||null;
}
const derbyRec=id=>((S.derby=S.derby||{})[id]=S.derby[id]||{w:0,d:0,l:0,gf:0,ga:0,unb:0,lost:0});
function derbyResult(M){
  const c=userClub();if(!c||c.rival==null)return;
  const opp=M.hid===c.id?M.aid:M.aid===c.id?M.hid:null;if(opp!==c.rival)return;
  const my=M.hid===c.id?M.hg:M.ag,op=M.hid===c.id?M.ag:M.hg,r=derbyRec(opp),nm=S.clubs[opp].name;
  r.gf+=my;r.ga+=op;
  if(my>op){r.w++;r.unb++;r.lost=0;}else if(my<op){r.l++;r.lost++;r.unb=0;}else{r.d++;r.unb++;r.lost=0;}
  if(my!==op){
    const s=my>op?1:-1;c.board=clamp(c.board+2*s,0,100);
    c.players.forEach(i=>{const p=S.players[i];if(p)p.mo=clamp((p.mo==null?70:p.mo)+3*s,0,100);});
  }
  news(my>op?`¡El derbi es nuestro! ${my}-${op} ante ${nm}.`:my<op?`Derbi perdido: ${my}-${op} ante ${nm}.`:`El derbi con ${nm} acaba en tablas (${my}-${op}).`,'m');
  if(r.unb>=3&&my>=op)news(`${r.unb} derbis seguidos sin perder contra ${nm}.`,'g');
  if(r.lost>=3)news(`${r.lost} derbis perdidos seguidos contra ${nm}: la afición está harta.`,'m');
}

/* ---------- charla del descanso ---------- */
function talkEffect(kind,diff,morale,fit){
  const t={att:0,mid:0,def:0,risk:0},tired=fit<75,k=morale<50?0.5:1;let txt;
  if(kind==='push'){
    if(diff<0){t.att=2.5*k;t.mid=1.5*k;t.def=-1;txt='«¡Vamos a por ellos!» El vestuario sale encendido.';}
    else if(!diff){t.att=1.5*k;t.def=-0.5;txt='«Este partido se gana.» Asienten y se ajustan las botas.';}
    else{t.att=0.5*k;t.def=-1.5;txt='«¿Más todavía, míster? Vamos ganando…»';}
    t.risk=tired?0.004:0.0012;
  }else if(kind==='calm'){
    if(diff>0){t.def=2.5*k;t.mid=1*k;txt='«Cabeza fría. El partido es nuestro.»';}
    else if(!diff){t.mid=1*k;txt='«Sin prisas, ya llegará.» Respiran hondo.';}
    else{t.att=-0.5;t.mid=0.5*k;txt='«¿Calma? ¡Que vamos perdiendo!»';}
  }else if(kind==='press'){t.att=1.5*k;t.mid=2*k;t.def=-0.5;t.risk=tired?0.003:0.0008;txt='«Arriba todos. Que no respiren.»';}
  else{t.def=2.5*k;t.att=-2;txt='«Juntos atrás y salimos a la contra.»';}
  return {t,txt:morale<50?txt+' Con la moral baja, cuesta creérselo.':txt};
}
function teamTalk(M,side,kind){
  const L=side==='h'?M.H:M.A,avg=f=>L.xi.reduce((s,x)=>s+f(x.p),0)/L.xi.length;
  const e=talkEffect(kind,side==='h'?M.hg-M.ag:M.ag-M.hg,avg(p=>p.mo==null?70:p.mo),avg(p=>p.fit));
  M.mod[side].talk=e.t;M.recalc();return e.txt;
}

/* ---------- rumores ---------- */
const rumState=()=>(S.rum=S.rum||{list:[],seen:{}});
function rumorCandidates(){
  const c=userClub(),own=c.players.map(i=>S.players[i]).filter(p=>p&&!p.nb&&!p.lo),out=[];
  const add=(kind,pid,cid,txt,w)=>out.push({kind,pid,cid,txt,w,key:pid!=null?'p'+pid:'coach'});
  const buyer=p=>{const v=valueOf(p),l=S.clubs.filter(b=>b.id!==c.id&&b.players.length<27&&b.skill>=c.skill-8&&b.budget>=v&&winInfo(b.cc,S.t));return l.length?pick(l):null;};
  const free=own.filter(p=>!lockDays(p)&&!(p.src==='free'&&S.t-(p.since||0)<365));
  free.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,5).forEach(p=>{const b=buyer(p);if(b)add('interest',p.id,b.id,`${b.name} sigue de cerca a tu ${({GK:'portero',DEF:'defensa',MID:'medio',FWD:'delantero'})[p.pos]} ${p.name}.`,3);});
  free.filter(p=>(p.mo==null?70:p.mo)<45).forEach(p=>{const b=buyer(p);if(b)add('unhappy',p.id,b.id,`${p.name} quiere salir; ${b.name} está atento.`,4);});
  own.filter(p=>p.ce<=expY(p)&&!p.pre).forEach(p=>add('contract',p.id,null,`${p.name} acaba contrato y podría marcharse libre.`,2));
  (S.short||[]).forEach(id=>{const p=S.players[id];if(!p||p.club===c.id)return;const b=buyer(p);if(b&&b.id!==p.club)add('target',id,b.id,`${b.name} también quiere a ${p.name}, de tu lista corta.`,2);});
  if(S.mgr.rep>=40){const l=S.clubs.filter(b=>b.id!==c.id&&b.rep>c.rep&&b.rep<=c.rep+20);if(l.length){const b=pick(l);add('coach',null,b.id,`Se habla de ${S.mgr.name} para el banquillo de ${b.name}.`,1);}}
  return out;
}
function rumorOffer(r){
  const c=userClub(),p=S.players[r.pid],b=S.clubs[r.cid];
  if(!p||p.club!==c.id||!winOpen(c.cc,S.t)||!winOpen(b.cc,S.t)||lockDays(p)||S.inbox.some(m=>m.ty==='offer'&&!m.done&&m.pid===p.id))return false;
  const v=valueOf(p),fee=Math.round(Math.min(resaleCap(p),b.budget,v*rnd(1,1.15))/1000)*1000;if(fee<v*0.75)return false;
  const max=Math.max(fee,Math.round(Math.min(resaleCap(p),fee*1.12)/1000)*1000);
  inbox({ty:'offer',title:`Oferta por ${p.name}`,body:`${b.name} confirma el rumor: ofrece ${EXACT(fee)} por ${p.name} (${POSL[p.pos]} ${p.ovr}, ${p.age} años).`,pid:p.id,cid:b.id,fee,max,exp:S.t+7,soft:!p.tl,
    ch:[{k:'accept',l:'Aceptar'},{k:'counter',l:'Contraofertar'},{k:'reject',l:'Rechazar'}]});
  return true;
}
function rumorTick(){
  const R=rumState(),c=userClub();
  R.list.forEach(r=>{
    if(r.res)return;const p=r.pid!=null?S.players[r.pid]:null;
    if((r.kind==='interest'||r.kind==='unhappy')&&S.t>=r.due&&r.try){r.try=false;if(Math.random()<0.6&&rumorOffer(r)){r.res='yes';return;}}
    if((r.kind==='interest'||r.kind==='unhappy'||r.kind==='contract')&&p&&p.club!==c.id)r.res='yes';
    else if(r.kind==='target'&&p&&p.club===r.cid)r.res='yes';
    else if(r.kind==='coach'&&S.inbox.some(m=>m.ty==='jobOffer'&&m.cid===r.cid&&m.t>=r.t))r.res='yes';
    else if(S.t>=r.exp)r.res='no';
  });
  if(dateOf(S.t).getUTCDay()!==1)return;
  /* un mismo jugador no vuelve a sonar en 4 meses, ni tu banquillo en 6 */
  Object.keys(R.seen).forEach(k=>{if(S.t-R.seen[k]>=(k==='coach'?180:120))delete R.seen[k];});
  let n=Math.random()<0.5?(Math.random()<0.15?2:1):0;if(!n)return;
  const cand=rumorCandidates().filter(x=>R.seen[x.key]==null);
  while(n--&&cand.length){
    let k=Math.random()*cand.reduce((s,x)=>s+x.w,0),i=0;while(i<cand.length-1&&(k-=cand[i].w)>0)i++;
    const x=cand.splice(i,1)[0];R.seen[x.key]=S.t;
    R.list.unshift({t:S.t,kind:x.kind,pid:x.pid,cid:x.cid,txt:x.txt,res:null,try:true,due:S.t+ri(7,20),exp:S.t+(x.kind==='contract'?330:45)});
    R.list.length=Math.min(R.list.length,30);
    inbox({ty:'info',title:{interest:'Rumor: siguen a tu jugador',unhappy:'Rumor: quiere salir',contract:'Rumor: contrato por vencer',target:'Rumor: competencia por un objetivo',coach:'Rumor sobre ti'}[x.kind],body:x.txt,pid:x.pid});
  }
}

/* ---------- desafíos con semilla ---------- */
const RETOS={S:{nm:'Salvación',goal:'Sal de la zona de descenso en 10 jornadas.'},A:{nm:'Ascenso sin dinero',goal:'Asciende empezando sin presupuesto de fichajes.'},C:{nm:'Copa joven',goal:'Gana la copa nacional. Cada joven de 21 años o menos que juegue suma puntos.'}};
const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const retoCode=(type,seed)=>type+'-'+(seed>>>0).toString(36).toUpperCase();
function parseReto(code){
  const m=/^([SAC])-?([0-9A-Z]{1,6})$/.exec(String(code||'').trim().toUpperCase());
  return m?{type:m[1],seed:parseInt(m[2],36)>>>0,code:m[1]+'-'+m[2]}:null;
}
const dailyReto=d=>{const h=hsh('gaffer:'+(d||new Date().toISOString().slice(0,10)));return retoCode('SAC'[h%3],h);};
/* crea el mundo y la carrera con azar sembrado: el mismo código da el mismo club y las mismas plantillas */
function buildReto(code,slot){
  const q=parseReto(code);if(!q)return false;
  const rand=Math.random;Math.random=seeded(q.seed);
  try{
    genWorld();S.slot=slot;S.mres=[];
    const L=pick(LEAGUES),tier=q.type==='A'?2:1,lg=S.leagues.find(l=>l.cc===L.cc&&l.tier===tier),ids=lg.ids.slice().sort((a,b)=>S.clubs[a].skill-S.clubs[b].skill);
    const cid=q.type==='S'?ids[ri(0,2)]:q.type==='C'?ids[ids.length-ri(3,8)]:pick(ids);
    startCareer(cid,'Retador',q.type==='A'?{budget:0}:{});
    S.ch={type:q.type,code:q.code,cid,Y:seasonKey(),done:false};
    ensureRival();
  }finally{Math.random=rand;}
  return true;
}
function retoScores(){try{return JSON.parse(localStorage.getItem('gaffer.retos'))||{};}catch(e){return {};}}
function retoEnd(ok,score,why){
  const ch=S.ch;ch.done=true;ch.ok=ok;ch.score=Math.round(score);
  const all=retoScores(),old=all[ch.code];
  if(!old||ch.score>old.score){all[ch.code]={score:ch.score,ok};try{localStorage.setItem('gaffer.retos',JSON.stringify(all));}catch(e){}}
  inbox({ty:'info',title:ok?'Desafío superado':'Desafío fallido',body:`${RETOS[ch.type].nm} (${ch.code}): ${why} Puntuación: ${ch.score}.`});
  news(`Desafío ${ok?'superado':'fallido'}: ${ch.score} puntos.`,'g');
}
function checkReto(){
  const ch=S&&S.ch;if(!ch||ch.done)return;
  const c=userClub();if(!c||c.id!==ch.cid)return retoEnd(false,0,'Has dejado el club.');
  const lg=S.leagues[c.lg],T=lg.tab[c.id],pos=posOf(c.id),n=lg.ids.length,k=LG_BY_CC[c.cc].ud,over=seasonKey()!==ch.Y;
  if(ch.type==='S'){
    if(lg.rd>=10){const ok=pos<=n-k;retoEnd(ok,T.pts*10+(ok?1000+(n-pos)*50:0),`vas ${pos}º tras 10 jornadas.`);}
  }else if(ch.type==='A'){
    if(lg.rd>=lg.sched.length){const ok=pos<=k;retoEnd(ok,T.pts*10+(n-pos)*20+(ok?1000:0),`terminas ${pos}º.`);}
    else if(over)retoEnd(false,0,'Se acabó la temporada.');
  }else{
    const cup=S.tn['cup:'+c.cc];
    if(cup&&cup.champion===c.id){const young=c.players.filter(i=>{const p=S.players[i];return p&&p.age<=21&&p.ap>0;}).length;retoEnd(true,1000+young*100,`campeón con ${young} jóvenes.`);}
    else if(cup&&(cup.champion!=null||cup.out[c.id]!=null))retoEnd(false,0,'Eliminado de la copa.');
    else if(over)retoEnd(false,0,'Se acabó la temporada.');
  }
}

/* ---------- enganches ---------- */
const _nwDay=dayTick;
dayTick=function(){_nwDay.apply(this,arguments);if(S.user!=null&&S.mgr){ensureRival();rumorTick();checkReto();}};
const _nwCommit=commitUserMatch;
commitUserMatch=function(M){const had=!!S.pend;_nwCommit.apply(this,arguments);if(had){derbyResult(M);checkReto();}};
const _nwTourn=commitTournMatch;
commitTournMatch=function(M){const had=!!S.pend;_nwTourn.apply(this,arguments);if(had){derbyResult(M);checkReto();}};
const _nwMatch=newMatch;
newMatch=function(hid,aid,detail){
  const M=_nwMatch.apply(this,arguments),u=S.user!=null?S.clubs[S.user]:null;
  M.derby=!!u&&u.rival!=null&&((hid===u.id&&aid===u.rival)||(aid===u.id&&hid===u.rival));
  return M;
};
