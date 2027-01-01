"use strict";
/* ================= economía de los clubes: ingresos según lo que son, tope salarial, plazos, ventas y deuda con plan de pago ================= */

/* ---------- 1. cuánto ingresa y cuánto puede pagar un club ---------- */
/* masa salarial semanal normal por nivel del club: 30, 33, 36 … 96 (medida en miles de clubes recién creados) */
const MASA=[7700,7700,7800,7900,8000,8600,10200,13400,19000,28500,44500,72000,116000,185000,295000,475000,750000,1.18e6,1.8e6,2.6e6,3.6e6,4.6e6,5.6e6];
const masaNormal=s=>{const x=clamp((s-30)/3,0,MASA.length-1),i=Math.min(MASA.length-2,Math.floor(x));return MASA[i]*Math.pow(MASA[i+1]/MASA[i],x-i);};
const FIN_TOPE=.76,FIN_AJUSTE=.83,FIN_MAX=.87,FIN_CRISIS=.97,FIN_K=1.42; /* parte de los ingresos que puede irse en sueldos */
/* taquilla repartida en las 52 semanas: solo cuentan los partidos de casa */
const gateSem=c=>{const l=c.lg!=null&&S.leagues[c.lg],n=l?(l.sched&&l.sched.length?l.sched.length/2:l.ids.length-1):19;return attendance(c)*c.price*n/52;};
const esPropio=c=>!!(S.mgr&&S.mgr.dt&&S.mgr.dt.prop&&S.mgr.dt.prop[c.id]);
const ingSem=c=>Math.max(1,c.tv+c.sp+gateSem(c)+(esPropio(c)&&typeof duCuentas==='function'?duCuentas(c).extra:0));
const reserva=c=>wageBill(c)*6;
const debe12=c=>(c.plz||[]).reduce((s,x)=>s+(x.t<=S.t+365?x.v:0),0),debeTot=c=>(c.plz||[]).reduce((s,x)=>s+x.v,0);
const margenAno=c=>(ingSem(c)-wageBill(c)-(c.staffC||0))*52;
/* reparte los ingresos entre taquilla, televisión y patrocinio */
function finIngresos(c,R){
  let g=gateSem(c);if(g>R*.5){const k=R*.5/g;c.price0=Math.max(1,Math.round(c.price0*k*10)/10);c.price=Math.max(1,Math.round(c.price*k*10)/10);g=gateSem(c);}
  const rest=Math.max(R-g,R*.3);c.tv=Math.round(rest*.52);c.sp=Math.round(rest*.48);c.staffC=Math.round(Math.min(wageBill(c),R*FIN_TOPE)*.04);c.ing=Math.round(R);c.wageCap=Math.round(R*FIN_TOPE);
}
function finInicio(c){const N=masaNormal(c.skill),W=clamp(wageBill(c),N*.7,N*1.45);finIngresos(c,(N*.4+W*.6)*FIN_K);}
/* cada verano: lo que ingresa sigue al nivel, la división y el puesto, nunca a lo que se gasta en sueldos */
function finAnual(c){
  if(c.ing==null){finInicio(c);return;}
  const l=S.leagues[c.lg],f=l&&l.final,i=f?f.indexOf(c.id):-1,pct=i>=0?i/Math.max(1,f.length-1):.5,prev=c.tv+c.sp+gateSem(c);
  finIngresos(c,clamp(masaNormal(c.skill)*FIN_K*(1+.07*(1-2*pct)),prev*.84,prev*1.28));
  /* lo que sobra se invierte en el club; en los tuyos solo lo que pasa de año y pico de sueldos */
  const mio=esPropio(c),top=wageBill(c)*(mio?65:34);if(c.budget>top){const x=(c.budget-top)*.7;c.budget-=Math.round(x);if(c.cap0==null)c.cap0=c.cap;
    const as=Math.min(Math.round(x*.4/[5200,3400,1800,1200][c.tier-1]/100)*100,Math.round(c.cap*.05/100)*100,Math.round(c.cap0*1.35)-c.cap);
    if(mio)inbox({ty:'info',title:`${c.short}: inversión de verano`,body:`El club tenía mucho dinero parado. El consejo destina ${EUR(x)} a impuestos e instalaciones${as>0?` y el estadio gana ${as.toLocaleString('es')} asientos`:''}. Si quieres sacarlo antes, reparte dividendos.`});
    if(as>0){c.cap+=as;if(c.rep>=70&&as>=1000)news(`${c.name} invierte sus beneficios y amplía el estadio: ${c.cap.toLocaleString('es')} asientos.`,'s');}}
}
setFinance=(f=>function(c){const r=f.apply(this,arguments);finInicio(c);return r;})(setFinance);

