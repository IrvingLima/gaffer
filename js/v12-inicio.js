"use strict";
/* ================= v9 · portada con todas las ranuras y alta del entrenador en cuatro pasos ================= */
const NJ=6,jSuf=i=>i?'.'+(i+1):'';
const _leeJ=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
function jaulaSlot(i){
  const s=jSuf(i),G=_leeJ('gaffer.jaula3'+s);
  if(G&&G.nombre){const c=G.pro&&G.pro.club;return {i,n:G.nombre,ap:G.apodo&&G.apodo!==G.nombre.split(' ')[0]?G.apodo:'',num:G.pro?G.dorsal:G.num,club:c||null,cn:c?(_slugN()[c]||c.replace(/-/g,' ').replace(/(^| )\S/g,x=>x.toUpperCase())):null,img:c?'escudos/'+c:G.acad?'academias/'+G.acad:'',g:G.goles||0,pj:G.pj||0,temp:G.pro?G.pro.temp:0,rk:G.puesto,ret:!!(G.pro&&G.pro.ret)};}
  const j=_leeJ('gaffer.jaula'+s),o=j&&j.G;if(!o||!o.nombre||(_leeJ('gaffer.jaula3'+s+'.no')))return null;return {i,n:o.nombre,num:o.num||9,club:o.pro&&o.pro.club?o.pro.club.slug:null,cn:o.pro&&o.pro.club?o.pro.club.nombre:null,img:o.pro&&o.pro.club?'escudos/'+o.pro.club.slug:o.acad?'academias/'+o.acad:'',g:o.goles||0,pj:o.partidos||0,temp:o.pro?o.pro.temp:0,rk:o.rank||231};
}
let _sn=null;const _slugN=()=>{if(_sn)return _sn;_sn={};Object.values(REAL).forEach(t=>t.split(',').forEach(x=>{const n=x.split('|')[0];_sn[crestSlug(n)]=n;}));Object.values(REAL_CITY).forEach(o=>Object.values(o).forEach(n=>{_sn[crestSlug(n)]=n;}));return _sn;};
jaulaMeta=function(){const l=Array.from({length:NJ},(_,i)=>jaulaSlot(i)).filter(Boolean);return l[0]||null;};
const eImg=(src,px)=>src?`<img src="${src}.png" alt="" width="${px}" height="${px}" onerror="this.remove()">`:'';
renderStart=function(){
  applyAccent();const M=slotsMeta(),L=M.list.slice(0,NSLOTS),us=L.map((m,i)=>m&&{m,i}).filter(Boolean).sort((a,b)=>(b.m.ts||0)-(a.m.ts||0));
  if(UI.sSel==null||!L[UI.sSel])UI.sSel=us.length?us[0].i:-1;
  const J=Array.from({length:NJ},(_,i)=>jaulaSlot(i)),ran=(+(localStorage.getItem('gaffer.jaula.ranura')||1)||1)-1;if(UI.jSel==null||!J[UI.jSel])UI.jSel=J[ran]?ran:J.findIndex(Boolean);
  const m=UI.sSel>=0?L[UI.sSel]:null,j=UI.jSel>=0?J[UI.jSel]:null,sl=m&&m.club?crestSlug(m.club):'';
  const tT=(x,i)=>x?`<button class="ran ${i===UI.sSel?'on':''}" data-act="ssel" data-v="${i}" aria-pressed="${i===UI.sSel}" style="--d:${i}">${x.club&&x.club!=='Sin club'?`<span class="esc2">${eImg('escudos/'+crestSlug(x.club),44)}<em>${esc(x.club.slice(0,2).toUpperCase())}</em></span>`:`<span class="esc2">${ic('brief')}</span>`}<b>${esc(x.club||'Sin club')}</b><small>${esc(x.ylab||seasonLabel(x.Y||2026))}</small></button>`:`<button class="ran vac" data-act="newworld" data-v="${i}" style="--d:${i}" aria-label="Nueva carrera en la ranura ${i+1}"><span class="mas">+</span><small>Nueva</small></button>`;
  const tJ=(x,i)=>x?`<button class="ran ${i===UI.jSel?'on':''}" data-act="jsel" data-v="${i}" aria-pressed="${i===UI.jSel}" style="--d:${i}"><span class="esc2">${x.img?eImg(x.img,44):''}<em>${x.num}</em></span><b>${esc(x.ap||x.n.split(' ')[0])}</b><small>${x.temp?`Temp. ${x.temp}`:`Puesto ${x.rk}`}</small></button>`:`<button class="ran vac" data-act="jnew" data-v="${i}" style="--d:${i}" aria-label="Nuevo jugador en la ranura ${i+1}"><span class="mas">+</span><small>Nuevo</small></button>`;
  $('#app').innerHTML=`<div class="setup ini9"><header class="ini-h"><div class="wordmark">Gaffer<i>.</i></div><button class="btn sm ghost" data-act="theme" aria-label="Cambiar tema">${ic('sun')}</button></header>
  <section class="modo dt9">${sl?`<div class="fant">${eImg('escudos/'+sl,340)}</div>`:''}<h1>Entrenador</h1>
   ${m?`<div class="act9" data-k="${UI.sSel}">${sl?eImg('escudos/'+sl,92):''}<div><h2>${esc(m.club||'Sin club')}</h2><p>${esc(m.mgr||'')}</p><p>${m.cc&&LG_BY_CC[m.cc]?LG_BY_CC[m.cc].nm+' · ':''}${fmtD(m.t,true).replace(/^\S+ /,'')}</p></div></div><button class="btn pri lg wide" data-act="continue" data-v="${UI.sSel}">Continuar ${ic('arrow','sm')}</button>`
     :`<p class="invita">${LEAGUES.length} países, ${LEAGUES.reduce((a,l)=>a+l.t.reduce((b,x)=>b+x[1],0),0).toLocaleString('de-DE')} clubes. Uno te está esperando.</p><button class="btn pri lg wide" data-act="newworld" data-v="${Math.max(0,firstFreeSlot())}">Empezar carrera ${ic('arrow','sm')}</button>`}
   <div class="rans">${L.concat(Array(Math.max(0,NSLOTS-L.length)).fill(null)).map(tT).join('')}</div>
   ${m?`<div class="util"><button data-act="expslot" data-v="${UI.sSel}">Exportar</button><button data-act="impbtn">Importar</button><button data-act="delslot" data-v="${UI.sSel}">Borrar</button></div>`:`<div class="util"><button data-act="impbtn">Importar partida</button></div>`}</section>
  <section class="modo jl9"><h1>La Jaula</h1>
   ${j?`<div class="act9">${j.img?eImg(j.img,92):`<span class="dor">${j.num}</span>`}<div><h2>${esc(j.n)}</h2><p>${j.ap?`«${esc(j.ap)}» · `:''}${j.cn?esc(j.cn):`Puesto ${j.rk}`}</p><p>${j.pj} partidos, ${j.g} goles</p></div></div><button class="btn pri lg wide" data-act="jgo" data-v="${UI.jSel}">${j.ret?'Ver su carrera':'Continuar'} ${ic('arrow','sm')}</button>`
     :`<p class="invita">Doscientos cuarenta entran. La puerta solo se abre por dentro.</p><button class="btn pri lg wide" data-act="jnew" data-v="0">Entrar ${ic('arrow','sm')}</button>`}
   <div class="rans">${J.map(tJ).join('')}</div>${j?`<div class="util"><button data-act="jdel" data-v="${UI.jSel}">Borrar</button></div>`:''}</section>
  <footer class="ini-f"><button class="btn sm" data-act="retos">Desafíos</button><button class="btn sm" data-act="help">Cómo se juega</button><input id="importfile" type="file" accept=".gaffer,.json,application/json,application/gzip" hidden><p class="sub">Se guarda solo en este dispositivo y funciona sin conexión.</p></footer></div>`;
};
/* ---------- alta del entrenador ---------- */
startSetupDefaults=(f=>function(){f();const n=nomRand('MX');Object.assign(UI.setup,{step:'yo',diff:'normal',yo:{nac:'MX',nom:n[0],ape:n[1],edad:38},reg:'EU'});UI.pv={};UI.flagQ='';})(startSetupDefaults);
const nomRand=cc=>{const p=String(genName(cc)).split(' ');return [p[0],p.slice(1).join(' ')];};
const REGL={EU:['Europa',['EUO','EUE']],AM:['América',['SUD','NOR']],AS:['Asia y Oceanía',['ASI','OCE']],AF:['África',['AFR']]};
const regDe=cc=>Object.keys(REGL).find(k=>REGL[k][1].includes((NAT[cc]||{}).reg))||'EU';
const edadTx=a=>a<=32?'Muy joven: menos nombre y menos sueldo, pero décadas por delante.':a<=44?'La edad en la que se hacen los grandes entrenadores.':a<=56?'Con oficio: los clubes te conocen y pagan algo mejor.':'Un veterano: empiezas con prestigio y con menos cursos por delante.';
const repEdad=a=>clamp(Math.round((a-38)*.35),-4,8);
const pasosAlta=n=>`<div class="pasos" aria-label="Paso ${n} de 4">${['Tú','Liga','Club','Firma'].map((t,i)=>`<i class="${i+1<n?'ya':i+1===n?'on':''}">${t}</i>`).join('')}</div>`;
const emb=(cc,px)=>{const L=LG_BY_CC[cc];return ligaImg({cc,tier:1,nm:L.nm},px)||`<span class="embf" style="width:${px}px;height:${px}px">${flag(cc,Math.round(px*.5))}</span>`;};
/* ficha previa: lo que ese club te pedirá de verdad si firmas */
function previa(cid){
  UI.pv=UI.pv||{};if(UI.pv[cid])return UI.pv[cid];const c=S.clubs[cid],g={user:S.user,mgr:S.mgr,obj:S.obj,objR:S.objR,objPrev:S.objPrev,mres:S.mres,staff:S.staff,ac:S.ac},r={l:[]};
  try{S.user=cid;S.mgr={name:'',rep:40,hist:[],cc:c.cc,titles:0,dt:{din:0,mov:[],acc:{},prop:{},cap:[]}};S.mres=[];S.ac=S.ac||{lvl:2,list:[],loans:[],intake:[]};S.staff=S.staff&&S.staff.hired?S.staff:{hired:[],market:[]};S.objPrev=[];genObjectives();const o=S.obj;r.obj=o;r.R=S.objR;r.P=S.objPrev;r.l=[[o.rtxt,2]].concat(o.cup?[[o.cup.txt,o.pk==='gigante'||o.pk==='dormido'?1:0]]:[],(o.list||[]).map(x=>[GOALS[x.k].txt(x.v),x.i||0]));}catch(e){console.error(e);}
  Object.assign(S,g);r.pf=perfilClub(c);return UI.pv[cid]=r;
}
const topJug=c=>c.players.map(i=>S.players[i]).filter(Boolean).sort((a,b)=>b.ovr-a.ovr).slice(0,3);
const _setup8=renderSetup;
renderSetup=function(){
  const U=UI.setup;if(!U)startSetupDefaults();if(UI.setup.step==='create'){UI.setup.mgr=nomCompleto();_setup8();const i=$('#mgr');if(i)i.hidden=true;return;}
  applyAccent();const u=UI.setup,Y=u.yo;let h='';
  const barra=(n,atras)=>`<header class="ini-h"><button class="btn sm ghost" data-act="${atras}" aria-label="Volver">${ic('back')}</button>${pasosAlta(n)}</header>`;
  if(u.step==='yo'){
    const q=strip(UI.flagQ||'').toLowerCase(),nats=NATS.map(n=>n[0]).filter(c=>!q||strip(NAT[c].nm).toLowerCase().includes(q)).sort((a,b)=>(a===Y.nac?-1:b===Y.nac?1:0)||NAT[a].nm.localeCompare(NAT[b].nm,'es'));
    h=barra(1,'backstart')+`<h1 class="tit9">¿Quién se sienta<br>en el banquillo?</h1>
    <div class="creden" id="creden">${creden()}</div>
    <div class="campos"><label>Nombre<input id="yo_nom" type="text" maxlength="16" autocomplete="off" value="${esc(Y.nom)}"></label><label>Apellido<input id="yo_ape" type="text" maxlength="22" autocomplete="off" value="${esc(Y.ape)}"></label><button class="btn" data-act="yoazar">Otro nombre</button></div>
    <div class="edad9"><label for="yo_edad">Edad</label><output id="yo_ev">${Y.edad}</output><input id="yo_edad" type="range" min="28" max="68" value="${Y.edad}"><p class="sub" id="yo_et">${edadTx(Y.edad)}</p></div>
    <div class="nac9"><div class="nac-h"><h2>Nacionalidad</h2><input id="yo_q" type="search" placeholder="Buscar país" value="${esc(UI.flagQ||'')}" aria-label="Buscar país"></div><div class="flags">${nats.map(c=>`<button data-act="yonac" data-v="${c}" class="${c===Y.nac?'on':''}" aria-pressed="${c===Y.nac}">${flag(c,30)}<small>${NAT[c].nm}</small></button>`).join('')}</div></div>
    <div class="fijo"><button class="btn pri lg wide" data-act="yosig">Elegir liga ${ic('arrow','sm')}</button></div>`;
  }else if(u.step==='country'){
    const R=REGL[u.reg]||REGL.EU,ls=LEAGUES.filter(L=>R[1].includes((NAT[L.cc]||{}).reg)).map(L=>{const l1=S.leagues.find(l=>l.cc===L.cc&&l.tier===1),cs=l1.ids.map(i=>S.clubs[i]).sort((a,b)=>b.skill-a.skill);return {L,cs,top:cs[0].skill,m:cs.reduce((s,c)=>s+c.skill,0)/cs.length};}).sort((a,b)=>b.m-a.m);
    h=barra(2,'yovuelve')+`<h1 class="tit9">Elige liga</h1><div class="seg regs">${Object.entries(REGL).map(([k,r])=>`<button class="${u.reg===k?'on':''}" data-act="yoreg" data-v="${k}">${r[0]}</button>`).join('')}</div>
    <div class="ligas9">${ls.map(({L,cs,m},i)=>`<button class="lig9" data-act="country" data-v="${L.cc}" style="--d:${Math.min(i,12)}"><span class="em">${emb(L.cc,78)}</span><b>${L.nm}</b><small>${L.t.length} divisiones, ${L.t.reduce((a,t)=>a+t[1],0)} clubes</small><span class="tres9">${cs.slice(0,3).map(c=>crest(c,26)).join('')}</span><span class="niv9"><i style="width:${clamp((m-50)*3.2,8,100)}%"></i></span></button>`).join('')}</div>
    <h2 class="otros">Otros comienzos</h2><div class="dosv"><button data-act="glory"><b>Carretera a la gloria</b><small>Cuarta división, presupuesto corto y dificultad exigente.</small></button><button data-act="createclub"><b>Crear mi club</b><small>Nombre, ciudad, colores y escudo propios. Desde abajo.</small></button></div>`;
  }else if(u.step==='club'){
    const L=LG_BY_CC[u.cc],lg=S.leagues.find(l=>l.cc===u.cc&&l.tier===u.tier),cs=lg.ids.map(i=>S.clubs[i]).sort((a,b)=>b.skill-a.skill),mx=Math.max(...cs.map(c=>c.budget));
    h=barra(3,'backsetup')+`<div class="ligh">${emb(u.cc,92)}<div><h1>${L.nm}</h1><p>${esc(lg.nm)}</p></div></div>
    ${L.t.length>1?`<div class="seg tiers9">${L.t.map((T,i)=>`<button class="${u.tier===i+1?'on':''}" data-act="tier" data-v="${i+1}">${i+1}ª</button>`).join('')}</div>`:''}
    <div class="clubs9">${cs.map((c,i)=>{const p=perfilClub(c);return `<button class="clu9" data-act="verclub" data-v="${c.id}" style="--h:${c.c1};--d:${Math.min(i,14)}">${crest(c,56)}<span class="tx"><b>${esc(c.name)}</b><small>${esc(p[1])}</small><span class="pre9"><i style="width:${Math.max(3,c.budget/mx*100)}%"></i></span></span><span class="n9"><b>${EUR(c.budget*DIFFS[u.diff].budget)}</b><small>nivel ${Math.round(nivelReal(c))}</small></span></button>`;}).join('')}</div>`;
  }else if(u.step==='ficha'){
    const c=S.clubs[u.idx],p=previa(c.id),W=wageBill(c),d=DIFFS[u.diff],lim=Math.round(W*1.3*d.wage/1.2),inc=c.tv+c.sp+Math.round(attendance(c)*c.price*.5),rep=clamp(c.rep-8,12,55)+repEdad(Y.edad),sue=sueldoDT(c,rep);
    h=barra(4,'yoclubs')+`<section class="pres" style="--a:${c.c1};--b:${c.c2}"><div class="pres-f"></div><div class="pres-e">${crest(c,132)}</div><h1>${esc(c.name)}</h1><p>${flag(c.cc,12)} ${esc(S.leagues[c.lg].nm)}, ${LG_BY_CC[c.cc].nm}</p></section>
    <p class="lema9">${esc(p.pf[1])}.</p>
    <h2 class="sec9">Lo que esperan de ti</h2><ol class="obj9">${p.l.map(([t,i])=>`<li class="i${i}"><small>${IMP[i]}</small><b>${esc(t)}</b></li>`).join('')}</ol>
    <h2 class="sec9">Las cuentas</h2><div class="cuen"><div class="gr"><small>Para fichar</small><b>${EUR(Math.max(c.budget,W*52*.4)*d.budget)}</b></div><div><small>Sueldos por semana</small><b>${EUR(W)}</b><em>límite ${EUR(lim)}</em></div><div><small>Ingresos por semana</small><b>${EUR(inc)}</b></div><div><small>Valor de la plantilla</small><b>${EUR(squadValue(c))}</b></div><div><small>${esc(c.stad)}</small><b>${c.cap.toLocaleString('es')}</b><em>asientos</em></div></div>
    <h2 class="sec9">Con quién cuentas</h2><div class="tres-j">${topJug(c).map(q=>`<div>${flag(q.nat,14)}<b>${q.ovr}</b><span>${esc(sname(q))}</span><small>${SPL[q.sp]||POSL[q.pos]}, ${q.age} años</small></div>`).join('')}</div>
    <h2 class="sec9">Dificultad</h2><div class="seg difs">${Object.entries(DIFFS).map(([k,x])=>`<button class="${u.diff===k?'on':''}" data-act="diff" data-v="${k}">${x.nm}</button>`).join('')}</div><p class="sub">${d.d}</p>
    <div class="fijo"><div class="ofer"><span>Tu sueldo<b>${EUR(sue)}</b>por semana, 3 años</span><button class="btn pri lg" data-act="firmar">Firmar</button></div></div>`;
  }
  $('#app').innerHTML=`<div class="setup alta9 s-${u.step}">${h}</div>`;
};
const nomCompleto=()=>{const Y=UI.setup.yo;return ((Y.nom||'').trim()+' '+(Y.ape||'').trim()).trim()||'Mánager';};
const creden=()=>{const Y=UI.setup.yo;return `<div class="cr-f">${flag(Y.nac,150)}</div><div class="cr-t"><small>Licencia de entrenador</small><b>${esc(Y.nom||'Tu nombre')}</b><strong>${esc(Y.ape||'Tu apellido')}</strong><span>${NAT[Y.nac].nm}, ${Y.edad} años</span></div>`;};
const pintaCred=()=>{const e=$('#creden');if(e)e.innerHTML=creden();};
/* la firma: contrato, nombre y sello antes de arrancar */
function firmaAnim(c,fin){
  const o=document.createElement('div');o.className='firma9';o.style.setProperty('--a',c.c1);o.innerHTML=`<div class="hoja"><small>Contrato</small><h2>${esc(c.name)}</h2><p>${esc(nomCompleto())} dirigirá al primer equipo durante tres temporadas.</p><div class="rub"><span>${esc(nomCompleto())}</span></div><div class="sello">${crest(c,96)}</div></div>`;document.body.appendChild(o);
  const re=matchMedia('(prefers-reduced-motion:reduce)').matches;setTimeout(()=>{fin();setTimeout(()=>o.remove(),re?0:350);o.classList.add('va');},re?250:2100);
}
startCareer=(f=>function(cid){
  const r=f.apply(this,arguments),u=UI.setup,Y=u&&u.yo;if(!Y||!S.mgr||S.mgr.yoOk)return r;const m=S.mgr,c=S.clubs[cid];Object.assign(m,{nac:Y.nac,nom:Y.nom,ape:Y.ape,edad:Y.edad,yoOk:1,rep:clamp(m.rep+repEdad(Y.edad),8,62)});
  if(m.dt){m.dt.ct={cid,w:sueldoDT(c),hasta:S.Y+3};}
  const p=UI.pv&&UI.pv[cid];if(p&&p.obj&&S.obj){const st=S.obj.st;S.obj=Object.assign({},p.obj,{lg:c.lg,st,hechos:{}});S.objR=p.R;S.objPrev=p.P;}UI.pv={};save();return r;})(startCareer);
