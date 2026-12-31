"use strict";
/* ================= progreso por rendimiento, estadísticas de liga, economía del club y ofertas ================= */

/* ---------- estadísticas de cada liga y progreso por rendimiento (misma regla para todos los clubes) ---------- */
const PERF_BASE=7.5,PERF_CAP=3;
/* lo que aporta un titular corriente por partido: solo rendir por encima de eso hace subir */
const PERF_EXP={GK:0.28,DEF:0.35,MID:0.42,FWD:0.55};
const newLs=()=>({pj:0,g:0,a:0,cs:0,yc:0,rc:0});
/* puntos que cuesta subir un nivel: menos a los jóvenes, más cuanto más alto es el jugador */
const perfNeed=p=>PERF_BASE*(p.age<=21?0.75:p.age<=23?0.85:p.age<=27?1:p.age<=30?1.35:2.4)*(1+Math.max(0,p.ovr-78)*0.035);
function matchBook(M,league){
  [[M.H,M.hid,true,M.hg,M.ag],[M.A,M.aid,false,M.ag,M.hg]].forEach(([L,cid,home,my,op])=>{
    const c=S.clubs[cid];if(!c||!L)return;
    if(!c.firstT)c.firstT=S.t;c.lastT=S.t;
    L.xi.forEach(x=>{
      const p=x.p;if(!p||p.id<0)return;
      let g=0,a=0;M.goals.forEach(q=>{if(q.home===home){if(q.pid===p.id)g++;if(q.ast===p.id)a++;}});
      const cs=op===0&&(x.slot==='GK'||x.slot==='DEF');
      if(league){const s=p.ls||(p.ls=newLs());s.pj++;s.g+=g;s.a+=a;if(cs&&x.slot==='GK')s.cs++;
        (M.cards||[]).forEach(k=>{if(k.pid===p.id&&k.home===home){if(k.red)s.rc++;else s.yc++;}});}
      p.pf=(p.pf||0)+0.12+g*1+a*0.6+(cs?0.35:0)+(my>op?0.22:0)-(PERF_EXP[x.slot]||0.45);
      const need=perfNeed(p);
      /* una temporada muy floja de un veterano le resta nivel */
      if(p.pf<=-need&&p.age>=26&&(p.sd||0)<2){p.pf+=need;p.sd=(p.sd||0)+1;p.ovr=Math.max(38,p.ovr-1);if(cid===S.user)p._why='Baja por su rendimiento en las últimas semanas.';}
      else if(p.pf<-need)p.pf=-need;
      /* el rendimiento puede llevar a un jugador algo por encima de su techo, pero solo dos puntos en su carrera */
      if(p.pf>=need&&p.age<=33&&(p.sg||0)<PERF_CAP&&p.ovr<97&&(p.ovr<p.pot||((p.over||0)<2&&p.ovr<85))){
        if(p.ovr>=p.pot)p.over=(p.over||0)+1;
        p.pf-=need;p.sg=(p.sg||0)+1;p.ovr++;p.pot=Math.max(p.pot,p.ovr);
        const k=ri(0,5);p.a[k]=clamp(p.a[k]+1,18,98);
        if(cid===S.user){p._why=`Sube por su rendimiento: ${g?g+' gol'+(g>1?'es':'')+' en el último partido y ':''}gran temporada.`;news(`${p.name} sube a ${p.ovr} por su rendimiento.`,'y');}
      }
    });
  });
}
/* al cerrar la temporada las cifras de liga vuelven a cero */
const _closeStats=closeStats;
closeStats=function(p){_closeStats(p);
  /* la temporada que acaba sigue contando en el mercado siguiente */
  if(p.ls&&p.ls.pj)p.prev={...p.ls,sg:p.sg||0};else delete p.prev;
  delete p.ls;p.pf=(p.pf||0)*0.5;p.sg=0;p.sd=0;};