/* ---------- 2. estado de las cuentas ---------- */
function finEstado(c){
  const W=wageBill(c),I=ingSem(c),r=W/I,d=debeTot(c),k=c.budget<0||r>FIN_CRISIS||(c.cri!=null&&S.t-c.cri<270)?'crisis':r>FIN_AJUSTE||debe12(c)>Math.max(0,c.budget)+Math.max(0,margenAno(c))*.9?'ajuste':c.budget>W*40&&r<.8?'rico':'sano';
  return {W,I,r,d,k,m:margenAno(c)};
}
const FIN_TX={rico:['Cuentas muy sanas','good','Tiene dinero de sobra para reforzarse.'],sano:['Cuentas en orden','good','Gasta menos de lo que ingresa.'],ajuste:['Necesita ajustar','warn','Sus sueldos van al límite: escucha ofertas por los que no son titulares.'],crisis:['Necesita vender','bad','Tiene que bajar sueldos y devolver deuda: rebaja el precio de sus jugadores.']};

/* ---------- 3. fichar con el dinero que hay ---------- */
let _pf=null;
function finPoder(c){
  if(_pf&&_pf.S===S&&_pf.c===c.id&&_pf.t===S.t&&_pf.b===c.budget&&_pf.n===c.players.length)return _pf;
  const W=wageBill(c),I=ingSem(c),m=(I-W-(c.staffC||0))*52,cr=c.rep>=70&&W<I*FIN_AJUSTE&&c.cri==null?Math.max(0,m*.8-debeTot(c)):0;
  return _pf={S,c:c.id,t:S.t,b:c.budget,n:c.players.length,W,I,p:Math.max(0,c.budget-W*6-debe12(c)+cr)*(c.dueF==null?1:c.dueF)};
}
poder=function(c){return c.id===S.user?Math.max(0,c.budget):finPoder(c).p;};
/* el sueldo nuevo tiene que caber en los ingresos, no solo el traspaso en la caja */
puedePagar=function(c,p,fee){const F=finPoder(c),w=Math.max(p.w,wageOf(p));return fee<=F.p&&w<=F.I*FIN_TOPE*(c.rep>=80?.24:.18)&&F.W+w<=F.I*FIN_MAX;};
clubWants=(f=>function(c,p,cnt){if(!f.apply(this,arguments))return false;if(c.id===S.user)return true;const F=finPoder(c),hueco=cnt[p.pos]<POS_MIN[p.pos];return F.W+wageOf(p)<=F.I*(hueco?.98:FIN_MAX);})(clubWants);
/* si no le llega al contado, paga el resto en dos plazos: el vendedor lo cobra cuando vence */
ficharIA=(f=>function(c,p,fee,moved){
  const de=p.club!=null?S.clubs[p.club]:null,cap=c.wageCap,r=f.apply(this,arguments);c.wageCap=cap;if(p.tl)delete p.tl;
  const falta=Math.min(fee,Math.round(reserva(c)-c.budget));
  if(de&&falta>0&&fee>0){const a=Math.round(falta/2);c.budget+=falta;de.budget-=falta;(c.plz=c.plz||[]).push({t:S.t+365,v:a,a:de.id,x:p.name},{t:S.t+730,v:falta-a,a:de.id,x:p.name});}
  _pf=null;return r;})(ficharIA);