clubesInteresados=(f=>function(n,alza){const l=f(n,alza),nac=S.mgr&&S.mgr.nac;if(!nac||l.some(c=>c.cc===nac)||Math.random()>.4)return l;const cur=userClub(),r=S.mgr.rep,q=S.clubs.filter(c=>c.cc===nac&&(!cur||c.id!==cur.id)&&c.rep<=r+6+(alza||0)&&c.rep>=r-12&&!l.includes(c)&&!S.inbox.some(m=>m.ty==='jobOffer'&&!m.done&&m.cid===c.id));if(q.length&&l.length)l[l.length-1]=pick(q);return l;})(clubesInteresados);
/* perfil: quién eres */
vCareer=(f=>function(){const h=f.apply(this,arguments),m=S.mgr;if(UI.sub.career!=='profile'||!m)return h;const i=h.indexOf('</div>',h.indexOf('class="subnav"'))+6;dtD();
  return h.slice(0,i)+`<div class="soy"><span>${flag(m.nac||m.cc||'ES',34)}</span><div><b>${esc(m.name)}</b><small>${NAT[m.nac]?NAT[m.nac].nm:''}, ${m.edad} años</small></div><button data-act="sub" data-g="career" data-v="dinero"><small>En el banco</small><b>${EUR(m.dt.din)}</b></button></div>`+h.slice(i);})(vCareer);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.v;
  if(!['ssel','jsel','jgo','jnew','jdel','yoazar','yonac','yosig','yovuelve','yoreg','yoclubs','verclub','firmar'].includes(a))return;e.stopImmediatePropagation();const u=UI.setup,ir=s=>{u.step=s;render();window.scrollTo(0,0);};
  const aJ=(i,h)=>{try{localStorage.setItem('gaffer.jaula.ranura',String(i+1));}catch(x){}location.href='jaula.html'+(h||'');};
  if(a==='ssel'){UI.sSel=+v;render();}else if(a==='jsel'){UI.jSel=+v;render();}else if(a==='jgo')aJ(+v);else if(a==='jnew')aJ(+v,'#nuevo');
  else if(a==='jdel'){const i=+v;ask('¿Borrar a este jugador? No se puede deshacer.',()=>{const s=jSuf(i);['gaffer.jaula3'+s,'gaffer.jaula'+s,'gaffer.jaula3'+s+'.no'].forEach(k=>localStorage.removeItem(k));UI.jSel=null;},'Borrar',true);}
  else if(a==='yoazar'){const n=nomRand(u.yo.nac);u.yo.nom=n[0];u.yo.ape=n[1];u.yo.mio=0;$('#yo_nom').value=n[0];$('#yo_ape').value=n[1];pintaCred();}
  else if(a==='yonac'){u.yo.nac=v;if(!u.yo.mio){const n=nomRand(v);u.yo.nom=n[0];u.yo.ape=n[1];$('#yo_nom').value=n[0];$('#yo_ape').value=n[1];}document.querySelectorAll('.flags .on').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});b.classList.add('on');b.setAttribute('aria-pressed','true');pintaCred();}
  else if(a==='yosig'){if(!(u.yo.nom||'').trim()||!(u.yo.ape||'').trim()){toast('Escribe tu nombre y tu apellido.');return;}u.mgr=nomCompleto();u.reg=regDe(u.yo.nac);ir('country');}
  else if(a==='yovuelve')ir('yo');else if(a==='yoreg'){u.reg=v;render();}else if(a==='yoclubs')ir('club');else if(a==='verclub'){u.idx=+v;ir('ficha');}
  else if(a==='firmar'){b.disabled=true;const c=S.clubs[u.idx];S.mres=[];firmaAnim(c,()=>beginCareer(u.idx,nomCompleto(),{diff:u.diff||'normal'},()=>{UI.tab='home';UI.menu=false;render();window.scrollTo(0,0);toast(`Bienvenido a ${c.name}.`);}));}
},true);
document.addEventListener('input',e=>{const t=e.target,u=UI.setup;if(!t||!u||!u.yo)return;
  if(t.id==='yo_nom'||t.id==='yo_ape'){u.yo[t.id==='yo_nom'?'nom':'ape']=t.value;u.yo.mio=1;pintaCred();}
  else if(t.id==='yo_edad'){u.yo.edad=+t.value;$('#yo_ev').textContent=t.value;$('#yo_et').textContent=edadTx(+t.value);pintaCred();}
  else if(t.id==='yo_q'){UI.flagQ=t.value;const q=strip(t.value).toLowerCase();document.querySelectorAll('.flags button').forEach(b=>{b.hidden=!!q&&!strip(NAT[b.dataset.v].nm).toLowerCase().includes(q);});}});
/* la portada que dibujó el arranque era la anterior */
if(!S||UI.menu)render();
