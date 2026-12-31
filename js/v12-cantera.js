"use strict";
/* ================= v9 · escuelas, semillero, torneos juveniles y ojeadores que aprenden el terreno =================
   Camino de un chico: escuela (12-14 años) → semillero, donde se le va conociendo → a los 15 puede entrar en la cantera. */
const METODO={toque:['Toque y pausa','MID','Mediocampistas y pase.',2,['MID']],presion:['Presión y carrera','FWD','Extremos y delanteros con motor.',0,['FWD']],muro:['Orden y duelo','DEF','Centrales, laterales y porteros.',4,['DEF','GK']],libre:['Talento libre','','Un poco de todo, más regate.',3,['GK','DEF','MID','FWD']]};
function red(){const c=userClub();if(!c||!S.ac)return null;if(!S.red||S.red.cid!==c.id){const q=perfilClub(c)[0];S.red={cid:c.id,esc:[],sem:[],met:q==='cantera'?'toque':'libre',uid:1,his:[]};const l=ciudades(c.cc);if(c.tier<=2||c.rep>30)S.red.esc.push({id:S.red.uid++,cc:c.cc,ciu:c.city,lvl:1,t0:S.t,n:0});for(let i=0;i<3;i++)chico(S.red.esc[0]||{cc:c.cc,lvl:1,id:0},true);}return S.red;}
const ciudades=cc=>{const o=[];S.clubs.forEach(x=>{if(x.cc===cc&&!o.includes(x.city))o.push(x.city);});return o;};
const escMax=()=>2+S.ac.lvl,semMax=()=>8+S.ac.lvl*4;
const escFuera=(cc)=>cc!==userClub().cc;
const escCoste=cc=>Math.round(Math.max(30000,wageBill(userClub())*(escFuera(cc)?2.6:1.3))/1e4)*1e4,escSube=e=>Math.round(escCoste(e.cc)*(1+e.lvl)/1e4)*1e4,escSem=e=>Math.round(wageBill(userClub())*.0035*e.lvl*(escFuera(e.cc)?1.5:1)/10)*10;
/* un chico nuevo: nadie sabe aún hasta dónde llega */
function chico(e,ya){
  const R=S.red;if(!R||R.sem.length>=semMax())return null;const N=NAT[e.cc]||{yq:1},yab=staffAbSafe('youth'),r=Math.random()/(.75+N.yq*.25),M=METODO[R.met]||METODO.libre;
  const pot=r<.015+e.lvl*.012+yab*.0006?ri(86,94):r<.12+e.lvl*.05?ri(77,86):r<.5?ri(68,77):ri(58,68),age=ya?ri(12,14):ri(12,13),pos=Math.random()<.45?pick(M[4]):pick(['GK','DEF','DEF','MID','MID','FWD','FWD']);
  const k={id:R.uid++,n:genName(e.cc),nat:e.cc,pos,age,pot,ovr:clamp(Math.round(20+(age-12)*5+(pot-70)*.25+gauss()*2),14,48),esc:e.id,rv:clamp(12+e.lvl*7+yab+ri(0,10),10,60),b:rnd(-1,1),beca:0,t:S.t};R.sem.push(k);e.n=(e.n||0)+1;return k;
}
const chPot=k=>{const w=Math.round((100-k.rv)/100*17),c=k.pot+Math.round(k.b*w*.6),a=clamp(c-w,40,96),b=clamp(c+w,45,97);return [Math.min(a,k.pot),Math.max(b,k.pot)];};
const chTx=k=>{const [a,b]=chPot(k);return a===b?String(a):`${a}–${b}`;},chMed=k=>{const [a,b]=chPot(k);return (a+b)/2;};
const becaCoste=k=>Math.round(Math.max(4000,wageBill(userClub())*.05*(chMed(k)>=82?2.2:1))/1e3)*1e3;
/* sube a la captación con su nombre, su posición y su techo */
function chicoSube(id){
  const R=red(),k=R.sem.find(x=>x.id===id);if(!k)return 'Ya no está en el semillero.';if(k.age<15)return 'Hasta los 15 años no puede entrar en la cantera.';if(acadFree()<=0)return 'La cantera está llena: sube, cede o libera a alguien.';
  const p=mkPlayer(k.pos,k.ovr,k.age,k.age,k.nat,S.user,{});Object.assign(p,{name:k.n,ovr:k.ovr,ovr0:k.ovr,pot:Math.max(k.pot,k.ovr+4),age:k.age,a:attrs(k.pos,k.ovr),w:300,ce:S.Y+3,known:k.rv>=92,wk:Math.round(k.rv/9),ymw:0,ym:0,yg:0,mentor:null,int:false,where:'acad',red:k.esc||1});
  if(k.pot>=82&&typeof givePs==='function')try{givePs(p);}catch(e){}S.players[p.id]=p;S.ac.list.push(p.id);R.sem=R.sem.filter(x=>x!==k);R.his.unshift({n:k.n,pid:p.id,Y:userYear()});if(R.his.length>30)R.his.length=30;return null;
}
function redSemana(){
  const R=red(),c=userClub();if(!R)return;const gasto=R.esc.reduce((s,e)=>s+escSem(e),0);if(gasto)c.caja=(c.caja||0)-gasto;const yab=staffAbSafe('youth');
  R.esc.forEach(e=>{if(Math.random()<.035+e.lvl*.025)chico(e);});
  R.sem.forEach(k=>{k.rv=Math.min(100,k.rv+.45+yab*.05+(k.beca?.6:0));if(Math.random()<.02*(k.beca?1.6:1)&&k.ovr<k.pot-10)k.ovr++;});
  /* otros clubes también miran */
  const q=R.sem.filter(k=>!k.beca&&k.rv>35&&chMed(k)>=78);if(q.length&&Math.random()<.05&&!S.inbox.some(m=>m.ty==='semrob'&&!m.done)){const k=pick(q),o=pick(S.clubs.filter(x=>x.id!==c.id&&x.rep>=Math.min(c.rep,70)&&x.tier===1));
    inbox({ty:'semrob',kid:k.id,cid:o.id,title:`${o.name} ronda a ${k.n}`,body:`${k.n}, ${k.age} años, de tu escuela. Han hablado con su familia. Una beca de ${EUR(becaCoste(k))} lo ata al club.`,exp:S.t+18,ch:[{k:'beca',l:'Dar la beca'},{k:'dejar',l:'Dejarlo marchar'}]});}
  torneoSemana();soplos();
}
MSG_TYPES.semrob=['Cantera','warn'];MSG_TYPES.torj=['Torneo juvenil','info'];DECISIONS.push('semrob','torj');
/* ---------- torneos juveniles ---------- */
const TORJ=[[2,'Torneo sub-16 de Carnaval','SUD'],[4,'Torneo sub-17 de Pascua','EUO'],[8,'Copa sub-17 del Sol','AFR'],[11,'Torneo sub-16 de Otoño','EUE'],[6,'Festival sub-15 del Pacífico','ASI'],[1,'Copa sub-17 del Caribe','NOR']];
function torneoSemana(){
  const d=dateOf(S.t),mo=d.getUTCMonth()+1,k=yOf(S.t)*100+mo;if(d.getUTCDate()>7||S.torT===k)return;const T=TORJ.find(x=>x[0]===mo);if(!T)return;S.torT=k;const c=userClub(),x=Math.round(Math.max(8000,wageBill(c)*.18)/1e3)*1e3;
  inbox({ty:'torj',reg:T[2],c:x,title:T[1],body:`Dos semanas de partidos con los mejores chicos de ${REGIONS[T[2]]}. Mandar a tu gente cuesta ${EUR(x)}.`,exp:S.t+12,ch:[{k:'ir',l:`Mandar ojeadores (${EUR(x)})`},{k:'no',l:'Este año no'}]});
}
function torneoJuega(m){
  const c=userClub(),R=red();if(fondos(c)<m.c)return 'No hay dinero para el viaje.';pagar(c,m.c);const sc=scoutsList(),b=sc.length?Math.max(...sc.map(s=>s.jp)):4,nats=NATS.filter(n=>n[2]===m.reg),n=2+Math.floor(b/6),l=[];
  for(let i=0;i<n;i++){const N=pick(nats.concat(nats.filter(q=>q[4]>=1.1))),k=chico({cc:N[0],lvl:1+b/6,id:0},true);if(!k)break;k.age=ri(13,15);k.ovr=clamp(k.ovr+(k.age-12)*4,18,54);k.rv=clamp(k.rv+b*1.5,20,85);k.tor=m.title;l.push(k);}
  if(!l.length)return 'El semillero está lleno: no caben más chicos.';const t=l.slice().sort((a,b)=>chMed(b)-chMed(a))[0];return `${l.length} chicos nuevos en el semillero. El que más gustó: ${t.n}, ${t.age} años, potencial ${chTx(t)}.`;
}
/* ---------- ojeadores: el terreno se aprende, y quien lo conoce oye cosas ---------- */
function soplos(){
  const c=userClub();scoutsList().forEach(s=>{const m=S.scout.miss[s.id];if(m&&m.nat)s.kn[m.nat]=Math.min(20,Math.round(((s.kn[m.nat]||3)+.12)*100)/100);
    if(Math.random()>.035+s.jp*.0015)return;const tier=Object.keys(s.kn).filter(n=>s.kn[n]>=11);if(!tier.length)return;
    const nat=pick(tier),l=playersOfCountry(nat).filter(p=>p&&p.nat===nat&&p.age<=18&&p.pot>=Math.max(76,c.skill-1)&&p.club!==S.user&&(p.club==null||!interes(p).no)&&p.where!=='retired'&&(S.know[p.id]||0)<45).sort((a,b)=>b.pot-a.pot);if(!l.length)return;
    const p=l[ri(0,Math.min(l.length-1,Math.max(0,6-Math.floor(s.jp/4))))];S.know[p.id]=Math.max(S.know[p.id]||0,46+Math.round(s.jp));S.kq[p.id]=[Math.max(s.ja,(S.kq[p.id]||[0])[0]),Math.max(s.jp,(S.kq[p.id]||[0,0])[1])];
    deliverReport(s,{nat,pids:[p.id],note:''});const x=S.inbox[0];if(x&&x.ty==='scoutrep'){x.title=`Soplo de ${s.nm}: ${p.name}`;x.body=`«Un conocido en ${NAT[nat].nm} no para de hablar de él.» ${p.age} años, ${POSL[p.pos]}, ${clubLabel(p)}. Potencial ${showPot(p)}. Casi nadie lo tiene en la agenda todavía.`;}});
}
respond=(f=>function(id,key){
  const m=S.inbox.find(x=>x.id===id);if(!m||m.done||(m.ty!=='semrob'&&m.ty!=='torj'))return f(id,key);
  if(m.ty==='torj'){if(key!=='ir'){m.done=true;save();return 'Otro año será.';}const t=torneoJuega(m);if(!/No hay dinero/.test(t))m.done=true;save();return t;}
  const R=red(),k=R&&R.sem.find(x=>x.id===m.kid);if(!k){m.done=true;return 'El chico ya no está en tu semillero.';}
  if(key==='beca'){const e=daBeca(k.id);if(e)return e;m.done=true;save();return `${k.n} se queda.`;}
  m.done=true;R.sem=R.sem.filter(x=>x!==k);if(k.pot>=80){const c=S.clubs[m.cid],p=mkPlayer(k.pos,k.ovr+8,16,16,k.nat,c.id,{});Object.assign(p,{name:k.n,pot:k.pot});S.players[p.id]=p;c.players.push(p.id);}save();return `${k.n} se va con ${clubName(m.cid)}.`;})(respond);