/* ---------- 4. renovaciones a precio de mercado ---------- */
/* un club que va justo no renueva a quien le sobra */
function finRenueva(c,p){const F=finPoder(c);if(F.W<=F.I*FIN_TOPE)return .78;const l=lineasDe(c)[p.pos].l;return l.indexOf(p)<REFN[p.pos]?.72:F.W>F.I*FIN_AJUSTE?.12:.4;}
expireContracts=(f=>function(sum,Y,sel){
  const fin=[];S.clubs.forEach(c=>{if(c.id===S.user||!sel(c.cc))return;c.players.forEach(i=>{const p=S.players[i];if(p&&p.ce<=Y)fin.push([p,c.id]);});});
  const r=f.apply(this,arguments);_pf=null;
  fin.forEach(([p,id])=>{if(p.club===id&&p.where==='first'){const w=wageOf(p);p.w=Math.max(300,Math.round(clamp(p.w,w*.9,w*1.12)/100)*100);}});return r;})(expireContracts);

/* ---------- 5. cuando las cuentas no salen: vender, rebajar y, al final, rescindir ---------- */
function finSobran(c,crisis){
  const R=lineasDe(c),q=clubQ(c),o=[];
  Object.keys(R).forEach(k=>R[k].l.forEach((p,i)=>{if(p.pre||p.lo||p.where!=='first'||R[k].n<=POS_MIN[k])return;const tit=i<REFN[k];if(tit&&!crisis)return;
    o.push({p,tit,s:p.w*(tit?.55:1)*(p.age<=21&&p.pot>=q+6?.35:1)*(p.fch!=null&&S.t-p.fch<200?.3:1)*(p.age>=31?1.25:1)});}));
  return o.sort((a,b)=>b.s-a.s);
}
function finVende(c,p,crisis){
  const fee=Math.round(precioIA(p)*(crisis?.78:.9)/1000)*1000,q0=p.ovr,L=[];
  for(let k=0;k<500&&L.length<12;k++){const b=S.clubs[ri(0,S.clubs.length-1)];if(b.id===c.id||b.id===S.user||b.players.length>=26||!winOpen(b.cc,S.t))continue;const q=clubQ(b);if(q0<q-3||q0>q+11||b.rep<c.rep-30||!puedePagar(b,p,fee))continue;L.push([b,poder(b)*rnd(.5,1)+(b.cc===c.cc?1:0)]);}
  if(!L.length)return false;L.sort((a,b)=>b[1]-a[1]);ficharIA(L[0][0],p,fee);return true;
}
function finSuelta(c,p){c.budget-=p.w*4;c.players=c.players.filter(i=>i!==p.id);p.club=null;p.where='free';p.fa=S.t;delete p.tl;S.free.push(p.id);if(p.ovr>=76)news(`${c.name} rescinde el contrato de ${p.name} (${POSL[p.pos]} ${p.ovr}) para bajar sueldos. Queda libre.`,'t');}
function finAjusta(c,E){
  const cr=E.k==='crisis';c.aj=(c.aj||0)+1;
  /* rebaja de sueldo a quien cobra por encima del mercado, a cambio de un año más */
  c.players.forEach(i=>{const p=S.players[i];if(!p||p.pre||p.lo)return;const w=wageOf(p);if(p.w>w*1.12&&Math.random()<(cr?.4:.2)){p.w=Math.max(300,Math.round(Math.max(w*1.04,p.w*.82)/100)*100);if(p.ce<=S.Y)p.ce++;}});
  const L=finSobran(c,cr),top=L.slice(0,cr?4:2),ids=new Set(top.map(x=>x.p.id));
  c.players.forEach(i=>{const p=S.players[i];if(p&&p.tl&&!ids.has(i))delete p.tl;});
  top.forEach(x=>{if(!x.p.tl){x.p.tl=true;if(x.p.ovr>=80&&c.rep>=70)news(`${c.name} pone en venta a ${x.p.name} (${POSL[x.p.pos]} ${x.p.ovr}) para cuadrar sus cuentas.`,'t');}});
  if(c.players.length>19&&winOpen(c.cc,S.t))for(const x of top)if(finVende(c,x.p,cr)){if(c.players.length<=19)break;if(wageBill(c)<E.I*FIN_TOPE&&!cr)break;}
  /* nadie compra y los sueldos no caben: rescisión del que menos aporta por lo que cobra */
  if(wageBill(c)>E.I*FIN_CRISIS&&c.players.length>20&&c.aj%3===0){const x=finSobran(c,false)[0]||finSobran(c,true)[0];if(x&&c.budget>x.p.w*4)finSuelta(c,x.p);}
}
/* préstamo con plan de pago: nadie se queda en números rojos, pero lo devuelve y tiene que vender */
function finPrestamo(c){
  const W=wageBill(c),n=Math.round(W*5-c.budget),q=Math.round(n*1.06/3);c.budget+=n;(c.plz=c.plz||[]).push(...[1,2,3].map(k=>({t:S.t+k*365,v:q,a:null,x:'Préstamo'})));c.cri=S.t;c.pr=(c.pr||0)+1;
  if(c.rep>=72)news(`${c.name} refinancia ${EUR(n)} de deuda a tres años. Tendrá que vender para cuadrar sus cuentas.`,'s');
}
function finSemana(){
  _pf=null;
  S.clubs.forEach(c=>{
    if(c.id===S.user){/* lo que falte para fichajes sale primero de la caja del club */
      if(c.budget<0&&(c.caja||0)>0){const n=Math.min(-c.budget,c.caja);c.budget+=n;c.caja-=n;}return;}
    if(c.caja){c.budget+=c.caja;c.caja=0;}
    if(c.ing==null)finInicio(c);
    if(c.plz&&c.plz.length){const v=c.plz.filter(x=>x.t<=S.t);if(v.length){c.plz=c.plz.filter(x=>x.t>S.t);v.forEach(x=>{c.budget-=x.v;const d=x.a!=null&&S.clubs[x.a];if(d)d.budget+=x.v;});}if(!c.plz.length)delete c.plz;}
    if(c.budget<0)finPrestamo(c);
    if(c.cri!=null&&S.t-c.cri>=270)delete c.cri;
    const E=finEstado(c);if(E.k==='crisis'||E.k==='ajuste')finAjusta(c,E);
    else if(c.aj){c.aj=0;c.players.forEach(i=>{const p=S.players[i];if(p)delete p.tl;});}
  });_pf=null;
}
weeklyTick=(f=>function(){const r=f.apply(this,arguments);finSemana();return r;})(weeklyTick);