/* ---------- economía de tu club ---------- */
const weeklyCosts=c=>wageBill(c)+(S.staff&&S.staff.hired?S.staff.hired.reduce((s,x)=>s+x.w,0):0)+(S.ac?academyCost():0);
/* taquilla media por semana (un partido en casa cada dos semanas) */
const gateWeek=c=>Math.round(attendance(c)*c.price*0.5);
/* reparte los ingresos objetivo entre televisión y patrocinio */
function setUserIncome(c){
  const fixed=Math.max(c.incRef*0.3,c.incRef-gateWeek(c));
  c.tv=Math.round(fixed*0.55);c.sp=Math.round(fixed*0.45)+(S.spAdd||0);
}
function initEconomy(c){
  /* sueldos del cuerpo técnico proporcionados a la masa salarial */
  const W=wageBill(c),st=S.staff.hired.reduce((s,x)=>s+x.w,0);
  if(st>W*0.09){const f=W*0.07/st;S.staff.hired.concat(S.staff.market||[]).forEach(x=>{x.w=Math.max(120,Math.round(x.w*f/10)*10);});}
  c.incRef=Math.round(weeklyCosts(c)*1.14);S.eco=1;setUserIncome(c);
}
/* prima por resultado en partidos oficiales */
function matchBonus(M){
  const c=userClub();if(!c||!c.incRef||(M.hid!==c.id&&M.aid!==c.id))return;
  const my=M.hid===c.id?M.hg:M.ag,op=M.hid===c.id?M.ag:M.hg,v=Math.round(c.incRef*(my>op?0.12:my===op?0.04:0)/100)*100;
  if(v>0){c.caja=(c.caja||0)+v;S.ledger.unshift({t:S.t,k:'bonus',v,txt:my>op?'Prima por victoria':'Prima por empate'});S.ledger.length=Math.min(S.ledger.length,80);}
}
/* nuevo curso: ingresos según cómo te fue y dotación para fichar */
function seasonEconomy(c,sum){
  if(!c||!c.incRef)return;
  const u=sum.user||{},up=1.03+(u.champion?0.08:0)+(u.rankOk?0.05:-0.02)+(sum.tn&&sum.tn.some(x=>x.champ)?0.04:0);
  c.incRef=Math.round(Math.max(c.incRef*up,weeklyCosts(c)*1.05));setUserIncome(c);
  /* la directiva reparte: dotación por categoría y resultados, más una parte de lo que hay en caja */
  const caja=c.caja||0,big=c.tier===1?(c.rep>=85?.1:c.rep>=70?.06:.03):0,base=c.incRef*52*(0.06+big+(u.champion?0.07:0)+(u.rankOk?0.05:-0.02))*dif().budget,de=caja>0?caja*0.5:caja*0.6;
  /* si sobró mucho del año pasado, la directiva pone menos: nunca te quita lo ahorrado */
  const sobra=c.budget/Math.max(1,base),fr=sobra<1.5?1:sobra<3?.5:.15;
  const grant=Math.max(0,Math.round((base*fr+de*(fr<1?Math.max(.4,fr):1))/1e4)*1e4);c.budget+=grant;c.caja=Math.round(caja>0?caja*0.5:Math.min(0,caja+base*0.6));sum.grant=grant;
  (S.finH=S.finH||[]).push({l:sum.label,grant,caja,valor:squadValue(c),pos:u.pos||null});if(S.finH.length>12)S.finH.shift();
  inbox({ty:'info',title:'Presupuesto de la nueva temporada',body:`La directiva te da ${EXACT(grant)} para fichajes${caja>0?`, con ${EXACT(Math.round(de*(fr<1?Math.max(.4,fr):1)))} salidos de la caja del club`:caja<0?', recortado por las pérdidas del curso pasado':''}${fr<1&&grant>0?'. Es menos de lo normal porque aún tienes mucho sin gastar':''}. Ingresos fijos: ${EXACT(c.tv+c.sp)} por semana.`});
}
/* como en los juegos del género: dinero de fichajes ⇄ margen salarial (1 €/semana equivale a 52 € de fichajes) */
const WAGE_RATE=52;
function shiftFunds(deltaWeek){
  const c=userClub();if(!c||!deltaWeek)return null;
  const d=dif().wage,lim=wageLimit(c),bill=wageBill(c);
  if(deltaWeek>0){const cost=deltaWeek*WAGE_RATE;if(c.budget<cost)return 'No tienes presupuesto suficiente para ampliar tanto los salarios.';c.budget-=cost;c.wageCap=Math.ceil((lim+deltaWeek)/d);}
  else{const down=Math.min(-deltaWeek,Math.max(0,lim-bill));if(down<=0)return 'No hay margen salarial libre que convertir.';c.budget+=down*WAGE_RATE;c.wageCap=Math.ceil((lim-down)/d);}
  save();return null;
}
/* partidas anteriores: se ajusta la economía una sola vez */
const _applyIdentity=applyIdentity;
applyIdentity=function(){_applyIdentity();fillLeagues();const c=userClub();if(c&&S.eco!==1&&S.staff&&S.ac)initEconomy(c);};

