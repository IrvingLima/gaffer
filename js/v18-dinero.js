"use strict";
/* ================= dueño: tú decides a dónde va cada euro ================= */
/* cuentas: yo (ahorros), caja (gasto diario), fich (fichajes). Si no diriges el club, tiene un solo fondo */
const PL_N={yo:'Tus ahorros',caja:'Caja del club',fich:'Fichajes',fondo:'Fondos del club'},PL_D={yo:'Tu dinero personal',caja:'Paga sueldos, obras y staff',fich:'Traspasos y primas',fondo:'Su entrenador ficha con esto'};
const plCuentas=c=>c.id===S.user?['yo','caja','fich']:['yo','fondo'];
const plSaldo=(c,k)=>Math.round(k==='yo'?dtD().din:k==='caja'?(c.caja||0):c.budget);
/* hacia tus ahorros solo sale lo que el club no necesita para diez semanas de sueldos */
const plMax=(c,de,a)=>Math.max(0,Math.floor(a==='yo'?Math.min(plSaldo(c,de),duLibre(c)):plSaldo(c,de)));
function plMueve(c,de,a,n){
  const D=dtD(),P=D.prop[c.id];n=Math.round(n);if(!P)return 'Ese club ya no es tuyo.';if(de===a)return 'Elige dos cuentas distintas.';if(!(n>0))return 'Elige cuánto quieres mover.';if(n>plMax(c,de,a))return a==='yo'?'El club necesita ese dinero para pagar sueldos.':`Solo hay ${EUR(plMax(c,de,a))}.`;
  const libre=duLibre(c),pon=(k,v)=>{if(k==='yo')D.din+=v;else if(k==='caja')c.caja=(c.caja||0)+v;else c.budget+=v;};let llega=n;
  pon(de,-n);if(a==='yo')llega=Math.round(n*tengo(c)/100);pon(a,llega);
  if(de==='yo'){D.mov.unshift({t:S.t,v:-n,x:`Aportación a ${c.name}`});if(n>=wageBill(c)*4&&(P.apT==null||S.t-P.apT>=30)){P.apT=S.t;P.afic=clamp(P.afic+3,0,100);}}
  else if(a==='yo'){D.mov.unshift({t:S.t,v:llega,x:`Dividendo de ${c.name}`});P.afic=clamp(P.afic-Math.round(n/Math.max(1,libre)*12)-1,0,100);}
  if(c.id===S.user){const tx=de==='yo'?`Aportación del dueño a ${PL_N[a].toLowerCase()}`:a==='yo'?'Reparto a los dueños':`De ${PL_N[de].toLowerCase()} a ${PL_N[a].toLowerCase()}`;S.ledger.unshift({t:S.t,k:'mov',v:de==='yo'?n:a==='yo'?-n:0,txt:de==='yo'||a==='yo'?tx:`${tx}: ${EUR(n)}`});}
  return null;
}
const plAbre=(id,de,a)=>{const c=S.clubs[id],K=plCuentas(c);UI.pl={id,de:K.includes(de)?de:'yo',a:K.includes(a)?a:K[K.length-1],n:0};UI.pl.n=Math.round(plMax(c,UI.pl.de,UI.pl.a)*.25);openModal({type:'plata'});};
function plEfecto(){
  const q=UI.pl,c=S.clubs[q.id],n=q.n,f=k=>{const v=plSaldo(c,k)+(k===q.de?-n:k===q.a?(k==='yo'?Math.round(n*tengo(c)/100):n):0);return `<div><small>${PL_N[k]}</small><b class="${v<0?'bad':''}">${EUR(v)}</b></div>`;};
  let av='';if(q.de==='caja'&&c.id===S.user){const net=semanaNeta(c),r=plSaldo(c,'caja')-n;if(net<0&&r<-net*20)av=`La caja pierde ${EUR(-net)} por semana: te duraría ${Math.max(0,Math.floor(r/-net))} semanas.`;}
  if(q.a==='yo'&&tengo(c)<100)av=`Te toca el ${tengo(c)} %: ${EUR(Math.round(n*tengo(c)/100))}. El resto es de los otros socios.`;else if(q.a==='yo'&&n)av='La afición se molesta cuando sacas dinero.';
  return `<div class="dbar ${plCuentas(c).length>2?'tres':''}">${plCuentas(c).map(f).join('')}</div>${av?`<p class="sub warn">${av}</p>`:''}`;
}
function mPlata(){
  const q=UI.pl,c=S.clubs[q.id],K=plCuentas(c),mx=plMax(c,q.de,q.a);q.n=clamp(q.n,0,mx);
  const fila=(t,k0,l)=>`<h3>${t}</h3><div class="plc">${K.map(k=>`<button data-act="plk" data-k="${l}" data-v="${k}" class="${q[l]===k?'on':''}" aria-pressed="${q[l]===k}"><b>${PL_N[k]}</b><small>${l==='de'?EUR(plSaldo(c,k)):PL_D[k]}</small></button>`).join('')}</div>`;
  return modalShell('Mover dinero',`${fila('De',0,'de')}${fila('A',0,'a')}
   <h3>Cuánto</h3>${mx>0?`<div class="pln"><label class="sr" for="pl_n">Cantidad en euros</label><input id="pl_n" type="text" inputmode="numeric" autocomplete="off" value="${q.n.toLocaleString('de-DE')}"><span>€</span></div><label class="sr" for="pl_r">Cantidad</label><input id="pl_r" type="range" min="0" max="1000" value="${Math.round(q.n/mx*1000)}"><div class="plq">${[[.1,'10 %'],[.25,'25 %'],[.5,'La mitad'],[1,'Todo']].map(([v,t])=>`<button class="btn sm" data-act="plq" data-v="${v}">${t}</button>`).join('')}</div>`:`<p class="sub">${q.a==='yo'?'Ahora el club necesita su dinero para diez semanas de sueldos.':`No hay dinero en ${PL_N[q.de].toLowerCase()}.`}</p>`}
   <h3>Así quedaría</h3><div id="pl_e">${plEfecto()}</div>
   <button class="btn pri lg wide" id="pl_ok" data-act="plok" ${mx>0&&q.n>0?'':'disabled'}>Mover ${EUR(q.n)}</button>`);
}
renderModal=(f=>function(){if(UI.m&&UI.m.type==='plata'&&UI.pl){const r=document.getElementById('modalRoot');r.innerHTML=mPlata();return;}return f.apply(this,arguments);})(renderModal);
function plRefresca(q,salvo){
  const c=S.clubs[q.id],mx=plMax(c,q.de,q.a),$i=x=>document.getElementById(x);q.n=clamp(Math.round(q.n),0,mx);
  if(salvo!=='n'&&$i('pl_n'))$i('pl_n').value=q.n.toLocaleString('de-DE');if(salvo!=='r'&&$i('pl_r'))$i('pl_r').value=mx?Math.round(q.n/mx*1000):0;
  if($i('pl_e'))$i('pl_e').innerHTML=plEfecto();const b=$i('pl_ok');if(b){b.disabled=!(q.n>0);b.textContent=`Mover ${EUR(q.n)}`;}
}
document.addEventListener('input',e=>{const t=e.target,q=UI.pl;if(!t||!q)return;
  if(t.id==='pl_r'){const mx=plMax(S.clubs[q.id],q.de,q.a),v=mx*t.value/1000,p=+t.value>=1000?1:mx>5e6?1e5:mx>5e5?1e4:mx>5e4?1e3:100;q.n=+t.value>=1000?mx:Math.round(v/p)*p;plRefresca(q,'r');}
  else if(t.id==='pl_n'){q.n=+String(t.value).replace(/\D/g,'')||0;plRefresca(q,'n');}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='pl_n'&&UI.pl){e.stopImmediatePropagation();plRefresca(UI.pl);}},true);