/* quien llega a tu club ya no está en venta, y su compra a otro club puede ayudarle a salir del apuro */
doSigning=(f=>function(p){const r=f.apply(this,arguments);delete p.tl;return r;})(doSigning);
loanInDo=(f=>function(pid){const r=f.apply(this,arguments);delete S.players[pid].tl;return r;})(loanInDo);
applyPrecontracts=(f=>function(){const c=userClub(),a=new Set(c?c.players:[]),r=f.apply(this,arguments);if(c)c.players.forEach(i=>{if(!a.has(i)&&S.players[i])delete S.players[i].tl;});return r;})(applyPrecontracts);
/* al tomar un banquillo la directiva asume los pagos pendientes */
takeJob=(f=>function(cid){const c=S.clubs[cid];if(c){delete c.plz;delete c.cri;delete c.aj;c.players.forEach(i=>{const p=S.players[i];if(p)delete p.tl;});}return f.apply(this,arguments);})(takeJob);

/* tu club tampoco ingresa menos que otro de su mismo nivel */
function finPiso(c){if(!c||!c.incRef)return;const m=Math.round(masaNormal(c.skill)*FIN_K*.95);if(c.incRef<m){c.incRef=m;setUserIncome(c);}}
seasonEconomy=(f=>function(c,sum){finPiso(c);return f.apply(this,arguments);})(seasonEconomy);