function daBeca(id){const R=red(),k=R.sem.find(x=>x.id===id),c=userClub();if(!k)return 'Ya no está.';if(k.beca)return 'Ya tiene beca.';const x=becaCoste(k);if(fondos(c)<x)return 'No hay dinero para la beca.';pagar(c,x);k.beca=1;return null;}
/* cumplen años el 1 de julio; con 16 sin subir, buscan otro sitio */
endSeason=(f=>function(){const c0=S.user,r=f.apply(this,arguments);if(S.user==null||S.user!==c0||!S.ac)return r;const R=red();if(!R)return r;
  R.sem.forEach(k=>{k.age++;k.ovr=clamp(k.ovr+ri(3,6)+(k.pot>=82?1:0),14,Math.min(62,k.pot-3));});const fuera=R.sem.filter(k=>k.age>16);R.sem=R.sem.filter(k=>k.age<=16);const l=R.sem.filter(k=>k.age>=15);
  if(l.length||fuera.length)inbox({ty:'info',title:'Semillero: cambio de curso',body:`${l.length?`${l.length} chicos ya tienen edad para la cantera. Decide en Cantera → Semillero antes de que cumplan 17.`:''}${fuera.length?` Se marchan ${fuera.length} que no subieron.`:''}`});
  joyasMundo();return r;})(endSeason);