/* ---------- límite de sueldos del dueño: lo pones tú, dentro de lo que la caja aguanta un año ---------- */
const limTope=c=>{const W=wageBill(c);return Math.max(W,wageLimit(c),Math.round((W+Math.max(0,semanaNeta(c))+Math.max(0,c.caja||0)/52)/100)*100);};
const limTx=(c,v)=>{const W=wageBill(c),net=semanaNeta(c)-(v-W),caja=Math.max(0,c.caja||0);return `Te quedan <b>${EUR(Math.max(0,v-W))}</b> por semana para sueldos nuevos. ${v<=W?'':net>=0?'Aunque lo uses todo, el club seguirá ganando dinero.':caja<-net?'<span class="bad">Si lo usas todo, la caja no alcanza: pasa dinero a la caja antes de fichar sueldos altos.</span>':`Si lo usas todo, la caja baja ${EUR(-net)} por semana y dura ${Math.floor(caja/-net)} semanas.`}`;};
function panelDueno(compact){
  const c=userClub(),W=wageBill(c),L=wageLimit(c),T=limTope(c),caja=c.caja||0;
  return `<div class="panel fin"><div class="hd"><h2>Tu dinero en el club</h2></div><div class="plc ver">${['fich','caja','yo'].map(k=>`<div><small>${PL_N[k]}</small><b class="${plSaldo(c,k)<0?'bad':''}">${EUR(plSaldo(c,k))}</b><em>${PL_D[k]}</em></div>`).join('')}</div>
    <div class="acg dos"><button class="btn pri" data-act="plata" data-id="${c.id}" data-v="${caja>wageBill(c)*12?'caja:fich':'yo:fich'}">Más para fichar</button><button class="btn" data-act="plata" data-id="${c.id}" data-v="yo:caja">Mover dinero</button></div></div>
   <div class="panel fin"><div class="hd"><h2>Límite de sueldos</h2><b id="lim_v">${EUR(L)}</b></div><div class="b9 ${W>L?'bad':''}"><i style="width:${clamp(W/Math.max(1,L)*100,2,100)}%"></i></div><p class="sub">Hoy pagas ${EUR(W)} por semana.</p>
    <label class="sr" for="lim_r">Límite de sueldos por semana</label><input id="lim_r" type="range" min="0" max="1000" value="${Math.round((clamp(L,W,T)-W)/Math.max(1,T-W)*1000)}" ${T-W<100?'disabled':''}><p class="sub" id="lim_t">${limTx(c,L)}</p><p class="sub">Subirlo no cuesta nada por sí solo: los sueldos salen de la caja cada semana. Con más dinero en caja, puedes subirlo más.</p></div>`;
}
const limDe=t=>{const c=userClub(),W=wageBill(c),T=limTope(c);return Math.round((W+(T-W)*t.value/1000)/100)*100;};
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='lim_r')return;const v=limDe(e.target),c=userClub();document.getElementById('lim_v').textContent=EUR(v);document.getElementById('lim_t').innerHTML=limTx(c,v);});
document.addEventListener('change',e=>{if(!e.target||e.target.id!=='lim_r')return;const c=userClub(),v=Math.max(wageBill(c),limDe(e.target));c.wageCap=Math.ceil(v/dif().wage);save();render();toast(`Límite de sueldos: ${EUR(wageLimit(c))} por semana.`);});
economyPanel=(f=>function(compact){const h=f.apply(this,arguments);if(!h||!mioYo())return h;const i=h.indexOf('<div class="panel fin">',10);return panelDueno(compact)+(compact||i<0?'':h.slice(i).replace(/La caja paga sueldos, obras y cursos\.[^<]*/,'La caja paga sueldos, obras y cursos. Ese dinero solo se mueve si lo mueves tú.'));})(economyPanel);
/* el reparto viejo (1 € de sueldo = 52 de fichajes) no aplica a quien pone el dinero */
shiftFunds=(f=>function(){return mioYo()?'Ahora lo decides en Club → Finanzas.':f.apply(this,arguments);})(shiftFunds);