/* ---------- 6. partidas guardadas: se ponen al día una vez ---------- */
function finArregla(){
  if(!S||!S.clubs||S.finV>=1)return;S.finV=1;
  S.clubs.forEach(c=>{if(c.id===S.user)return;
    c.players.forEach(i=>{const p=S.players[i];if(!p)return;const w=wageOf(p);if(p.w>w*1.25)p.w=Math.max(300,Math.round(w*1.15/100)*100);});
    finInicio(c);if(c.budget<0)finPrestamo(c);});
  finPiso(userClub());_pf=null;
}
_render=(f=>function(){if(S&&S.clubs&&!UI.menu)try{finArregla();}catch(e){console.error(e);}return f.apply(this,arguments);})(_render);

/* ---------- 7. pantallas ---------- */
const finBarra=E=>`<i class="b9 ${E.r>FIN_CRISIS?'bad':E.r>FIN_AJUSTE?'warn':'good'}"><i style="width:${clamp(E.r*100,4,100)}%"></i></i>`;
function finFicha(c){
  if(c.id===S.user)return '';const E=finEstado(c),T=FIN_TX[E.k],v=c.players.map(i=>S.players[i]).filter(p=>p&&p.tl);
  return `<h3 style="margin-top:14px">Cuentas del club</h3><div class="finc"><div class="hd2"><b class="${T[1]}">${T[0]}</b><span class="sub">${Math.round(E.r*100)} % de lo que ingresa va a sueldos</span></div>${finBarra(E)}<p class="sub">${T[2]}</p>
   <div class="kv"><span>Ingresos por semana</span><b>${EUR(E.I)}</b></div><div class="kv"><span>Sueldos por semana</span><b>${EUR(E.W)}</b></div>${E.d?`<div class="kv"><span>Pagos pendientes</span><b class="warn">${EUR(E.d)}</b></div>`:''}</div>
   ${v.length?`<h3 style="margin-top:14px">En venta</h3><div class="fcs">${v.map(p=>fcard(p)).join('')}</div>`:''}`;
}
mClub=(f=>function(cid){const h=f.apply(this,arguments),c=S.clubs[cid];return c?h.replace('<h3 style="margin-top:12px">Mejores jugadores</h3>',()=>finFicha(c)+'<h3 style="margin-top:14px">Mejores jugadores</h3>'):h;})(mClub);
function finLiga(){
  const c=userClub(),l=S.leagues[c.lg],o={crisis:0,ajuste:1,sano:2,rico:3},L=l.ids.filter(i=>i!==c.id).map(i=>({c:S.clubs[i],E:finEstado(S.clubs[i])})).sort((a,b)=>o[a.E.k]-o[b.E.k]||b.E.r-a.E.r),n=L.filter(x=>o[x.E.k]<2).length;
  return `<div class="panel"><div class="hd"><h2>Cuentas de tu liga</h2><span class="sub">${n?`${n} ${n===1?'club necesita':'clubes necesitan'} vender`:'Nadie está en apuros'}</span></div><p class="sub">Los que van apretados rebajan a sus jugadores. Toca un club para ver a quién vende.</p>
   <div class="finl">${L.map(({c:q,E})=>`<button data-act="clubview" data-id="${q.id}">${crest(q,30)}<span><b>${esc(q.name)}</b>${finBarra(E)}</span><em class="${FIN_TX[E.k][1]}">${FIN_TX[E.k][0]}</em></button>`).join('')}</div></div>`;
}
vClub=(f=>function(){const h=f.apply(this,arguments);return UI.sub.club==='finance'&&userClub()?h+finLiga():h;})(vClub);