/* cada verano aparece una docena de talentos en clubes modestos de todo el mundo: hay que encontrarlos */
function joyasMundo(){
  const cl=S.clubs.filter(c=>c.id!==S.user&&c.players.length<27&&c.rep<62);for(let i=0;i<12&&cl.length;i++){const c=pick(cl),p=c.players.map(j=>S.players[j]).filter(p=>p&&p.age<=18&&p.pot<80).sort((a,b)=>b.pot-a.pot)[0];if(p)p.pot=Math.max(p.pot,ri(83,91));}
}
weeklyTick=(f=>function(){const r=f.apply(this,arguments);if(S.user!=null&&S.ac)redSemana();return r;})(weeklyTick);
/* el método del club se nota en quién crece más */
devMult=(f=>function(p){const r=f(p),R=S.red;if(!R||R.cid!==S.user||!r)return r;const M=METODO[R.met];if(!M)return r;const k=R.met==='libre'?1.03:M[4].includes(p.pos)?1.14:.96;r.m*=k;if(k>1.1&&r.parts)r.parts.push({k:'Método',v:k,txt:`Encaja con el método «${M[0]}»: crece un 14 % más.`});return r;})(devMult);
/* las hornadas también dependen de las escuelas y del método */
genIntake=(f=>function(){f();const R=S.red;if(!R||R.cid!==S.user)return;const M=METODO[R.met],n=R.esc.reduce((s,e)=>s+e.lvl,0);S.ac.intake.forEach(p=>{if(Math.random()<n*.03)p.pot=clamp(p.pot+ri(1,4),p.ovr+6,95);if(R.met!=='libre'&&!M[4].includes(p.pos)&&Math.random()<.3){const pos=pick(M[4]);const q=mkPlayer(pos,p.ovr,p.age,p.age,p.nat,S.user,{});['pos','sp','alt','a','ps'].forEach(z=>{if(q[z]!==undefined)p[z]=q[z];});p.a=attrs(pos,p.ovr);}});})(genIntake);
/* ---------- pantallas ---------- */
function chCard(k){
  const [a,b]=chPot(k),gem=chMed(k)>=84,e=S.red.esc.find(x=>x.id===k.esc);
  return `<article class="can ${gem?'gem':''}"><div class="can-h quieto"><span class="edad"><b>${k.age}</b><small>años</small></span><div class="fic-id"><b class="ellip">${esc(k.n)}</b><small>${flag(k.nat,11)} ${POSL[k.pos]} · ${k.tor?esc(k.tor):e?`Escuela de ${esc(e.ciu||NAT[e.cc].nm)}`:'Pruebas'}</small></div><div class="can-p"><small>Potencial</small><b>${chTx(k)}</b></div></div>
   <div class="can-b" role="img" aria-label="Nivel ${k.ovr}, potencial entre ${a} y ${b}"><i class="n" style="width:${k.ovr}%"></i><i class="r" style="left:${a}%;width:${Math.max(1.5,b-a)}%"></i></div>
   <div class="fic-m"><span class="est">Nivel ${k.ovr}</span><span class="est">Lo conoces al ${Math.round(k.rv)} %</span>${k.beca?'<span class="est good">Becado</span>':''}</div>
   <div class="can-a">${k.age>=15?`<button class="btn sm pri" data-act="chsube" data-id="${k.id}">Subir a la cantera</button>`:`<button class="btn sm" disabled>Cantera a los 15</button>`}${k.beca?'':`<button class="btn sm" data-act="chbeca" data-id="${k.id}">Beca ${EUR(becaCoste(k))}</button>`}<button class="btn sm danger" data-act="chfuera" data-id="${k.id}">Descartar</button></div></article>`;
}
function vSemillero(){
  const R=red(),o=UI.semO||'pot',l=R.sem.slice().sort((a,b)=>o==='age'?b.age-a.age||chMed(b)-chMed(a):chMed(b)-chMed(a));
  return `<div class="dbar tres"><div><small>Chicos</small><b>${R.sem.length} de ${semMax()}</b></div><div><small>Con edad de subir</small><b>${R.sem.filter(k=>k.age>=15).length}</b></div><div><small>Becados</small><b>${R.sem.filter(k=>k.beca).length}</b></div></div>
  <div class="seg">${[['pot','Mejor potencial'],['age','Más cerca de subir']].map(([k,t])=>`<button class="${o===k?'on':''}" data-act="semo" data-v="${k}">${t}</button>`).join('')}</div>
  ${l.map(chCard).join('')||'<div class="empty">Todavía no hay nadie. Abre escuelas y manda ojeadores a los torneos juveniles.</div>'}`;
}
function vEscuelas(){
  const R=red(),c=userClub(),cc=UI.escCC||c.cc,ya=R.esc.map(e=>e.cc+e.ciu),cs=ciudades(cc).filter(x=>!ya.includes(cc+x)).slice(0,24),full=R.esc.length>=escMax(),sal=R.his.map(h=>S.players[h.pid]).filter(p=>p&&p.where!=='retired');
  return `<div class="dbar tres"><div><small>Escuelas</small><b>${R.esc.length} de ${escMax()}</b></div><div><small>Coste semanal</small><b>${EUR(R.esc.reduce((s,e)=>s+escSem(e),0))}</b></div><div><small>Chicos hallados</small><b>${R.esc.reduce((s,e)=>s+(e.n||0),0)}</b></div></div>
  <div class="escs">${R.esc.map(e=>`<div class="escu"><span class="lv" aria-label="Nivel ${e.lvl} de 3">${[1,2,3].map(i=>`<i class="${i<=e.lvl?'on':''}"></i>`).join('')}</span><div><b>${esc(e.ciu||NAT[e.cc].nm)}</b><small>${flag(e.cc,11)} ${NAT[e.cc].nm} · ${e.n||0} chicos · ${EUR(escSem(e))}/sem</small></div><div class="bt">${e.lvl<3?`<button class="btn sm" data-act="escup" data-id="${e.id}">Mejorar ${EUR(escSube(e))}</button>`:'<span class="est good">Al máximo</span>'}<button class="btn sm danger" data-act="escdel" data-id="${e.id}">Cerrar</button></div></div>`).join('')||'<div class="empty">No tienes escuelas. Cada una busca chicos de 12 y 13 años en su ciudad.</div>'}</div>
  <div class="panel"><div class="hd"><h2>Abrir una escuela</h2></div>${full?`<p class="sub">Con academia de nivel ${S.ac.lvl} caben ${escMax()}. Amplía la academia para abrir más.</p>`:`<div class="fdos"><label>País<select id="esc_cc">${LEAGUES.slice().sort((a,b)=>a.nm.localeCompare(b.nm,'es')).map(L=>`<option value="${L.cc}" ${L.cc===cc?'selected':''}>${L.nm}</option>`).join('')}</select></label><label>Ciudad<select id="esc_ciu">${cs.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label></div><p class="sub">Cantera del país: ${'★'.repeat(clamp(Math.round((NAT[cc].yq-.4)*4.5),1,5))}${escFuera(cc)?'. Fuera de tu país cuesta el doble, pero abre otro mercado.':''}</p><button class="btn pri wide" data-act="escnew">Abrir por ${EUR(escCoste(cc))}</button>`}</div>
  <div class="panel"><div class="hd"><h2>Método de trabajo</h2></div><div class="dosv">${Object.entries(METODO).map(([k,m])=>`<button class="${R.met===k?'on':''}" data-act="escmet" data-v="${k}"><b>${m[0]}</b><small>${m[2]}</small></button>`).join('')}</div></div>
  ${sal.length?`<div class="panel"><div class="hd"><h2>Salieron de tus escuelas</h2></div>${sal.slice(0,10).map(p=>`<div class="kv" data-act="player" data-id="${p.id}"><span>${esc(p.name)} <span class="sub">${p.age} años</span></span><b>${p.ovr} · ${esc(p.where==='acad'?'Cantera':clubLabel(p))}</b></div>`).join('')}</div>`:''}`;
}
vAcad=(f=>function(){
  const k=UI.sub.acad,mine=k==='semi'||k==='esc';if(mine)UI.sub.acad='squad';let h;try{h=f.apply(this,arguments);}finally{UI.sub.acad=k;}
  const R=red(),n=R?R.sem.filter(x=>x.age>=15).length:0,b=(v,l)=>`<button role="tab" class="${k===v?'on':''}" aria-selected="${k===v}" data-act="sub" data-g="acad" data-v="${v}">${l}</button>`;
  h=h.replace(/(<div class="subnav"[^>]*>\s*<button[^]*?<\/button>)/,m=>(mine?m.replace('class="on"','class=""').replace('aria-selected="true"','aria-selected="false"'):m)+b('semi','Semillero'+(n?` (${n})`:''))+b('esc','Escuelas'));
  if(!mine)return h;return h.slice(0,h.indexOf('</div>',h.indexOf('class="subnav"'))+6)+(k==='semi'?vSemillero():vEscuelas());})(vAcad);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S||S.user==null)return;const a=b.dataset.act,id=+b.dataset.id;if(!['chsube','chbeca','chfuera','semo','escup','escdel','escnew','escmet'].includes(a))return;e.stopImmediatePropagation();const R=red(),c=userClub(),fin=t=>{if(t)toast(t);save();render();};
  if(a==='semo'){UI.semO=b.dataset.v;render();}else if(a==='chsube'){const k=R.sem.find(x=>x.id===id);fin(chicoSube(id)||`${k.n} ya entrena con la cantera.`);}else if(a==='chbeca')fin(daBeca(id)||'Beca concedida: nadie se lo lleva.');
  else if(a==='chfuera'){R.sem=R.sem.filter(x=>x.id!==id);fin();}else if(a==='escmet'){R.met=b.dataset.v;fin(`Método: ${METODO[R.met][0].toLowerCase()}.`);}
  else if(a==='escup'){const x=R.esc.find(q=>q.id===id),v=escSube(x);ask(`¿Mejorar la escuela de ${x.ciu} por ${EUR(v)}?`,()=>{if(fondos(c)<v){toast('No hay dinero.');return;}pagar(c,v);x.lvl++;toast('Escuela mejorada.');save();},'Mejorar');}
  else if(a==='escdel'){const x=R.esc.find(q=>q.id===id);ask(`¿Cerrar la escuela de ${x.ciu}? Los chicos del semillero se quedan.`,()=>{R.esc=R.esc.filter(q=>q!==x);save();},'Cerrar',true);}
  else if(a==='escnew'){const cc=UI.escCC||c.cc,ciu=($('#esc_ciu')||{}).value,v=escCoste(cc);if(R.esc.length>=escMax())return;if(!ciu)return toast('Elige una ciudad.');ask(`¿Abrir una escuela en ${ciu} por ${EUR(v)}?`,()=>{if(fondos(c)<v){toast('No hay dinero.');return;}pagar(c,v);const n={id:R.uid++,cc,ciu,lvl:1,t0:S.t,n:0};R.esc.push(n);const k=chico(n);toast(k?`Escuela abierta. El primer día aparece ${k.n}, ${k.age} años.`:'Escuela abierta.');save();},'Abrir');}
},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='esc_cc'){UI.escCC=e.target.value;render();}});