/* ---------- ofertas por tus jugadores: llegan solas, sobre todo si rinden ---------- */
/* la temporada con la que te juzgan: la actual, o la anterior mientras la nueva apenas empieza */
const seasonOf=p=>{const s=p.ls;if(s&&s.pj>=10)return {...s,sg:p.sg||0};return p.prev||(s?{...s,sg:p.sg||0}:{...newLs(),sg:p.sg||0});};
const heat=p=>{const s=seasonOf(p);return s.g+s.a*0.6+s.cs*0.4+(s.sg||0)*4;};
/* destacado: buenas cifras por partido, o joven con margen que ya juega */
const OUT_MIN={GK:0.17,DEF:0.2,MID:0.3,FWD:0.4};
function standout(p){
  const s=seasonOf(p);if(!(s.pj>=10))return false;
  const rate=(s.g+s.a*0.7+(p.pos==='GK'||p.pos==='DEF'?s.cs*0.5:0))/s.pj;
  return rate>=OUT_MIN[p.pos]||(p.age<=23&&p.pot-p.ovr>=6)||s.sg>=2;
}
offersForUser=function(){
  const c=userClub();if(!c||!winOpen(c.cc,S.t))return;
  const open=S.inbox.filter(m=>m.ty==='offer'&&!m.done);if(open.length>=3)return;
  const free=c.players.map(i=>S.players[i]).filter(x=>x&&!x.nb&&!x.lo&&!lockDays(x)&&!noOffers(x)&&!(x.src==='free'&&S.t-(x.since||0)<365&&!proven(x))&&!open.some(m=>m.pid===x.id));
  if(!free.length)return;
  const tl=free.filter(x=>x.tl),hot=free.slice().sort((a,b)=>(heat(b)+valueOf(b)/3e6)-(heat(a)+valueOf(a)/3e6)).slice(0,8);
  const form=Math.min(0.08,hot.slice(0,3).reduce((s,p)=>s+heat(p),0)*0.0015);
  /* cada ventana, hasta 2 destacados reciben al menos un interesado en sus primeras semanas */
  const W=winInfo(c.cc,S.t).closes,due=free.filter(x=>x.bidW!==W&&standout(x)).sort((a,b)=>heat(b)+(b.pot-b.ovr)-heat(a)-(a.pot-a.ovr)).slice(0,2);
  const star=due.length&&c.players.filter(i=>S.players[i].bidW===W).length<2&&Math.random()<0.15?due[0]:null;
  if(!star&&Math.random()>(tl.length?0.2:0.04+form*0.5))return;
  const p=star||(tl.length&&Math.random()<0.65?pick(tl):Math.random()<0.7?pick(hot):pick(free));if(!p)return;
  const top=standout(p);if(top)p.bidW=W;
  const v=valueOf(p),boost=p.tl?0:Math.min(0.5,heat(p)*0.008+(top&&p.age<=23?Math.max(0,p.pot-p.ovr)*0.015:0));
  let fee=Math.round(v*rnd(0.95,1.2)*(1+boost)/1000)*1000;
  const others=S.clubs.filter(b=>b.id!==c.id&&winOpen(b.cc,S.t)&&b.players.length<27&&b.skill>=c.skill-12);
  let buyers=others.filter(b=>b.budget>=fee&&b.rep>=c.rep-15);
  if(!buyers.length)buyers=others.filter(b=>b.budget>=v*0.8);
  if(!buyers.length){buyers=others.slice().sort((a,b)=>b.budget-a.budget).slice(0,5);}
  if(!buyers.length)return;
  /* a un destacado lo buscan clubes más grandes que el tuyo donde tenga nivel o recorrido */
  const big=top?buyers.filter(b=>b.rep>c.rep&&b.budget*1.2>=v&&(p.ovr>=clubQ(b)-8||(p.age<=23&&p.pot>=clubQ(b)+3))):[];
  const b=pick(big.length?big:buyers),cap=resaleCap(p);
  /* los clubes grandes pueden financiar una operación algo mayor que su caja */
  fee=Math.min(cap,fee,Math.max(Math.round(v*0.75),Math.round(b.budget*1.2)));fee=Math.max(1000,Math.round(fee/1000)*1000);
  const max=Math.max(fee,Math.min(Math.round(cap*1.08)||Infinity,Math.round(fee*rnd(1.05,1.25)/1000)*1000));
  if(Math.random()<0.15){
    const qs=b.players.map(x=>S.players[x]).filter(q=>q&&q.age<=30&&valueOf(q)>=fee*0.3&&valueOf(q)<=fee*0.85&&q.ovr>=p.ovr-9&&!q.inj);
    if(qs.length){const q=pick(qs),cash=Math.max(0,Math.round((fee-valueOf(q)*0.9)/1000)*1000);
      inbox({ty:'offer',title:`Canje: ${b.name} ofrece a ${q.name} por ${p.name}`,body:`${b.name} te ofrece a ${q.name} (${POSL[q.pos]} ${q.ovr}, ${q.age} años) y ${EXACT(cash)} por ${p.name} (${POSL[p.pos]} ${p.ovr}).`,pid:p.id,cid:b.id,fee:cash,max:cash,swap:q.id,soft:!p.tl,exp:S.t+7,ch:[{k:'accept',l:'Aceptar'},{k:'reject',l:'Rechazar'}]});
      return;}
  }
  inbox({ty:'offer',title:`Oferta por ${p.name}`,body:`${b.name} ofrece ${EXACT(fee)} por ${p.name} (${POSL[p.pos]} ${p.ovr}, ${p.age} años).${boost>0.05?' Su gran momento ha despertado interés.':''} Puedes aceptar, contraofertar o rechazar.`,pid:p.id,cid:b.id,fee,max,exp:S.t+7,soft:!p.tl,
    ch:[{k:'accept',l:'Aceptar'},{k:'counter',l:'Contraofertar'},{k:'reject',l:'Rechazar'}]});
};

/* ---------- ¿se puede fichar hoy? ---------- */
let _win={t:-1,v:{}};
function openToday(cc){if(_win.t!==S.t)_win={t:S.t,v:{}};return _win.v[cc]!==undefined?_win.v[cc]:(_win.v[cc]=winOpen(cc,S.t));}
function canSignNow(p){
  if(!p||p.where==='retired')return false;
  if(p.club==null)return true;
  const c=userClub(),pc=S.clubs[p.club];
  return (openToday(c.cc)&&openToday(pc.cc))||canPrecontract(p);
}
