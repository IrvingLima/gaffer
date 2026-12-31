"use strict";
/* ================= v8.0 · pantallas: filtros, fichas sin recomendaciones, cesiones, negociaciones, historial por club, vitrina ================= */

/* ---------- filtros ---------- */
const F0={sps:[],nat:'ALL',cc:'ALL',div:0,eMin:15,eMax:40,nMin:0,nMax:99,pMin:0,price:0,sue:0,cto:0,venta:false,hoy:false,pago:false,q:'',sort:'ovr',dir:1};
const PREC=[0,1e5,2.5e5,5e5,1e6,2e6,4e6,7e6,1.2e7,2e7,3.5e7,5e7,8e7,1.2e8],SUE=[0,1e3,3e3,8e3,2e4,4e4,7e4,1.1e5,1.8e5,3e5];
const NAC=()=>NATS.slice().sort((a,b)=>a[1].localeCompare(b[1],'es'));
const fEstado=k=>{const o=UI.f[k];if(!o.v11){Object.assign(o,JSON.parse(JSON.stringify(F0)),{v11:1,lim:30,pos:'ALL',sp:'ALL',maxAge:99,minAge:0,minOvr:0,minPot:0,preset:'ALL',av:'ALL',view:'cards',fopen:false});}return o;};
const fDe=()=>UI.sub.market==='free'?'fa':'mk';
function fActivos(k){
  const F=fEstado(k),l=[];
  if(F.sps.length)l.push(['sps',F.sps.map(x=>SPL[x]).join(' · ')]);if(F.eMin>15||F.eMax<40)l.push(['edad',F.eMax>=40?`${F.eMin}+ años`:F.eMin<=15?`Hasta ${F.eMax} años`:`${F.eMin}–${F.eMax} años`]);
  if(F.nMin>0||F.nMax<99)l.push(['nivel',F.nMax>=99?`Nivel ${F.nMin}+`:`Nivel ${F.nMin||0}–${F.nMax}`]);if(F.pMin)l.push(['pMin',`Potencial ${F.pMin}+`]);
  if(F.price)l.push(['price',`Hasta ${EUR(F.price)}`]);if(F.sue)l.push(['sue',`Sueldo hasta ${EUR(F.sue)}`]);if(F.cto)l.push(['cto',F.cto===1?'Último año':'Últimos 6 meses']);
  if(F.cc!=='ALL')l.push(['cc',LG_BY_CC[F.cc].nm+(F.div?` · ${F.div}ª`:'')]);else if(F.div)l.push(['div',`${F.div}ª división`]);if(F.nat!=='ALL')l.push(['nat',NAT[F.nat].nm]);
  if(F.venta)l.push(['venta','En venta']);if(F.pago)l.push(['pago','Puedo pagarlo']);if(F.hoy)l.push(['hoy','Fichable hoy']);return l;
}
const fQuita=(F,k)=>{if(k==='edad'){F.eMin=15;F.eMax=40;}else if(k==='nivel'){F.nMin=0;F.nMax=99;}else if(k==='cc'){F.cc='ALL';F.div=0;}else F[k]=JSON.parse(JSON.stringify(F0[k]));};
function fLista(k){
  const F=fEstado(k),q=strip(F.q.trim().toLowerCase()),out=[],c=userClub(),room=wageLimit(c)-wageBill(c),libre=k==='fa';
  const pasa=(p,cl)=>{
    if(F.sps.length&&!F.sps.includes(p.sp)&&!(p.alt||[]).some(x=>F.sps.includes(x)))return false;if(p.age<F.eMin||p.age>(F.eMax>=40?99:F.eMax))return false;if(F.nat!=='ALL'&&p.nat!==F.nat)return false;
    if(!libre){if(F.cc!=='ALL'&&cl.cc!==F.cc)return false;if(F.div&&cl.tier!==F.div)return false;if(F.venta&&!p.tl)return false;if(F.cto===1&&p.ce>expY(p))return false;if(F.cto===2&&!ultimos6(p))return false;if(F.hoy&&negClosedReason(p))return false;}
    if(q&&!strip(p.name.toLowerCase()).includes(q)&&!(cl&&strip(cl.name.toLowerCase()).includes(q)))return false;
    const o=midOvr(p);if(o<F.nMin||o>F.nMax)return false;if(F.pMin&&midPot(p)<F.pMin)return false;
    if(!libre&&(F.price||F.pago)){const f=estFee(p);if(F.price&&f>F.price)return false;if(F.pago&&f>c.budget)return false;}
    if(F.sue||F.pago){const w=estWage(p);if(F.sue&&w>F.sue)return false;if(F.pago&&w>room)return false;}
    return true;};
  if(libre)S.free.forEach(i=>{const p=S.players[i];if(p&&p.where==='free'&&pasa(p,null))out.push(p);});
  else S.clubs.forEach(cl=>{if(cl.id===S.user)return;for(const i of cl.players){const p=S.players[i];if(p&&!p.lo&&pasa(p,cl))out.push(p);}});
  const key={ovr:midOvr,pot:midPot,age:p=>-p.age,price:p=>-estFee(p),wage:p=>-estWage(p),growth:p=>midPot(p)-midOvr(p),cto:p=>-ctoMeses(p)}[F.sort]||midOvr;
  return out.map(p=>[p,key(p)]).sort((a,b)=>(b[1]-a[1])*F.dir||b[0].ovr-a[0].ovr).map(x=>x[0]);
}
let _fl=null;
function fRes(k){const F=fEstado(k),c=userClub(),key=k+JSON.stringify([F,S.t,S.free.length,Math.round(c.budget/1e3),c.players.length,wageBill(c)]);if(_fl&&_fl.key===key&&_fl.S===S)return _fl.l;_fl={key,S,l:fLista(k)};return _fl.l;}
const ORD=[['ovr','Nivel'],['pot','Potencial'],['growth','Margen para crecer'],['price','Precio'],['wage','Sueldo'],['age','Edad'],['cto','Fin de contrato']];
const CAMPO=[['ST',50,9],['CF',50,23],['LW',17,16],['RW',83,16],['CAM',50,37],['LM',12,45],['CM',50,51],['RM',88,45],['CDM',50,65],['LWB',12,66],['RWB',88,66],['LB',20,81],['CB',50,80],['RB',80,81],['GK',50,94]];
const doble=(id,l,a,b,lo,hi,fm)=>`<fieldset class="fdob" style="--a:${(a-lo)/(hi-lo)*100}%;--b:${(b-lo)/(hi-lo)*100}%"><legend>${l}</legend><output>${fm(a,b)}</output><div><i></i><input type="range" data-fr="${id}Min" min="${lo}" max="${hi}" value="${a}" aria-label="${l}, mínimo"><input type="range" data-fr="${id}Max" min="${lo}" max="${hi}" value="${b}" aria-label="${l}, máximo"></div></fieldset>`;
const fmEdad=(a,b)=>a<=15&&b>=40?'Cualquiera':b>=40?`${a} o más`:a<=15?`Hasta ${b}`:`${a} a ${b}`,fmNivel=(a,b)=>!a&&b>=99?'Cualquiera':b>=99?`${a} o más`:!a?`Hasta ${b}`:`${a} a ${b}`;
const pasos=(id,l,L,v,fm)=>`<fieldset class="fdob uno" style="--b:${L.indexOf(v)<0?0:L.indexOf(v)/(L.length-1)*100}%"><legend>${l}</legend><output>${v?fm(v):'Sin límite'}</output><div><i></i><input type="range" data-fs="${id}" min="0" max="${L.length-1}" value="${Math.max(0,L.indexOf(v))}" aria-label="${l}"></div></fieldset>`;
function mFiltros(){
  const k=UI.m.k,F=fEstado(k),lib=k==='fa',n=fRes(k).length,sw=(id,l,d)=>`<label class="fsw"><span><b>${l}</b><small>${d}</small></span><input type="checkbox" data-fb="${id}" ${F[id]?'checked':''}></label>`;
  return modalShell('Filtros',`<div class="fpanel">
   <div class="fcampo" role="group" aria-label="Posiciones">${CAMPO.map(([s,x,y])=>`<button style="left:${x}%;top:${y}%" class="${F.sps.includes(s)?'on':''}" data-act="fsp" data-v="${s}" aria-pressed="${F.sps.includes(s)}" aria-label="${SPN[s]}">${SPL[s]}</button>`).join('')}</div>
   <div class="flin">${[['Defensas',['CB','LB','RB','LWB','RWB']],['Medios',['CDM','CM','CAM','LM','RM']],['Delanteros',['ST','CF','LW','RW']]].map(([l,s])=>`<button class="btn sm ${s.every(x=>F.sps.includes(x))?'on':''}" data-act="flin" data-v="${s.join()}">${l}</button>`).join('')}</div>
   ${doble('e','Edad',F.eMin,F.eMax,15,40,fmEdad)}${doble('n','Nivel',F.nMin,F.nMax,0,99,fmNivel)}
   <fieldset class="fdob uno" style="--b:${F.pMin?(F.pMin-50)/45*100:0}%"><legend>Potencial mínimo</legend><output>${F.pMin||'Cualquiera'}</output><div><i></i><input type="range" data-fr="pMin" min="50" max="95" value="${F.pMin||50}" aria-label="Potencial mínimo"></div></fieldset>
   ${lib?'':pasos('price','Precio máximo',PREC,F.price,EUR)}${pasos('sue','Sueldo máximo por semana',SUE,F.sue,EUR)}
   ${lib?'':`<fieldset class="fseg"><legend>Contrato</legend><div class="seg">${[[0,'Todos'],[1,'Último año'],[2,'Últimos 6 meses']].map(([v,l])=>`<button class="${F.cto===v?'on':''}" data-act="fcto" data-v="${v}">${l}</button>`).join('')}</div></fieldset>
   <div class="fdos"><label>Liga<select data-fsel="cc"><option value="ALL">Todas</option>${LEAGUES.map(L=>`<option value="${L.cc}" ${F.cc===L.cc?'selected':''}>${L.nm}</option>`).join('')}</select></label><label>División<select data-fsel="div">${[0,1,2,3,4].map(v=>`<option value="${v}" ${F.div===v?'selected':''}>${v?v+'ª':'Todas'}</option>`).join('')}</select></label></div>`}
   <div class="fdos uno"><label>Nacionalidad<select data-fsel="nat"><option value="ALL">Todas</option>${NAC().map(x=>`<option value="${x[0]}" ${F.nat===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label></div>
   ${sw('pago','Puedo pagarlo',lib?'Su sueldo cabe en tu límite':'Traspaso y sueldo dentro de tus límites')}${lib?'':sw('hoy','Fichable hoy','Su ventana y la tuya lo permiten')+sw('venta','En venta','Su club escucha ofertas')}
   </div><div class="dfoot fpie"><button class="btn" data-act="freset">Limpiar</button><button class="btn pri" data-act="mclose" id="fver">Ver ${n.toLocaleString('es')} jugador${n===1?'':'es'}</button></div>`,'fbox');
}
const fCuenta=()=>{const b=document.getElementById('fver');if(!b||!UI.m)return;const n=fRes(UI.m.k).length;b.textContent=`Ver ${n.toLocaleString('es')} jugador${n===1?'':'es'}`;};
renderModal=(f=>function(){if(UI.m&&UI.m.type==='filtros'){const r=$('#modalRoot'),o=r.querySelector('.box'),y=o?o.scrollTop:0;r.innerHTML=mFiltros();a11y(r);r.querySelector('.box').scrollTop=y;return;}return f.apply(this,arguments);})(renderModal);
function fBarra(k){
  const F=fEstado(k),A=fActivos(k),n=fRes(k).length;
  return `<div class="fbar"><input id="fq_${k}" data-fq="${k}" type="search" placeholder="${k==='fa'?'Nombre':'Jugador o club'}" value="${esc(F.q)}" aria-label="Buscar"><button class="btn ${A.length?'pri':''}" data-act="fabre" data-v="${k}">${ic('filter','sm')} Filtros${A.length?` <b>${A.length}</b>`:''}</button></div>
   ${A.length?`<div class="fact">${A.map(([x,l])=>`<button data-act="fquita" data-k="${k}" data-v="${x}" aria-label="Quitar filtro ${esc(l)}">${esc(l)} <span>×</span></button>`).join('')}</div>`:''}
   <div class="ford"><span><b>${n.toLocaleString('es')}</b> jugador${n===1?'':'es'}</span><select data-ford="${k}" aria-label="Ordenar por">${ORD.filter(o=>k!=='fa'||!['price','cto'].includes(o[0])).map(([v,l])=>`<option value="${v}" ${F.sort===v?'selected':''}>${l}</option>`).join('')}</select><button class="btn sm ico" data-act="fdir" data-v="${k}" aria-label="Invertir el orden">${F.dir>0?'↓':'↑'}</button></div>`;
}
function fPagina(k){
  const F=fEstado(k),l=fRes(k);
  return `<div class="mcards">${l.slice(0,F.lim).map(p=>marketCard(p,k==='fa')).join('')||`<div class="empty">Nadie cumple todo eso a la vez.<br><button class="btn sm" data-act="freset" data-k="${k}">Quitar filtros</button></div>`}</div>${l.length>F.lim?`<button class="btn wide" data-act="fmas" data-v="${k}">Ver más</button>`:''}`;
}
marketSearchHTML=function(){const c=userClub(),w=winInfo(c.cc,S.t);return dineroBar()+(w.open?'':`<p class="nota9">Tu mercado abre el ${fmtD(w.opens)}. Hoy puedes fichar libres y a quienes están en sus últimos seis meses de contrato; al resto, guárdalos en la lista.</p>`)+fBarra('mk')+fPagina('mk');};
marketFreeHTML=function(){return dineroBar()+fBarra('fa')+fPagina('fa');};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;const a=b.dataset.act,v=b.dataset.v,A=['fsp','flin','fcto','freset','fabre','fquita','fdir','fmas'];if(!A.includes(a))return;
  e.stopImmediatePropagation();e.preventDefault();const k=UI.m&&UI.m.type==='filtros'?UI.m.k:b.dataset.k||(['mk','fa'].includes(v)?v:fDe()),F=fEstado(k);
  if(a==='fabre'){openModal({type:'filtros',k});return;}
  if(a!=='fmas')F.lim=30;
  if(a==='fsp')F.sps=F.sps.includes(v)?F.sps.filter(x=>x!==v):F.sps.concat(v);
  else if(a==='flin'){const s=v.split(','),t=s.every(x=>F.sps.includes(x));F.sps=t?F.sps.filter(x=>!s.includes(x)):[...new Set(F.sps.concat(s))];}
  else if(a==='fcto')F.cto=+v;else if(a==='freset')Object.assign(F,JSON.parse(JSON.stringify(F0)));
  else if(a==='fquita')fQuita(F,v);else if(a==='fdir')F.dir=-F.dir;else if(a==='fmas')F.lim+=30;
  if(UI.m)renderModal();else render();},true);
document.addEventListener('input',e=>{const t=e.target,d=t&&t.dataset;if(!d||!S||!UI.m||UI.m.type!=='filtros')return;const F=fEstado(UI.m.k);let v=+t.value;
  if(d.fr){if(d.fr==='pMin')F.pMin=v<=50?0:v;else{const min=d.fr.endsWith('Min'),o=d.fr[0]+(min?'Max':'Min');if(min&&v>F[o]){v=F[o];t.value=v;}if(!min&&v<F[o]){v=F[o];t.value=v;}F[d.fr]=v;}}
  else if(d.fs)F[d.fs]=(d.fs==='price'?PREC:SUE)[v];else return;
  F.lim=30;const s=t.closest('.fdob'),o=s.querySelector('output');
  if(d.fr==='pMin'){o.textContent=F.pMin||'Cualquiera';s.style.setProperty('--b',(v-50)/45*100+'%');}
  else if(d.fr){const z=d.fr[0],lo=+t.min,hi=+t.max;o.textContent=(z==='e'?fmEdad:fmNivel)(F[z+'Min'],F[z+'Max']);s.style.setProperty('--a',(F[z+'Min']-lo)/(hi-lo)*100+'%');s.style.setProperty('--b',(F[z+'Max']-lo)/(hi-lo)*100+'%');}
  else{o.textContent=F[d.fs]?EUR(F[d.fs]):'Sin límite';s.style.setProperty('--b',v/+t.max*100+'%');}
  clearTimeout(window._ft);window._ft=setTimeout(fCuenta,140);});
document.addEventListener('change',e=>{const t=e.target,d=t&&t.dataset;if(!d||!S)return;
  if(d.fq){const F=fEstado(d.fq);F.q=t.value;F.lim=30;render();}
  else if(d.ford){const F=fEstado(d.ford);F.sort=t.value;F.dir=1;F.lim=30;render();}
  else if(UI.m&&UI.m.type==='filtros'){const F=fEstado(UI.m.k);if(d.fb)F[d.fb]=t.checked;else if(d.fsel)F[d.fsel]=d.fsel==='div'?+t.value:t.value;else return;F.lim=30;fCuenta();}});

/* ---------- ficha de mercado: datos, sin opinar ---------- */
marketCard=function(p,free){
  const cl=p.club!=null?S.clubs[p.club]:null,t=tierOf(midOvr(p)),s=seen(p),u6=!free&&ultimos6(p),pre=!free&&canPrecontract(p),win=!free&&!!negClosedReason(p),dias=free&&p.fa!=null?S.t-p.fa:0,I=interes(p),n=S.neg&&S.neg[p.id],viva=n&&!n.dead&&n.stage!=='done'&&n.log.length,m=cl?ctoMeses(p):0;
  const main=free?`<button class="btn sm pri" data-act="offer" data-id="${p.id}">${viva?'Seguir hablando':'Hablar con él'}</button>`:win?`<button class="btn sm" data-act="offer" data-id="${p.id}">Ver condiciones</button>`:`<button class="btn sm pri" data-act="offer" data-id="${p.id}">${viva?'Seguir negociando':u6?'Ficharlo ya':'Negociar'}</button>`;
  return `<article class="fic ${t}" data-act="player" data-id="${p.id}" tabindex="0">
   ${nBox(p,t)}
   <div class="fic-id"><b class="ellip">${esc(p.name)}</b><small>${flag(p.nat,11)} ${p.age} años${potTx(p)}</small><small class="ellip">${cl?`${crest(cl,15)} ${esc(cl.name)}`:dias>0?`Libre desde hace ${dias} días`:'Sin club'}</small></div>
   <div class="fic-p"><b>${free?'Libre':EUR(estFee(p))}</b><small>${EUR(estWage(p))}/sem</small></div>
   <div class="fic-m">${I.no?`<span class="est bad">No quiere venir</span>`:''}${cl&&m<=12.2?`<span class="est warn">Le queda${m<1.5?' 1 mes':`n ${Math.max(1,Math.round(m))} meses`} de contrato</span>`:''}${p.tl?'<span class="est good">En venta</span>':''}${s.k>=40?psChips(p,3):''}</div>
   <div class="fic-a"><button class="btn sm ico ${S.short.includes(p.id)?'on':''}" data-act="short" data-id="${p.id}" aria-label="${S.short.includes(p.id)?'Quitar de':'Añadir a'} la lista corta">${ic('star','sm')}</button>${pre?`<button class="btn sm" data-act="pre" data-id="${p.id}">Gratis en ${calOf(cl.cc)?'enero':'julio'}</button>`:''}${main}</div></article>`;
};
/* la mesa con un contrato que se acaba ofrece las dos vías */
mOffer=(f=>function(pid){
  let h=f.apply(this,arguments);const p=S.players[pid],n=S.neg&&S.neg[pid];if(!p||!n||n.stage!=='club'||n.dead||!ultimos6(p)||UI.offer.mode==='loan')return h;
  const x=`<div class="dosv"><div class="on"><b>Ficharlo ya</b><small>Pagas a su club una parte de su valor${winOpen(userClub().cc,S.t)?'':' por rescindir'} y juega contigo desde hoy.</small></div>${canPrecontract(p)?`<button data-act="pre" data-id="${pid}"><b>Esperar y ficharlo gratis</b><small>Firma ahora y llega al acabar su contrato.</small></button>`:''}</div>`;
  return h.replace(/<div class="seg dmode">/,x+'<div class="seg dmode">');
})(mOffer);

/* ---------- centro ---------- */
marketHubHTML=function(){
  const c=userClub(),w=winInfo(c.cc,S.t),N=negLista(),of=S.inbox.filter(m=>(m.ty==='offer'||m.ty==='loanofr')&&!m.done),sh=S.short.map(i=>S.players[i]).filter(p=>p&&p.club!==S.user&&p.where!=='retired'),log=(S.tlog||[]).filter(x=>x.t>=seasonStartDay()),tot=k=>log.filter(x=>x.k===k).reduce((s,x)=>s+x.fee,0);
  const pre=Object.values(S.players).filter(p=>p.pre&&p.pre.cid===S.user),prep=S.prep?Object.keys(S.prep).map(k=>S.players[+k]).filter(Boolean):[],li=c.players.map(i=>S.players[i]).filter(p=>p&&p.lo),lo=(S.ac.loans||[]).map(i=>S.players[i]).filter(Boolean);
  const fila=(p,tx,b)=>`<div class="hubrow">${nBox(p,tierOf(midOvr(p)))}<div class="grow" style="min-width:0"><b class="ellip">${esc(p.name)}</b><div class="sub">${tx}</div></div>${b||''}</div>`;
  return `<div class="mtit"><h2>${w.open?'Mercado abierto':'Mercado cerrado'}</h2><p>${w.open?`Cierra el ${fmtD(w.closes)}.`:`Abre el ${fmtD(w.opens)}. Los libres y los que acaban contrato se pueden fichar siempre.`}</p></div>${dineroBar()}
   <div class="hub3"><button class="btn pri" data-act="goto" data-v="market:search">${ic('search','sm')} Buscar</button><button class="btn" data-act="goto" data-v="market:free">Libres</button><button class="btn" data-act="goto" data-v="market:sell">Vender o ceder</button></div>
   ${w.open&&S.dd&&S.dd.open?`<button class="btn wide" data-act="ddopen">${ic('clock','sm')} Volver al último día de mercado</button>`:''}
   ${of.length?`<div class="panel"><div class="hd"><h2>Ofertas por los tuyos</h2><span class="cnt">${of.length}</span></div><div class="dlist">${of.map(msgHTML).join('')}</div></div>`:''}
   <div class="panel"><div class="hd"><h2>Negociaciones abiertas</h2><span class="cnt">${N.length}</span></div>${N.map(({p,n})=>{const e=negEstado(p,n);return `<div class="neg9 ${e.cls}">${nBox(p,tierOf(midOvr(p)))}<div><b class="ellip">${esc(p.name)}</b><small class="ellip">${p.club!=null?esc(S.clubs[p.club].name):'Agente libre'}</small><span class="est ${e.cls}">${e.l}</span><p>${esc(e.d)}</p></div><div class="neg9a"><button class="btn sm danger" data-act="negfin" data-id="${p.id}">Abandonar</button><button class="btn sm ${e.go?'pri':''}" data-act="offer" data-id="${p.id}">${e.go?'Retomar':'Ver'}</button></div></div>`;}).join('')||'<p class="sub">Cuando hagas una oferta la verás aquí y podrás retomarla donde la dejaste.</p>'}</div>
   ${pre.length||prep.length||li.length||lo.length?`<div class="panel"><div class="hd"><h2>Acuerdos y cesiones</h2></div>
     ${pre.map(p=>fila(p,`Pre-contrato: llega gratis el ${finC(p)[0]==='31 dic'?'1 de enero':'1 de julio'}`)).join('')}${prep.map(p=>fila(p,`Preparado para el último día por ${EUR(S.prep[p.id].fee)}`,`<button class="btn sm" data-act="prepdd" data-id="${p.id}">Retirar</button>`)).join('')}
     ${li.map(p=>fila(p,`Cedido en tu club. ${p.lo.opt?(p.lo.obl?'Obligación de compra: ':'Opción de compra: ')+EUR(p.lo.opt):'Sin opción de compra'}`)).join('')}
     ${lo.map(p=>fila(p,`${p.loan&&S.clubs[p.loan.cid]?`En ${esc(S.clubs[p.loan.cid].name)}`:'Cedido'} · ${p.loan?`${p.loan.apps} de ${p.loan.team||0} partidos · ${p.loan.goals} goles`:''}`,`<button class="btn sm" data-act="recall" data-id="${p.id}">Repatriar</button>`)).join('')}</div>`:''}
   <div class="panel"><div class="hd"><h2>Lista corta</h2><span class="cnt">${sh.length}</span></div>${sh.length?`<div class="mcards">${sh.slice(0,15).map(p=>marketCard(p,p.where==='free')).join('')}</div>`:'<p class="sub">Toca la estrella en cualquier jugador para seguirlo desde aquí.</p>'}</div>
   <div class="panel"><div class="hd"><h2>Movimientos del curso</h2></div><div class="fin2"><div><small>Gastado</small><b>${EUR(tot('in'))}</b></div><div><small>Ingresado</small><b>${EUR(tot('out'))}</b></div></div>${log.slice(0,8).map(x=>`<div class="kv"><span>${x.k==='in'?'Llega':'Sale'} ${esc(x.n)}${x.club?` <span class="sub">${esc(x.club)}</span>`:''}</span><b>${x.fee?EUR(x.fee):'Libre'}</b></div>`).join('')}
     <details class="mas9 ecofold"><summary>Repartir entre fichajes y salarios</summary>${economyPanel(true)}</details></div>
   ${offseasonHTML()}`;
};

/* ---------- vender o ceder ---------- */
sellHTML=function(){
  const c=userClub(),of=S.inbox.filter(m=>(m.ty==='offer'||m.ty==='loanofr')&&!m.done),xi=new Set(lineup(c.id).xi.map(x=>x.p.id)),v=UI.f.sell||'all',pl=c.players.map(i=>S.players[i]).filter(Boolean),T={all:pl,tl:pl.filter(p=>p.tl),ll:pl.filter(p=>p.ll),fin:pl.filter(p=>p.ce<=expY(p)&&!p.lo),sup:pl.filter(p=>!xi.has(p.id))},l=(T[v]||pl).slice().sort((a,b)=>valueOf(b)-valueOf(a));
  return `${of.length?`<div class="panel"><div class="hd"><h2>Ofertas recibidas</h2><span class="cnt">${of.length}</span></div><div class="dlist">${of.map(msgHTML).join('')}</div></div>`:''}
   <div class="atajos">${[['all','Todos'],['sup','Suplentes'],['tl','En venta'],['ll','Cedibles'],['fin','Acaban contrato']].map(([k,t])=>`<button class="${v===k?'on':''}" data-act="sellv" data-v="${k}">${t}<span>${T[k].length}</span></button>`).join('')}</div>
   <div class="mcards">${l.map(p=>{const lock=lockDays(p),m=ctoMeses(p);
    return `<article class="fic" data-act="player" data-id="${p.id}" tabindex="0">${nBox(p,tierOf(p.ovr))}<div class="fic-id"><b class="ellip">${esc(p.name)}${deltaChip(p)}</b><small>${p.age} años · ${xi.has(p.id)?'titular':'suplente'}</small><small>${p.lo?'Cedido por otro club':`Contrato: ${m<=12.2?Math.max(1,Math.round(m))+' meses':'hasta '+finC(p)[1]}`} · ${EUR(p.w)}/sem</small></div><div class="fic-p"><b>${EUR(valueOf(p))}</b><small>valor</small></div>
     <div class="fic-m">${p.nb?'<span class="est">Intransferible</span>':''}${p.tl?'<span class="est good">En venta</span>':''}${p.ll?'<span class="est good">Cedible</span>':''}${lock?`<span class="est warn">Recién llegado: ${lock} días sin poder venderse</span>`:''}${p.pre?'<span class="est bad">Ya firmó con otro club</span>':''}</div>
     ${p.lo?'':`<div class="fic-a cuatro"><button class="btn sm ${p.tl?'on':''}" data-act="tl" data-id="${p.id}" aria-pressed="${!!p.tl}" ${p.nb?'disabled':''}>${p.tl?'En venta ✓':'Poner en venta'}</button><button class="btn sm ${p.ll?'on':''}" data-act="ll" data-id="${p.id}" aria-pressed="${!!p.ll}">${p.ll?'Cedible ✓':'Poner cedible'}</button><button class="btn sm" data-act="sellp2" data-id="${p.id}" ${lock?'disabled':''}>Vender ya ${EUR(sellPrice(p))}</button><button class="btn sm" data-act="loanm" data-id="${p.id}">Buscarle cesión</button></div>`}</article>`;}).join('')||'<div class="empty">Nadie en esta lista.</div>'}</div>`;
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="sellv"]');if(!b)return;e.stopImmediatePropagation();UI.f.sell=b.dataset.v;render();},true);
mLoan=function(pid){
  const p=S.players[pid],u=userClub(),first=u.players.includes(pid),role=UI.loanRole||'rotacion',need=LOAN_NEED[role],cerr=first&&!winOpen(u.cc,S.t),o=loanOptions(p).filter(x=>x.exp>=need);
  return modalShell('Ceder a '+p.name,`${cerr?`<div class="verdict warn"><div>Los jugadores del primer equipo solo salen cedidos con el mercado abierto. Abre el ${fmtD(winInfo(u.cc,S.t).opens)}; puedes dejarlo ya en la lista de cedibles.</div></div>`:`<p class="sub">Se va hasta final de temporada y su club paga el sueldo. Crece más cuanto más juega; recibirás un informe cada mes y puedes repatriarlo.</p>`}
   <div class="seg" style="margin-bottom:10px">${[['titular','Titular'],['rotacion','Rotación'],['minutos','Algunos minutos']].map(([k,l])=>`<button class="${role===k?'on':''}" data-act="lrole" data-v="${k}">${l}</button>`).join('')}</div>
   ${cerr?`<button class="btn pri wide" data-act="ll" data-id="${pid}">${p.ll?'Quitar de cedibles':'Poner en la lista de cedibles'}</button>`:o.map(x=>`<div class="hubrow">${crest(x.c,34)}<div class="grow" style="min-width:0"><b class="ellip">${esc(x.c.name)}</b><div class="sub">${LG_BY_CC[x.c.cc].nm} · ${x.c.tier}ª · nivel ${Math.round(x.lvl)}</div><div class="b9 ${x.exp>=.7?'good':x.exp>=.4?'':'warn'}"><i style="width:${x.exp*100}%"></i></div><div class="sub">${Math.round(x.exp*100)} % de minutos</div></div><button class="btn sm pri" data-act="loando" data-id="${pid}" data-v="${x.c.id}">Ceder</button></div>`).join('')||'<div class="empty">Ningún club le garantiza ese papel ahora. Prueba con menos minutos.</div>'}`);
};
mPlayer=(f=>function(pid){const p=S.players[pid],h=f.apply(this,arguments);if(!cedible(p))return h;return h.replace(/(<button class="btn sm" data-act="sellp2")/,`<button class="btn sm ${p.ll?'on':''}" data-act="ll" data-id="${pid}">${p.ll?'Cedible ✓':'Poner cedible'}</button><button class="btn sm" data-act="loanm" data-id="${pid}">Buscarle cesión</button>$1`);})(mPlayer);

/* ---------- historial: cada club, su capítulo ---------- */
historyHTML=function(){
  const m=S.mgr,H=(m.hist||[]),c=userClub(),E=(m.etapas||[]).slice(),lab=x=>seasonLabel(x.Y,x.cal),P=palmares();
  const act=c?{cid:c.id,club:c.name,cc:c.cc,de:m.desde!=null?m.desde:(E.length?E[E.length-1].hasta:dayOf(m.start||2026,7,1)),hasta:null,now:1,pj:(S.mres||[]).length,g:(S.mres||[]).filter(x=>(x.h===c.id?x.hg-x.ag:x.ag-x.hg)>0).length,e:(S.mres||[]).filter(x=>x.hg===x.ag).length,grads:S.hist.grads||[]}:null;if(act)act.p=act.pj-act.g-act.e;
  const L=E.concat(act||[]).reverse(),done=H.filter(x=>x.pos!=null),tj=L.reduce((s,x)=>s+x.pj,0),tg=L.reduce((s,x)=>s+x.g,0);
  /* las temporadas viejas sin etapa se cuelgan del club por nombre y fechas */
  const deEtapa=x=>H.filter(h=>h.club===x.club&&(h.Y>=yOf(x.de)-1)&&(x.hasta==null||h.Y<=yOf(x.hasta))).slice().reverse();
  const usados=new Set();
  return `<div class="dbar"><div><small>Temporadas</small><b>${done.length}</b></div><div><small>Títulos</small><b>${P.length}</b></div><div><small>Clubes</small><b>${new Set(L.map(x=>x.club)).size}</b></div><div><small>Victorias</small><b>${tj?Math.round(tg/tj*100):0} %</b></div></div>
   ${L.map(x=>{const T=deEtapa(x).filter(h=>{const k=h.club+h.Y;if(usados.has(k))return false;usados.add(k);return true;}),cl=S.clubs[x.cid],g=(x.grads||[]).slice().reverse(),tt=P.filter(t=>t.cid===x.cid);
     return `<section class="etapa ${x.now?'now':''}"><header>${cl?crest(cl,46):''}<div><h2>${esc(x.club)}</h2><small>${yOf(x.de)} – ${x.now?'hoy':yOf(x.hasta)}${x.motivo?' · '+esc(x.motivo.toLowerCase()):''}</small></div></header>
      <div class="etn"><span><b>${x.pj}</b> partidos</span><span><b>${x.g}</b> ganados</span><span><b>${x.e}</b> empates</span><span><b>${x.p}</b> derrotas</span></div>
      ${tt.length?`<div class="ett">${tt.map(t=>`<span>${trofeoImg(t,26)}${esc(t.nm)} ${seasonLabel(t.Y,t.cal)}</span>`).join('')}</div>`:''}
      ${T.map(h=>`<div class="kv"><span>${lab(h)} <span class="sub">${esc(h.lg)}</span></span><b>${h.sacked?'<span class="bad">Salida</span>':`${h.pos}º${h.champion?' · campeón':''}${h.mv==='up'?' · asciende':h.mv==='down'?' · desciende':''}`}</b></div>${h.xi&&h.xi.length?`<details class="mas9"><summary>Once de ${lab(h)}</summary>${h.xi.map(p=>`<div class="kv nw"><span>${SPL[p.sp]||''} ${esc(p.n)}</span><span>${p.ovr}${p.g?` · ${p.g} goles`:''}</span></div>`).join('')}</details>`:''}`).join('')||(x.now?'<p class="sub">Primera temporada en marcha.</p>':'')}
      ${x.mejor&&x.mejor.g?`<p class="sub">Máximo goleador contigo: ${esc(x.mejor.n)}, ${x.mejor.g} goles.</p>`:''}
      ${g.length?`<details class="mas9"><summary>${g.length} canterano${g.length===1?'':'s'} al primer equipo</summary>${g.slice(0,30).map(q=>{const p=S.players[q.id],k=p&&p.club!=null?S.clubs[p.club]:null;return `<div class="kv" ${p?`data-act="player" data-id="${p.id}"`:''}><span>${esc(q.n)} <span class="sub">${seasonLabel(q.Y)}</span></span><b>${p&&p.where!=='retired'?`${p.ovr}${k?' · '+esc(k.short):''}`:'Retirado'}</b></div>`;}).join('')}</details>`:''}</section>`;}).join('')||'<div class="empty">Tu historia empieza aquí.</div>'}`;
};

/* ---------- trofeos, premios y logros con imagen propia ---------- */
const COPA_SVG='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6h28v14c0 10-6 17-14 18-8-1-14-8-14-18zM18 10H8c0 10 4 15 11 16M46 10h10c0 10-4 15-11 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M20 8h24v12c0 9-5 15-12 16-7-1-12-7-12-16zM29 38h6v10h-6zM20 48h24v8H20z" fill="currentColor"/></svg>';
const trofeoRuta=t=>t.k==='liga'?[`trofeos/${t.id.toLowerCase()}.webp`,`trofeos/liga-${String(t.cc).toLowerCase()}.webp`,'trofeos/liga.webp']:t.k==='copa'?[`trofeos/copa-${String(t.cc).toLowerCase()}.webp`,'trofeos/copa.webp']:[`trofeos/${String(t.id).toLowerCase()}.webp`,'trofeos/continental.webp'];
const trofeoImg=(t,px)=>{const r=trofeoRuta(t).find(x=>RECURSOS.has(x));return r?recImg(r,px):`<i class="cop ${t.k}" style="width:${px}px;height:${px}px">${COPA_SVG}</i>`;};
const ligaImg=(lg,px)=>{const r=[`ligas/${lg.cc.toLowerCase()}-${lg.tier}.webp`,`ligas/${lg.cc.toLowerCase()}.webp`].find(x=>RECURSOS.has(x));return r?recImg(r,px,lg.nm):'';};
const logroImg=(id,px)=>{const r=`logros/${id.split(':')[0]}.webp`;return RECURSOS.has(r)?recImg(r,px):'';};
const RAREZA=['Bronce','Plata','Oro','Leyenda'];
const tn=(x,id)=>x.P.filter(t=>t.id===id).length;
/* contexto común para comprobar logros */
function logroCtx(sum){
  const c=userClub(),m=S.mgr,P=palmares(),sq=c?c.players.map(i=>S.players[i]).filter(Boolean):[],E=(m.etapas||[]),tl=S.tlog||[],H=(m.hist||[]).filter(h=>h.pos!=null);
  const pj=E.reduce((s,x)=>s+x.pj,0)+(c?(S.mres||[]).length:0),g=E.reduce((s,x)=>s+x.g,0)+(c?(S.mres||[]).filter(x=>(x.h===c.id?x.hg-x.ag:x.ag-x.hg)>0).length:0);
  return {c,m,P,sq,E,H,tl,pj,g,lig:P.filter(t=>t.k==='liga'),l1:P.filter(t=>t.k==='liga'&&/-1$/.test(t.id)),cop:P.filter(t=>t.k==='copa'),con:P.filter(t=>t.k==='cont'),sum,gala:(S.hist.gala||[])};
}
const mismaY=(x,f)=>{const o={};x.P.forEach(t=>{(o[t.Y+'|'+t.cid]=o[t.Y+'|'+t.cid]||[]).push(t.k);});return Object.values(o).some(f);};
/* id, nombre, descripción, rareza, comprobación, progreso [actual,meta] */
const LOGROS=[
 ['g25','Oficio','Gana 25 partidos.',0,x=>x.g>=25,x=>[x.g,25]],['g100','Centenario','Gana 100 partidos.',1,x=>x.g>=100,x=>[x.g,100]],['g250','Máquina de ganar','Gana 250 partidos.',2,x=>x.g>=250,x=>[x.g,250]],['g500','Quinientas','Gana 500 partidos.',3,x=>x.g>=500,x=>[x.g,500]],
 ['pj50','Cincuenta banquillos','Dirige 50 partidos.',0,x=>x.pj>=50,x=>[x.pj,50]],['pj300','Vida de banquillo','Dirige 300 partidos.',1,x=>x.pj>=300,x=>[x.pj,300]],['pj1000','Mil batallas','Dirige 1000 partidos.',3,x=>x.pj>=1000,x=>[x.pj,1000]],
 ['s15','Quince años','Completa 15 temporadas.',2,x=>x.H.length>=15,x=>[x.H.length,15]],['s25','Bodas de plata','Completa 25 temporadas.',3,x=>x.H.length>=25,x=>[x.H.length,25]],
 ['fiel','Hombre de club','Pasa 8 temporadas en el mismo club.',2,x=>{const o={};x.H.forEach(h=>{o[h.club]=(o[h.club]||0)+1;});return Object.values(o).some(n=>n>=8);}],
 ['cl3','Trotamundos','Dirige a 3 clubes distintos.',1,x=>new Set(x.H.map(h=>h.club)).size>=3,x=>[new Set(x.H.map(h=>h.club)).size,3]],['cl6','Nómada','Dirige a 6 clubes distintos.',2,x=>new Set(x.H.map(h=>h.club)).size>=6,x=>[new Set(x.H.map(h=>h.club)).size,6]],
 ['ps3','Tres banderas','Dirige en 3 países.',2,x=>new Set(x.H.map(h=>h.cc)).size>=3,x=>[new Set(x.H.map(h=>h.cc)).size,3]],['ps5','Ciudadano del mundo','Dirige en 5 países.',3,x=>new Set(x.H.map(h=>h.cc)).size>=5,x=>[new Set(x.H.map(h=>h.cc)).size,5]],
 ['doble','Doblete','Gana liga y copa el mismo año.',2,x=>mismaY(x,l=>l.includes('liga')&&l.includes('copa'))],['triple','Triplete','Gana liga, copa y torneo continental el mismo año.',3,x=>mismaY(x,l=>l.includes('liga')&&l.includes('copa')&&l.includes('cont'))],
 ['ch5','Cinco ligas','Gana 5 ligas de 1ª.',2,x=>x.l1.length>=5,x=>[x.l1.length,5]],['ch10','Diez ligas','Gana 10 ligas de 1ª.',3,x=>x.l1.length>=10,x=>[x.l1.length,10]],
 ['ch2p','Campeón en dos países','Gana la 1ª división en 2 países.',2,x=>new Set(x.l1.map(t=>t.cc)).size>=2],['ch4p','Cuatro coronas','Gana la 1ª división en 4 países.',3,x=>new Set(x.l1.map(t=>t.cc)).size>=4],
 ['seg3','Tricampeón','Gana 3 ligas seguidas de 1ª.',3,x=>{const y=x.l1.map(t=>t.Y);return y.some(v=>y.includes(v-1)&&y.includes(v-2));}],
 ['cop3','Copero','Gana 3 copas nacionales.',1,x=>x.cop.length>=3,x=>[x.cop.length,3]],['cop6','Rey del torneo del nocaut','Gana 6 copas nacionales.',2,x=>x.cop.length>=6,x=>[x.cop.length,6]],
 ['con2','Reincidente','Gana 2 torneos continentales.',2,x=>x.con.length>=2,x=>[x.con.length,2]],['con5','Dueño del continente','Gana 5 torneos continentales.',3,x=>x.con.length>=5,x=>[x.con.length,5]],
 ['mc','Campeón del mundo','Gana el torneo mundial de clubes.',3,x=>x.P.some(t=>t.id==='MC'||t.id==='IC')],
 ['t10','Vitrina llena','Suma 10 títulos.',2,x=>x.P.length>=10,x=>[x.P.length,10]],['t25','Sala de trofeos','Suma 25 títulos.',3,x=>x.P.length>=25,x=>[x.P.length,25]],
 ['up3','Escalador','Consigue 3 ascensos.',2,x=>x.H.filter(h=>h.mv==='up').length>=3,x=>[x.H.filter(h=>h.mv==='up').length,3]],
 ['f1','Primer refuerzo','Ficha a tu primer jugador.',0,x=>x.tl.some(t=>t.k==='in')],['f50','Golpe en el mercado','Paga 50 M o más por un jugador.',1,x=>x.tl.some(t=>t.k==='in'&&t.fee>=5e7)],['f100','Galáctico','Paga 100 M o más por un jugador.',2,x=>x.tl.some(t=>t.k==='in'&&t.fee>=1e8)],
 ['v30','Buen vendedor','Vende a un jugador por 30 M o más.',1,x=>x.tl.some(t=>t.k==='out'&&t.fee>=3e7)],['v90','Venta del siglo','Vende a un jugador por 90 M o más.',2,x=>x.tl.some(t=>t.k==='out'&&t.fee>=9e7)],
 ['gan','Negocio redondo','Vende por más del triple de lo que pagaste.',2,x=>!!S.mgr.negocio],['gra3','Cazador de gangas','Ficha 3 agentes libres en un mismo curso.',1,x=>x.tl.filter(t=>t.k==='in'&&!t.fee&&t.t>=seasonStartDay()).length>=3],
 ['o90','Clase mundial','Ten a un jugador de nivel 90.',2,x=>x.sq.some(p=>p.ovr>=90)],['o85x5','Constelación','Ten 5 jugadores de nivel 85 o más.',3,x=>x.sq.filter(p=>p.ovr>=85).length>=5,x=>[x.sq.filter(p=>p.ovr>=85).length,5]],
 ['cr80','De la casa','Lleva a un canterano a nivel 80.',2,x=>x.sq.some(p=>p.h&&p.ovr>=80)],['cr88','Hecho aquí','Lleva a un canterano a nivel 88.',3,x=>x.sq.some(p=>p.h&&p.ovr>=88)],['cr8','Once de barrio','Ten 8 canteranos en el primer equipo.',2,x=>x.sq.filter(p=>p.h).length>=8,x=>[x.sq.filter(p=>p.h).length,8]],
 ['ps1','Profesor','Un jugador tuyo aprende una habilidad.',0,x=>(S.psl||[]).length>0],['pso','Maestro','Un jugador tuyo lleva una habilidad a nivel oro.',1,x=>(S.psl||[]).some(q=>q.oro)],['ps6','Completo','Ten a un jugador con 6 habilidades.',2,x=>x.sq.some(p=>(p.ps||[]).length>=6)],
 ['bo','Balón de Oro','Un jugador tuyo gana el Balón de Oro.',3,x=>x.gala.some(g=>g.top[0].mine)],['bot','Bota de Oro','Un jugador tuyo es el máximo goleador del mundo.',2,x=>x.gala.some(g=>g.boot&&g.boot.mine)],['jov','Mejor joven','Un jugador tuyo gana el premio al mejor joven.',2,x=>x.gala.some(g=>g.young&&g.young.mine)],['xi5','Medio once del año','Coloca 5 jugadores en el once del año.',3,x=>x.gala.some(g=>g.xi.filter(p=>p.mine).length>=5)],
 ['g30','Treinta goles','Un jugador tuyo marca 30 goles en una temporada.',2,x=>x.sq.some(p=>(p.g||0)>=30)],['inv','Invencibles','Termina una liga sin perder.',3,x=>!!(x.sum&&x.c&&x.sum.user&&S.mgr.invicto)],
 ['st15','Los mejores conmigo','Ten un técnico de nivel 15 o más.',1,x=>(S.staff.hired||[]).some(s=>s.ab>=15)],['stl','Nunca se van','Contrata como técnico a un exjugador tuyo.',1,x=>(S.staff.hired||[]).some(s=>s.leg)],
 ['fac','Casa nueva','Lleva una instalación a nivel 5.',2,x=>!!(S.fac&&Object.keys(FAC).some(k=>S.fac[k]&&S.fac[k].l>=5))],['ac5','Academia modelo','Lleva la cantera a nivel 5.',2,x=>!!(S.ac&&S.ac.lvl>=5)],
 ['rem','Remontada histórica','Gana tras ir perdiendo por dos.',1,x=>!!S.mgr.remontada],['goz','Noche de siete','Marca 7 goles en un partido.',1,x=>(S.mres||[]).some(r=>(r.h===S.user?r.hg:r.ag)>=7)],
 ['der5','Dueño de la ciudad','Gana 5 derbis.',1,x=>Object.values(S.mgr.derby||{}).reduce((a,b)=>a+b,0)>=5,x=>[Object.values(S.mgr.derby||{}).reduce((a,b)=>a+b,0),5]],
 ['obj3','Cumplidor','Cumple todos los objetivos de una temporada.',2,x=>!!S.mgr.pleno],['conf','Intocable','Llega al 100 % de confianza de la directiva.',1,x=>!!(x.c&&x.c.board>=100)],
 ['nt','Seleccionador','Dirige a una selección.',1,x=>!!S.nt],['rep72','Élite','Alcanza reputación 72.',2,x=>S.mgr.rep>=72,x=>[Math.round(S.mgr.rep),72]],
 ['oro','Generación dorada','Tu cantera produce una generación dorada.',1,x=>!!(S.ac&&S.ac.gold)],['ces','Buen padrino','Un cedido tuyo juega 20 partidos en su club de destino.',0,x=>(S.ac&&S.ac.loans||[]).some(i=>S.players[i]&&S.players[i].loan&&S.players[i].loan.apps>=20)]
];
const RAR={win1:0,w5:0,w10:2,u10:0,u15:1,gol4:0,ch1:2,ch3:3,cup:1,eur:3,up1:1,up2:2,c4:1,road:3,save:1,youth:1,star:1,abroad:1,s5:1,s10:2,rep58:1,rep86:3,cap:0,press:1};
LOGROS.forEach(L=>{if(!ACH_BASE.some(a=>a.id===L[0]))ACH_BASE.push({id:L[0],nm:L[1],d:L[2],ic:'🏅'});RAR[L[0]]=L[3];});
function logrosMira(sum){
  if(!S.mgr)return;const m=repInit();if(!m)return;syncAch();const x=logroCtx(sum);let n=0;
  LOGROS.forEach(L=>{if(m.ach[L[0]])return;let ok=false;try{ok=L[4](x);}catch(e){}if(ok&&n<3){n++;achGive(L[0]);}});
}
const logrosSemana=()=>logrosMira();
endSeason=(f=>function(){const c=userClub(),lg=c&&leagueOf(c.id),T=lg&&lg.tab[c.id];const O=c&&!calOf(c.cc)?objetivos():[];if(O.length>=4&&O.every(o=>o.ok||o.va))S.mgr.pleno=1;const r=f.apply(this,arguments);if(S.mgr)logrosMira(S.summary);return r;})(endSeason);
sellPlayer=(f=>function(pid,fee){const p=S.players[pid],pagado=p&&p.paid,r=f.apply(this,arguments);if(!r&&pagado>=5e5&&fee>pagado*3&&S.mgr)S.mgr.negocio=1;return r;})(sellPlayer);
matchBook=(f=>function(M,lg){const r=f(M,lg);if(M&&(M.hid===S.user||M.aid===S.user)&&S.mgr){const h=M.hid===S.user;let a=0,b=0,mn=0;(M.goals||[]).forEach(g=>{if(g.home===h)a++;else b++;mn=Math.min(mn,a-b);});if(mn<=-2&&a>b)S.mgr.remontada=1;}return r;})(matchBook);
achGive=(f=>function(id,ctx){f(id,ctx);const l=S.celebrate;if(l&&l.length&&l[l.length-1].pos==null&&!l[l.length-1].champ)l[l.length-1].aid=id;})(achGive);
vAchv=function(){
  const m=repInit();if(!m)return '';syncAch();const x=logroCtx(),F=UI.f.ach||'all',L=ACH.map(a=>({a,g:m.ach[a.id],r:RAR[a.id]!=null?RAR[a.id]:/^(co|lg)/.test(a.id)?2:1,pr:(LOGROS.find(l=>l[0]===a.id)||[])[5]})),P=palmares();
  const uno=({a,g,r,pr})=>{let p=null;if(!g&&pr)try{p=pr(x);}catch(e){}return `<li class="r${r} ${g?'ok':''}"><span class="med">${logroImg(a.id,46)||ic(g?'trophy':'star')}</span><div><b>${esc(a.nm)}</b><small>${esc(a.d)}</small>${p?`<i class="b9"><i style="width:${clamp(p[0]/p[1]*100,0,100)}%"></i></i><small>${p[0]} de ${p[1]}</small>`:''}${g?`<small class="gold">${esc(seasonLabel(g.Y,g.cal))}${g.club?' · '+esc(g.club):''}</small>`:`<small>${RAREZA[r]}</small>`}</div></li>`;};
  const ok=L.filter(z=>z.g),l=(F==='ok'?ok:F==='all'?L:L.filter(z=>z.r===+F)).slice().sort((p,q)=>!!q.g-!!p.g||(p.g&&q.g?q.g.t-p.g.t:p.r-q.r));
  return `<div class="panel vit"><div class="hd"><h2>Sala de trofeos</h2><span class="cnt">${P.length}</span></div>${P.length?`<div class="sala">${P.map(t=>`<figure class="${t.k}">${trofeoImg(t,74)}<figcaption><b>${esc(t.nm)}</b><small>${seasonLabel(t.Y,t.cal)}</small><small class="ellip">${esc(t.club||'')}</small></figcaption></figure>`).join('')}</div>`:'<p class="sub">Aquí irá cada trofeo que ganes, con el año y el club.</p>'}</div>
   <div class="panel"><div class="hd"><h2>Logros</h2><span class="cnt">${ok.length} de ${L.length}</span></div><div class="rars">${RAREZA.map((n,i)=>{const t=L.filter(z=>z.r===i);return `<div class="r${i}"><b>${t.filter(z=>z.g).length}/${t.length}</b><small>${n}</small></div>`;}).join('')}</div>
   <div class="atajos">${[['all','Todos'],['ok','Conseguidos'],['0','Bronce'],['1','Plata'],['2','Oro'],['3','Leyenda']].map(([k,t])=>`<button class="${String(F)===k?'on':''}" data-act="achf" data-v="${k}">${t}</button>`).join('')}</div><ul class="vitrina v11">${l.map(uno).join('')||'<li>Todavía ninguno.</li>'}</ul></div>`;
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="achf"]');if(!b)return;e.stopImmediatePropagation();UI.f.ach=b.dataset.v;render();},true);
mTrophy=(f=>function(){let h=f.apply(this,arguments);const x=(S.celebrate||[])[0];if(!x||!h)return h;
  if(x.aid){const i=logroImg(x.aid,120);if(i)h=h.replace(/(<div class="trophy[^>]*>)(?:<svg[^]*?<\/svg>|<img[^>]*>|<span class="crest[^]*?<\/span>)?/,`$1${i}`);}
  else if(x.champ){const t=x.tr===undefined?palmares()[0]:x.tr,r=t&&trofeoRuta(t).find(z=>RECURSOS.has(z));if(r)h=h.replace(/<svg viewBox="0 0 64 64" class="tcup"[^]*?<\/svg>/,recImg(r,170));}
  return h;})(mTrophy);
galaHTML=(f=>function(){let h=f();if(!h)return h;const p=[['Balón de Oro','balon'],['Bota de Oro','bota'],['Mejor joven','joven']];p.forEach(([l,k])=>{const r=`premios/${k}.webp`;if(RECURSOS.has(r))h=h.replace(new RegExp(`(<h2>|<span>)${l}`),`$1${recImg(r,k==='balon'?44:26)} ${l}`);});return h;})(galaHTML);
vLeague=(f=>function(){const h=f.apply(this,arguments),c=userClub();if(!RECURSOS.size||UI.sub.league!=='table')return h;const lg=S.leagues[UI.f.lg!=null?UI.f.lg:c?leagueOf(c.id).id:0],i=lg&&ligaImg(lg,44);return i?h.replace(/<div class="hd">\s*(<h2[^>]*>[^]*?<\/h2>)/,`<div class="hd"><span class="hlg">${i}$1</span>`):h;})(vLeague);
