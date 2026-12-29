"use strict";
/* ================= v8 · pantallas de fichajes, mesa de negociación, finanzas y cantera ================= */
const chipR=p=>{const r=reachOf(p),x=REACH[r];return `<span class="est ${x[1]}">${x[0]}</span>`;};
const nBox=(p,t)=>{const o=showOvr(p);return `<div class="fic-n ${t} ${o.length>2?'r':''}"><b>${o}</b><small>${p.sp?SPL[p.sp]:POSL[p.pos]}</small></div>`;};
const potTx=p=>p.age>=29?'':` · pot. ${showPot(p)}`;
const psChips=(p,n)=>{const sg=psSign(p);return (p.ps||[]).filter(k=>PLAYSTYLES[k]).slice(0,n||9).map(k=>`<span class="psx ${k===sg?'oro':''}" title="${esc(PLAYSTYLES[k].d)} ${FX_TXT[PLAYSTYLES[k].fx]}.">${PLAYSTYLES[k].nm}</span>`).join('');};
/* ficha de mercado: quién es, cuánto cuesta y si es posible; una acción principal */
marketCard=function(p,free){
  const cl=p.club!=null?S.clubs[p.club]:null,t=tierOf(midOvr(p)),s=seen(p),w=weakestXI()[p.pos],d=w?midOvr(p)-w.ovr:null,pre=!free&&canPrecontract(p),win=!free&&!!negClosedReason(p),dias=free&&p.fa!=null?S.t-p.fa:0,T=(S.trial||{})[p.id];
  const main=free?`<button class="btn sm pri" data-act="offer" data-id="${p.id}">Hablar con él</button>`:pre?`<button class="btn sm pri" data-act="pre" data-id="${p.id}">Pre-contrato</button>`:win?`<button class="btn sm" data-act="offer" data-id="${p.id}">Ver condiciones</button>`:`<button class="btn sm pri" data-act="offer" data-id="${p.id}">Negociar</button>`;
  return `<article class="fic ${t}" data-act="player" data-id="${p.id}" tabindex="0">
   ${nBox(p,t)}
   <div class="fic-id"><b class="ellip">${esc(p.name)}</b><small>${flag(p.nat,11)} ${p.age} años${potTx(p)}</small><small class="ellip">${cl?`${crest(cl,15)} ${esc(cl.name)}`:dias>0?`Libre desde hace ${dias} días`:'Sin club'}</small></div>
   <div class="fic-p"><b>${free?'Libre':EUR(estFee(p))}</b><small>${EUR(estWage(p))}/sem</small></div>
   <div class="fic-m">${chipR(p)}${d!=null&&p.club!==S.user?`<span class="est ${d>0?'good':''}">${d>0?`Mejora tu once +${d}`:d===0?'Como tu once':`${d} frente a tu once`}</span>`:''}${!free&&p.ce<=expY(p)?'<span class="est warn">Acaba contrato</span>':''}${s.k>=40?psChips(p,2):''}</div>
   <div class="fic-a"><button class="btn sm ico ${S.short.includes(p.id)?'on':''}" data-act="short" data-id="${p.id}" aria-label="${S.short.includes(p.id)?'Quitar de':'Añadir a'} la lista corta">${ic('star','sm')}</button>${free&&s.e1>0?`<button class="btn sm" data-act="trial" data-id="${p.id}" ${T?'disabled':''}>${T?`A prueba · ${Math.max(0,T-S.t)} d`:'Probar una semana'}</button>`:''}${main}</div></article>`;
};
marketRow=(f=>function(p,free){return f(p,free).replace(/<td>(<span class="chip[^]*?<\/span>)<\/td>\s*<td class="n" style/,(m,a)=>`<td>${chipR(p)}</td><td class="n" style`);})(marketRow);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="trial"],[data-act="drol"],[data-act="paycl"]');if(!b||!S)return;e.stopImmediatePropagation();e.preventDefault();const a=b.dataset.act;
  if(a==='trial'){const err=aPrueba(+b.dataset.id);toast(err||'Entrena con vosotros esta semana.');save();render();return;}
  const n=negGet(UI.m.pid),p=S.players[UI.m.pid];
  if(a==='drol'){n.rol=b.dataset.v;n.deal=null;const A=agentTerms(p,n);UI.offer.wage=A.wage(UI.offer.sign,UI.offer.years);UI.offer.res=null;renderModal();}
  else{setDealVal('fee',relClause(p));syncMoney('fee');renderModal();}
},true);

/* resumen de dinero, igual en todas las pestañas del mercado */
function dineroBar(){
  const c=userClub(),lim=wageLimit(c),bill=wageBill(c),w=winInfo(c.cc,S.t);
  return `<div class="dbar"><div><small>Fichajes</small><b>${EUR(c.budget)}</b></div><div><small>Salarios libres</small><b class="${lim-bill<0?'bad':''}">${EUR(lim-bill)}/sem</b><i style="--p:${clamp(bill/lim*100,0,100)}%"></i></div><div><small>Plantilla</small><b>${c.players.length} de 27</b></div><div><small>${w.open?'Cierra en':'Abre en'}</small><b class="${w.open?'good':''}">${w.left} días</b></div></div>`;
}
const quitaHero=h=>h.replace(/<div class="mkhero">[^]*?<\/svg><div class="mkhero-in">[^]*?<\/div><\/div><\/div>/,'').replace(/<div class="mkstats">[^]*?<\/b><\/div><\/div><\/div>/,'');
const _hub9=marketHubHTML,_sea9=marketSearchHTML,_fre9=marketFreeHTML,_sel9=sellHTML;
const ACCESOS=[['reach','Alcanzables'],['gems','Promesas'],['exp','Fin de contrato'],['vets','Veteranos'],['cheap','Mi presupuesto'],['ALL','Todos']];
marketHubHTML=function(){
  const w=winInfo(userClub().cc,S.t);
  return `<div class="mtit"><h2>${w.open?'Mercado abierto':'Mercado cerrado'}</h2><p>${w.open?`Cierra el ${fmtD(w.closes)}.`:`Abre el ${fmtD(w.opens)}. Mientras, puedes fichar libres y firmar pre-contratos.`}</p></div>`+dineroBar()+quitaHero(_hub9()).replace(/<div class="hubnav">[^]*?<\/div>/,`<div class="hub3"><button class="btn pri" data-act="goto" data-v="market:search">${ic('search','sm')} Buscar</button><button class="btn" data-act="goto" data-v="market:free">Agentes libres</button><button class="btn" data-act="goto" data-v="market:sell">Vender</button></div>`);
};
marketSearchHTML=function(){
  const F=UI.f.mk,cnt=presetCounts();if(!F.v9){F.v9=1;F.preset='reach';}
  return dineroBar()+quitaHero(_sea9()).replace(/<div class="presets"[^]*?<\/button><\/div>/,`<div class="atajos" role="group" aria-label="Atajos">${ACCESOS.map(([k,l])=>`<button class="${F.preset===k?'on':''}" aria-pressed="${F.preset===k}" data-act="mkpreset" data-v="${k}">${l}<span>${(cnt[k]||0).toLocaleString('es')}</span></button>`).join('')}</div>`);
};
/* libres: arriba los que de verdad te sirven; los retos de sueldo bajan con los días */
marketFreeHTML=function(){
  const c=userClub(),wk=weakestXI(),room=wageLimit(c)-wageBill(c),l=S.free.map(i=>S.players[i]).filter(p=>p&&p.where==='free'&&wk[p.pos]&&midOvr(p)>wk[p.pos].ovr&&estWage(p)<=room&&!interes(p).no).sort((a,b)=>(midOvr(b)-wk[b.pos].ovr)-(midOvr(a)-wk[a.pos].ovr)).slice(0,3),T=Object.keys(S.trial||{}).length;
  return dineroBar()+`<div class="panel"><div class="hd"><h2>Te mejoran hoy</h2><span class="sub">sin pagar traspaso</span></div>${l.length?`<div class="mcards">${l.map(p=>marketCard(p,true)).join('')}</div>`:'<p class="sub">Ningún libre que quiera venir mejora ahora a tus titulares. Vuelve en unas semanas: cada mes quedan jugadores sin equipo.</p>'}<p class="sub">Cuantos más días llevan sin equipo, menos piden. ${T?`${T} de 3 a prueba.`:'Puedes tener a tres a prueba para conocer su nivel exacto.'}</p></div>`+quitaHero(_fre9()).replace('<div class="panel"><label','<div class="panel"><div class="hd"><h2>Todos los libres</h2></div><label');
};
vMarket=(f=>function(){return f.apply(this,arguments).replace(/<div class="panel flat"[^]*?<\/div>/,UI.sub.market==='sell'?dineroBar():'');})(vMarket);

/* vender: lo que vale, lo que te pagan hoy y tres decisiones */
sellHTML=function(){
  const c=userClub(),off=S.inbox.filter(m=>m.ty==='offer'&&!m.done),xi=new Set(lineup(c.id).xi.map(x=>x.p.id)),pl=c.players.map(i=>S.players[i]).filter(Boolean).sort((a,b)=>valueOf(b)-valueOf(a));
  return `${off.length?`<div class="panel"><div class="hd"><h2>Ofertas recibidas</h2><span class="cnt">${off.length}</span></div><div class="dlist">${off.map(msgHTML).join('')}</div></div>`:''}
   <div class="panel"><div class="hd"><h2>Tus jugadores</h2></div><p class="sub">Ponlo en venta y espera ofertas cercanas a su valor, o véndelo ya por menos.</p><div class="mcards">${pl.map(p=>{const lock=lockDays(p);
    return `<article class="fic" data-act="player" data-id="${p.id}" tabindex="0">${nBox(p,tierOf(p.ovr))}<div class="fic-id"><b class="ellip">${esc(p.name)}${deltaChip(p)}</b><small>${p.age} años · contrato hasta ${finC(p)[1]}</small><small>${xi.has(p.id)?'Titular':'Suplente'}${p.w?` · ${EUR(p.w)}/sem`:''}</small></div><div class="fic-p"><b>${EUR(valueOf(p))}</b><small>valor</small></div>
     <div class="fic-m">${p.nb?'<span class="est">Intransferible</span>':p.tl?'<span class="est good">En venta</span>':''}${p.ce<=expY(p)?'<span class="est warn">Acaba contrato</span>':''}${lock?`<span class="est warn">Recién llegado: ${lock} días sin poder salir</span>`:noOffers(p)?'<span class="est">Aún sin ofertas</span>':''}</div>
     <div class="fic-a tres"><button class="btn sm ${p.nb?'on':''}" data-act="nosell" data-id="${p.id}" aria-pressed="${!!p.nb}">${p.nb?'Quitar veto':'Intransferible'}</button><button class="btn sm ${p.tl?'on':''}" data-act="tl" data-id="${p.id}" aria-pressed="${!!p.tl}" ${p.nb?'disabled':''}>${p.tl?'Retirar':'Poner en venta'}</button><button class="btn sm" data-act="sellp2" data-id="${p.id}" ${lock?'disabled':''}>Ya por ${EUR(sellPrice(p))}</button></div></article>`;}).join('')}</div></div>`;
};
/* ---------- mesa de negociación ---------- */
const barra9=(v,cls)=>`<div class="b9 ${cls||''}"><i style="width:${clamp(v,0,100)}%"></i></div>`;
function mesaHead(p,n){
  const c=userClub(),pc=p.club!=null?S.clubs[p.club]:null,I=interes(p),player=n.stage!=='club'||p.where==='free',val=player?[n.patience/NEG_PATIENCE*100,'Paciencia del agente']:[n.patience/NEG_PATIENCE*100,'Paciencia del club'];
  return `<div class="mesa"><div class="mesa-l">${crest(c,44)}<small>Tú</small></div>
    <div class="mesa-c"><div class="mesa-p"><b>${showOvr(p)}</b><small>${p.sp?SPL[p.sp]:POSL[p.pos]}</small></div><b>${esc(p.name)}</b><small>${flag(p.nat,11)} ${p.age} años${potTx(p)}</small></div>
    <div class="mesa-l">${player?`<span class="agt">${ic('users')}</span><small>Agente</small>`:pc?`${crest(pc,44)}<small>${esc(pc.short)}</small>`:'<small>Club</small>'}</div></div>
   <div class="mesa-m"><div><small>${val[1]}</small>${barra9(val[0],val[0]<34?'bad':val[0]<67?'warn':'good')}</div><div><small>${I.l}</small>${barra9(I.v,I.cls)}</div></div>
   ${I.why.length?`<details class="porq9"><summary>Qué piensa de venir</summary>${I.why.filter(x=>x[1]).map(([k,t])=>`<div class="why ${k>0?'good':'bad'}">${esc(t)}</div>`).join('')}</details>`:''}`;
}
const dialogo=n=>{const l=n.log.slice(-3);return l.length?`<div class="dial">${l.map(x=>`<p class="${x.who==='you'?'yo':''}">${esc(x.txt)}</p>`).join('')}</div>`:'';};
mOffer=function(pid){
  const p=S.players[pid],c=userClub(),n=negGet(pid),O=UI.offer,free=p.where==='free',est=approxValue(p),title=n.stage==='player'?'Contrato':'Oferta al club',I=interes(p),stage=n.stage==='club'?0:n.stage==='player'?1:2,closed=n.stage==='club'&&!free&&negClosedReason(p);
  const res=`<div id="ofres">${O.res?resBox(O.res):''}</div>`,foot=(a,l,x)=>`<div class="dfoot"><button class="btn" data-act="mclose">${x||'Levantarse'}</button><button class="btn pri" data-act="${a}">${l}</button></div>`,fin=(t,cls,x)=>`<div class="verdict ${cls}"><div>${t}</div></div><div class="dfoot"><button class="btn pri wide" data-act="mclose">${x||'Cerrar'}</button></div>`;
  let b=mesaHead(p,n)+(free||n.pre?'':stepper(stage));
  if(n.dead)return modalShell(title,b+dialogo(n)+fin(`Negociación rota. Podrás volver a intentarlo el ${fmtD(n.cool)}.`,'bad'),'deal m9');
  if(I.no&&O.dest!=='acad'&&n.stage!=='done')return modalShell(title,b+fin(`${esc(p.name)} no quiere venir ahora. Sube el prestigio de tu club o espera a que cambie su situación.`,'bad'),'deal m9');
  if(n.stage==='done')return modalShell(title,b+res+fin(n.pre?'Firmado: llegará gratis cuando acabe su contrato.':`${esc(p.name)} ya es tuyo.`,'good','Listo'),'deal m9');
  if(closed){
    const pre=canPrecontract(p),rc=relClause(p);
    b=mesaHead(p,n)+`<div class="verdict warn"><div>${esc(closed)}</div></div><div class="dsum"><div class="kv"><span>Precio estimado</span><b>${EXACT(estFee(p))}</b></div><div class="kv"><span>Sueldo estimado</span><b>${EXACT(estWage(p))}/sem</b></div>${rc?`<div class="kv"><span>Cláusula de rescisión</span><b>${EXACT(rc)}</b></div>`:''}<div class="kv"><span>Contrato</span><b>${finC(p).join(' ')}</b></div></div>`+(pre?`<div class="dfoot"><button class="btn" data-act="mclose">Cerrar</button><button class="btn pri" data-act="pre" data-id="${p.id}">Ofrecer pre-contrato</button></div>`:`<div class="dfoot"><button class="btn" data-act="mclose">Cerrar</button><button class="btn pri" data-act="short" data-id="${p.id}">${S.short.includes(p.id)?'Quitar de la lista':'Guardar en la lista'}</button></div>`);
    return modalShell(title,b,'deal m9');
  }
  if(n.stage==='club'){
    b+=`<div class="seg dmode"><button class="${O.mode!=='loan'?'on':''}" data-act="nmode" data-v="buy">Traspaso</button><button class="${O.mode==='loan'?'on':''}" data-act="nmode" data-v="loan">Cesión</button></div>`;
    if(O.mode==='loan')b+=moneyBox('lfee','Coste de la cesión',{chips:[['5 %',est*0.05],['8 %',est*0.08],['12 %',est*0.12]]})+moneyBox('opt','Precio de compra',{chips:[['Sin compra',0],['90 %',est*0.9],['110 %',est*1.1]]})
      +(O.opt>0?`<div class="seg dmode"><button class="${!O.obl?'on':''}" data-act="lobl" data-v="0">Opcional</button><button class="${O.obl?'on':''}" data-act="lobl" data-v="1">Obligatoria</button></div>`:'')+`<p class="sub">Pagas su sueldo completo hasta fin de temporada.${O.obl?' La compra se hará sola al terminar.':''}</p>`+res+foot('loanin','Pedir la cesión');
    else{
      const rc=relClause(p),young=p.age<=18&&acadFree()>0,extra=(O.sellOn?1:0)+(O.bonus?1:0)+(O.swap!=null?1:0);
      b+=dialogo(n)+res+moneyBox('fee','Tu oferta',{chips:[['Estimado',estFee(p)],['−10 %',estFee(p)*0.9],['+10 %',estFee(p)*1.1]]})+`<div id="dsum">${dealSummary(pid)}</div>`
       +(rc?`<button class="clau" data-act="paycl" ${c.budget<rc?'disabled':''}><span>Cláusula de rescisión</span><b>${EXACT(rc)}</b><small>${c.budget<rc?'No te alcanza':'Pagarla cierra el trato con el club'}</small></button>`:'')
       +`<details class="mas9" ${extra?'open':''}><summary>Cláusulas y canje${extra?` · ${extra}`:''}</summary><div class="money"><label>Porcentaje de una venta futura</label><div class="seg">${[0,5,10,15,20,30].map(v=>`<button class="${O.sellOn===v?'on':''}" data-act="dsell" data-v="${v}">${v}%</button>`).join('')}</div></div>${moneyBox('bonus','Bono tras 20 partidos',{chips:[['Sin bono',0],['10 %',est*0.1],['25 %',est*0.25]]})}${swapField(O)}</details>`
       +(young?`<div class="field"><label>Destino</label><div class="seg"><button class="${O.dest!=='acad'?'on':''}" data-act="ofdest" data-v="first">Primer equipo</button><button class="${O.dest==='acad'?'on':''}" data-act="ofdest" data-v="acad">Cantera</button></div></div>`:'')
       +`<div id="analyst">${analystInner(pid)}</div>${n.rival?`<div class="why bad">${esc(S.clubs[n.rival].name)} también lo quiere. Si tardas, se lo lleva.</div>`:''}`+foot('negclub','Enviar oferta');
    }
  }else{
    n.rol=n.rol||rolEsperado(p);const A=agentTerms(p,n),ask=A.wage(O.sign,O.years),esp=rolEsperado(p);
    b+=dialogo(n)+res+`<div class="money"><label>Papel en el equipo</label><div class="roles9">${Object.entries(ROLES_P).filter(([k,R])=>!R.kid||p.age<=21).map(([k,R])=>`<button class="${n.rol===k?'on':''}" data-act="drol" data-v="${k}" aria-pressed="${n.rol===k}"><b>${R.l}</b><small>${k===esp?'Lo que espera':R.d}</small></button>`).join('')}</div></div>
      ${moneyBox('wage','Sueldo por semana',{chips:[['Lo que pide',ask],['−8 %',ask*0.92],['+10 %',ask*1.1]]})}
      <div class="money"><label>Años de contrato</label><div class="seg">${[1,2,3,4,5].map(v=>`<button class="${O.years===v?'on':''}" data-act="dyears" data-v="${v}">${v}</button>`).join('')}</div></div>
      <details class="mas9" ${O.sign||A.minSign?'open':''}><summary>Prima de fichaje${A.minSign?` · mínimo ${EXACT(A.minSign)}`:''}</summary>${moneyBox('sign','Pago único al firmar',{chips:[['Sin prima',0],['Lo mínimo',A.minSign],['6 semanas',ask*6],['10 semanas',ask*10]]})}</details>
      <div id="wmeter">${wageMeter(O.wage)}</div><div id="dsum">${dealSummary(pid)}</div><div id="analyst">${analystInner(pid)}</div>`+foot('negplayer','Proponer contrato');
  }
  return modalShell(title,b,'deal m9');
};

/* ---------- finanzas ---------- */
economyPanel=function(compact){
  const c=userClub();if(!c||!c.incRef)return '';
  const lim=wageLimit(c),bill=wageBill(c),room=lim-bill,gate=gateWeek(c),st=S.staff.hired.reduce((s,x)=>s+x.w,0)+academyCost(),fx=S.fac&&S.fac.cid===c.id?commIncome(S.fac.comm.l)-facUpkeep():0,net=c.tv+c.sp+gate+fx-bill-st,wk=x=>x.toLocaleString('es');
  const up=Math.max(0,Math.floor(c.budget/WAGE_RATE)),down=Math.max(0,room),step=Math.max(100,Math.round(bill*0.03/100)*100),btn=(d,l,dis)=>`<button class="btn sm" data-act="shift" data-v="${d}" ${dis?'disabled':''}>${l}</button>`;
  const split=`<div class="panel fin"><div class="hd"><h2>Presupuesto</h2></div>
    <div class="fin2"><div><small>Para fichar</small><b>${EUR(c.budget)}</b></div><div><small>Salarios por semana</small><b>${EUR(bill)}</b><em>de ${EUR(lim)}</em></div></div>
    <div class="b9 ${bill/lim>.95?'bad':''}"><i style="width:${Math.min(100,bill/Math.max(1,lim)*100)}%"></i></div>
    <p class="sub">Puedes pasar dinero de un lado a otro: cada euro semanal de sueldo cuesta ${WAGE_RATE} de fichajes.</p>
    <div class="shift9">${btn(step,`Más sueldos<small>+${EUR(step)}/sem · −${EUR(step*WAGE_RATE)}</small>`,step>up)}${btn(-Math.min(step,down),`Más fichajes<small>+${EUR(Math.min(step,down)*WAGE_RATE)} · −${EUR(Math.min(step,down))}/sem</small>`,down<1)}</div></div>`;
  if(compact)return split;
  const start=dayOf(S.Y,7,1),tl=(S.tlog||[]).filter(x=>x.t>=start),bought=tl.filter(x=>x.k==='in').reduce((s,x)=>s+x.fee,0),sold=tl.filter(x=>x.k==='out').reduce((s,x)=>s+x.fee,0),mx=Math.max(c.tv,c.sp,gate,bill,st,1);
  const fila=(l,v)=>`<div class="fl9"><span>${l}</span><div class="b9 ${v<0?'bad':'good'}"><i style="width:${Math.abs(v)/mx*100}%"></i></div><b>${v<0?'−':'+'}${EUR(Math.abs(v))}</b></div>`,H=(S.finH||[]).slice(-6),hv=Math.max(1,...H.map(x=>x.valor),squadValue(c));
  const caja=c.caja||0,lg=leagueOf(c.id),left=Math.max(0,Math.round(((lg.sched[lg.sched.length-1]||{t:S.t}).t-S.t)/7));
  return split+`<div class="panel fin"><div class="hd"><h2>Caja del club</h2><span class="sub">${net>=0?'gana':'pierde'} ${EUR(Math.abs(net))} por semana</span></div>
     <div class="fin2"><div><small>Hoy</small><b class="${caja<0?'bad':''}">${EUR(caja)}</b></div><div><small>Al final de la liga</small><b class="${caja+net*left<0?'bad':'good'}">${EUR(caja+net*left)}</b><em>si nada cambia</em></div></div>
     ${fila('Televisión',c.tv)}${fila('Patrocinio',c.sp)}${fila('Taquilla',gate)}${fx?fila('Área comercial y obras',fx):''}${fila('Jugadores',-bill)}${fila('Staff y cantera',-st)}
     <p class="sub">La caja paga sueldos, obras y cursos. A mitad y al final de temporada la directiva pasa una parte a tu presupuesto de fichajes.</p></div>
   <div class="panel fin"><div class="hd"><h2>Fichajes de la temporada</h2><span class="est ${sold-bought>=0?'good':'warn'}">${sold-bought>=0?'+':'−'}${EUR(Math.abs(sold-bought))}</span></div>
     <div class="fin2"><div><small>Gastado</small><b>${EUR(bought)}</b></div><div><small>Ingresado</small><b>${EUR(sold)}</b></div></div>
     <div class="fl9 tot"><span>Valor de tu plantilla</span><b>${EUR(squadValue(c))}</b></div>
     ${H.length?`<div class="hist9" role="img" aria-label="Valor de la plantilla por temporada">${H.concat({l:'Hoy',valor:squadValue(c)}).map(x=>`<div><i style="height:${Math.max(4,x.valor/hv*70)}px"></i><small>${esc(x.l)}</small></div>`).join('')}</div>`:''}</div>`;
};
/* las entradas y los movimientos siguen; el balance viejo sobra */
vClub=(f=>function(){let h=f.apply(this,arguments);if(UI.sub.club==='finance')h=h.replace(/<div class="panel"><div class="hd"><h2>Balance semanal<\/h2>[^]*?(?=<div class="panel"><div class="hd"><h2>Entradas)/,`<div class="panel"><div class="kv"><span>Fondos extra</span><button class="btn sm" data-act="askfunds">Pedir a la directiva</button></div></div>`);return h;})(vClub);

/* ---------- cantera ---------- */
const TECHO=[[88,'Estrella mundial','oro'],[82,'Gran promesa','oro'],[75,'Buen proyecto',''],[68,'De primera línea',''],[0,'Del montón','']];
const techoDe=p=>{const v=p.known?p.pot:midPot(p);return TECHO.find(x=>v>=x[0]);};
const _genInt9=genIntake;
genIntake=function(){
  _genInt9();const A=S.ac,yab=staffAbSafe('youth'),gold=Math.random()<.05+A.lvl*.015+yab*.004;S.ac.gold=gold?userYear():0;
  /* cada hornada trae al menos un chico diferente; las doradas, tres */
  const l=A.intake.slice().sort((a,b)=>b.pot-a.pot),n=gold?3:1;
  l.slice(0,n).forEach((p,i)=>{p.pot=clamp(Math.max(p.pot,gold?ri(84,94):ri(74,80+A.lvl*2+Math.round(yab/4))),p.ovr+8,96);p.ovr=clamp(p.ovr+ri(1,gold?6:3),30,66);p.ovr0=p.ovr;givePs(p);});
  if(gold)inbox({ty:'info',title:'Generación dorada',body:'Tu jefe de cantera no lo recuerda igual: tres chicos de esta hornada pueden marcar una época. Están en Cantera → Captación.'});
};
prospectCard=function(p,mode){
  const T=techoDe(p),gem=T[2]==='oro',s=seen(p),lo=s.pot[0],hi=s.pot[1],why=mode==='acad'?growthWhy(p):[],men=userClub().players.map(i=>S.players[i]).filter(m=>m&&m.age>=27&&m.ovr>=60).sort((a,b)=>b.ovr-a.ovr),up=p.ovr-(p.ovr0==null?p.ovr:p.ovr0);
  const sem=mode==='loan'?{r:['No juega','bad'],a:['Menos de lo pactado','warn']}[p.loan.sem]||['Juega lo pactado','good']:null;
  const acts=mode==='intake'?`<button class="btn pri" data-act="sign" data-id="${p.id}" ${acadFree()<=0?'disabled':''}>${acadFree()<=0?'Sin plazas':'Fichar'}</button>`
    :mode==='loan'?`<button class="btn sm" data-act="recall" data-id="${p.id}">Repatriar</button><button class="btn sm pri" data-act="promote" data-id="${p.id}">Subir al primer equipo</button>`
    :`<button class="btn sm pri" data-act="promote" data-id="${p.id}">Subir</button><button class="btn sm" data-act="loanm" data-id="${p.id}">Ceder</button><button class="btn sm" data-act="sellp" data-id="${p.id}">Vender ${EUR(sellPrice(p)*(p.ap>=10?1:.35))}</button><button class="btn sm danger" data-act="release" data-id="${p.id}">Liberar</button>`;
  return `<article class="can ${gem?'gem':''}"><div class="can-h" data-act="player" data-id="${p.id}" tabindex="0" role="button">${nBox(p,gem?'gold':'')}<div class="fic-id"><b class="ellip">${esc(p.name)}</b><small>${flag(p.nat,11)} ${p.age} años · ${esc(traitOf(p))}</small><small class="${gem?'gold':''}">${T[1]}${p.known?'':' (por confirmar)'}</small></div><div class="can-p"><small>Potencial</small><b>${showPot(p)}</b></div></div>
   <div class="can-b" role="img" aria-label="Nivel ${p.ovr}, potencial entre ${lo} y ${hi}"><i class="n" style="width:${p.ovr}%"></i><i class="r" style="left:${lo}%;width:${Math.max(1.5,hi-lo)}%"></i></div>
   <div class="fic-m">${mode==='acad'?`<span class="est ${up>0?'good':up<0?'bad':''}">${up>0?'+'+up:up||'Sin cambio'} este año</span><span class="est">Ritmo +${devForecast(p)} al año</span><span class="est">${p.ym||0} partidos · ${p.yg||0} goles</span>`:''}${sem?`<span class="est ${sem[1]}">${sem[0]}</span><span class="est">${esc(clubName(p.loan.cid))} · ${p.loan.apps} partidos</span>`:''}${psChips(p,3)}</div>
   ${mode==='acad'?`<div class="can-t"><label class="sr" for="m${p.id}">Mentor</label><select id="m${p.id}" data-act="mentor" data-id="${p.id}"><option value="">Sin mentor</option>${men.map(m=>`<option value="${m.id}" ${p.mentor===m.id?'selected':''}>Mentor: ${esc(sname(m))} (${m.ovr})</option>`).join('')}</select><button class="btn sm ${p.int?'on':''}" data-act="int" data-id="${p.id}" aria-pressed="${!!p.int}">${p.int?'Plan intensivo activo':'Plan intensivo'}</button></div>${why.length?`<details class="porq9"><summary>Qué frena o acelera su progreso</summary>${why.map(w=>`<div class="why ${w[0]}">${esc(w[1])}</div>`).join('')}</details>`:''}`:''}
   <div class="can-a">${acts}</div></article>`;
};
vAcad=(f=>function(){let h=f.apply(this,arguments);if(UI.sub.acad==='squad')h=h.replace(/<div class="grid g3 keep">[^]*?Cambiar<\/button><\/div><\/div>/,()=>{const A=S.ac;return `<div class="dbar tres"><div><small>Plazas</small><b>${A.list.length} de ${ACAD_SLOTS(A.lvl)}</b></div><div><small>Nivel de academia</small><b>${A.lvl} de 5</b></div><div><small>Jefe de cantera</small><b>${staffAbSafe('youth')} de 20</b></div></div><div class="can-top">${A.lvl<5?`<button class="btn sm" data-act="upg">Ampliar academia · ${EUR(upgCost(A.lvl))}</button>`:''}<button class="btn sm" data-act="goto" data-v="club:staff">Buscar jefe de cantera</button><button class="btn sm" data-act="automentor">Repartir mentores</button></div>`;}).replace(/<div class="row" style="margin:6px 0"><button class="btn sm" data-act="automentor">[^]*?<\/div>/,'');
  if(UI.sub.acad==='intake'&&S.ac.gold===userYear())h=h.replace('<h2>Captación</h2>','<h2>Generación dorada</h2>');return h;})(vAcad);
/* candidatos del staff: cuánto mejoran a quien tienes hoy */
staffCard=(f=>function(s,mode){let h=f(s,mode);if(mode==='hire'&&s.role!=='scout'){const a=S.staff.hired.find(x=>x.role===s.role),d=s.ab-(a?a.ab:3);h=h.replace('</p>',`</p><p class="est ${d>0?'good':d<0?'bad':''}">${d>0?'+'+d:d===0?'Igual':d} ${a?`frente a ${esc(a.nm)}`:'frente al puesto vacío'}</p>`);}return h;})(staffCard);

/* lo que abriste sigue abierto cuando la pantalla se actualiza (al cambiar un sueldo, un filtro, un mentor…) */
const _llave=()=>[UI.menu?'menu':UI.tab,(UI.sub||{})[UI.tab],UI.m?[UI.m.type,UI.m.pid,UI.m.id].join():''].join('|');
const _plegs=()=>[...document.querySelectorAll('#app details,#modalRoot details')].map((d,i,l)=>{const s=d.querySelector('summary'),c=d.closest('[data-id]')||d.closest('article')&&d.closest('article').querySelector('[data-id]'),k=(c?c.dataset.id:'')+(d.className||'')+(s?s.textContent.replace(/[\d.,·€%]+.*/,''):'');return [k,d];});
let _vistaAnt='',_quietos={};
document.addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS')return;if(_vistaAnt!==_llave()){_vistaAnt=_llave();_quietos={};}const x=_plegs().find(y=>y[1]===d);if(x)_quietos[x[0]]=d.open;},true);
const _reabrir=()=>{if(_vistaAnt!==_llave())return;_plegs().forEach(([k,d])=>{if(k in _quietos&&d.open!==_quietos[k])d.open=_quietos[k];});};
render=(f=>function(){const r=f.apply(this,arguments);_reabrir();return r;})(render);
renderModal=(f=>function(){const r=f.apply(this,arguments);_reabrir();return r;})(renderModal);