/* ---------- botones de siempre, con la ventana nueva ---------- */
const plBotones=(h,c)=>h.replace(/<button class="btn acb" data-act="du" data-k="mete"[^]*?<\/button>/,`<button class="btn acb" data-act="plata" data-id="${c.id}" data-v="yo:${c.id===S.user?'fich':'fondo'}"><b>Meter dinero</b><small>Tienes ${EUR(dtD().din)}</small></button>`).replace(/<button class="btn acb" data-act="du" data-k="saca"[^]*?<\/button>/,`<button class="btn acb" data-act="plata" data-id="${c.id}" data-v="${c.id===S.user?'caja':'fondo'}:yo"><b>Sacar dinero</b><small>${duLibre(c)<1000?'Hoy el club lo necesita':'Hasta '+EUR(duLibre(c))}</small></button>`);
vDespacho=(f=>function(){return plBotones(f.apply(this,arguments),userClub());})(vDespacho);
vDueno=(f=>function(){const h=f.apply(this,arguments),ids=Object.keys(dtD().prop);if(!ids.length)return h;return plBotones(h,S.clubs[ids.includes(String(UI.due))?UI.due:ids[0]]);})(vDueno);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act="plata"],[data-act="plk"],[data-act="plq"],[data-act="plok"]');if(!b||!S)return;e.stopImmediatePropagation();const a=b.dataset.act,v=b.dataset.v,q=UI.pl;
  if(a==='plata'){const [de,x]=v.split(':');plAbre(+b.dataset.id,de,x);return;}
  const c=S.clubs[q.id];
  if(a==='plk'){const o=b.dataset.k==='de'?'a':'de';if(q[o]===v)q[o]=q[b.dataset.k];q[b.dataset.k]=v;q.n=Math.round(plMax(c,q.de,q.a)*.25);renderModal();}
  else if(a==='plq'){q.n=Math.round(plMax(c,q.de,q.a)*+v);plRefresca(q);}
  else{const n=q.n,er=plMueve(c,q.de,q.a,n);if(er){toast(er);return;}UI.m=null;document.getElementById('modalRoot').innerHTML='';save();render();toast(`${EUR(n)} de ${PL_N[q.de].toLowerCase()} a ${PL_N[q.a].toLowerCase()}.`);}
},true);

/* ---------- nadie mueve ni recorta tu caja por su cuenta ---------- */
cajaInvierno=(f=>function(){return mioYo()?undefined:f.apply(this,arguments);})(cajaInvierno);
seasonEconomy=(f=>function(c,sum){
  if(!c||!S.mgr||!S.mgr.dt||!esMio(c)||(c.caja||0)<=0)return f.apply(this,arguments);
  const k=c.caja,n0=S.inbox.length?S.inbox[0].id:0;c.caja=0;let r;try{r=f.apply(this,arguments);}finally{c.caja=(c.caja||0)+k;}
  const h=(S.finH||[])[S.finH.length-1];if(h)h.caja=k;const m=S.inbox[0];if(m&&m.id!==n0&&/Presupuesto de la nueva/.test(m.title))m.body=`Entran ${EXACT(sum.grant||0)} para fichajes por derechos y patrocinios. Tu caja sigue intacta, con ${EXACT(k)}: muévela cuando quieras en Club → Finanzas. Ingresos fijos: ${EXACT(c.tv+c.sp)} por semana.`;
  return r;})(seasonEconomy);
/* la portada ya se había dibujado antes de cargar estos módulos: se repite con todo en su sitio */
if(!S||UI.menu)render();
