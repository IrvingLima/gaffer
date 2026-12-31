"use strict";
/* ================= moral por jugador y plan de entrenamiento individual (propuestas a validar) ================= */
const MAX_PLANS=5;
function moraleWeek(){const c=userClub();if(c)moraleClub(c,true);}
/* mismas reglas para todas las plantillas: cuenta quien ha jugado hace poco */
function moraleClub(c,mine){
  const pl=c.players.map(i=>S.players[i]).filter(Boolean);if(!pl.length)return;
  const sorted=pl.slice().sort((a,b)=>b.ovr-a.ovr),cut=sorted[Math.floor(sorted.length*0.5)]?sorted[Math.floor(sorted.length*0.5)].ovr:50;
  const form=(c.form5||[]).slice(-3),res=form.reduce((s,x)=>s+(x==='W'?1:x==='L'?-1:0),0);
  const mo=dateOf(S.t).getUTCMonth()+1;
  pl.forEach(p=>{
    if(p.mo==null)p.mo=70;
    let d=0;const why=[];
    const played=playsLately(p),onBreak=!c.lastT||S.t-c.lastT>16;
    if(onBreak){}else if(played){d+=1.4;why.push(['up','Es titular y juega']);}
    else if(!played&&p.ovr>=cut&&!p.inj){d-=2.2;why.push(['dn','Merece jugar más y no lo hace']);}
    else if(!played&&p.age<=21){d-=0.8;why.push(['dn','Quiere minutos para crecer']);}
    if(res>0){d+=0.5*res;why.push(['up','Buenos resultados del equipo']);}else if(res<0){d+=0.5*res;why.push(['dn','Malos resultados del equipo']);}
    if(p.ovr>=65&&p.w<wageOf(p)*0.75){d-=1;why.push(['dn','Cobra menos de lo que vale']);}
    if(p.ce<=expY(p)&&mo>=3&&mo<=6){d-=0.6;why.push(['dn','Su contrato termina en junio']);}
    d+=(70-p.mo)*0.05;
    p.mo=clamp(Math.round((p.mo+d)*10)/10,0,100);
    if(mine)p.mr=why.slice(0,3);
  });
}
const moraleFactor=p=>p.mo==null?1:1+0.0006*(p.mo-70);
const moraleLabel=m=>m>=80?'Entusiasmado':m>=60?'Contento':m>=40?'Neutral':m>=25?'Descontento':'Quiere salir';
function moraleHTML(p){
  if(p.mo==null||p.club!==S.user)return '';
  return `<div class="evol"><div class="row spread" style="margin-bottom:6px"><b>Moral</b><span class="chip ${p.mo>=60?'good':p.mo>=40?'':'bad'}">${moraleLabel(p.mo)} · ${Math.round(p.mo)}</span></div><div class="bar ${p.mo<30?'low':p.mo<55?'mid':''}"><i style="width:${p.mo}%"></i></div>
   ${(p.mr||[]).map(r=>`<div class="why ${r[0]==='up'?'good':'bad'}">${esc(r[1])}</div>`).join('')}<div class="sub" style="margin-top:4px">Con la moral baja rinde hasta un 4 % menos; alta, hasta un 2 % más.</div></div>`;
}
/* ---------- plan individual: 5 plazas que se pueden pasar de un jugador a otro sin salir de la ficha ---------- */
const planL=p=>p.pos==='GK'?ATTL.gk:ATTL.out,planOn=p=>!!p&&p.plan!=null&&p.club===S.user&&p.where==='first';
const planes=()=>userClub()?userClub().players.map(i=>S.players[i]).filter(planOn):[];
/* el plan acelera el crecimiento: a quien ya no crece no le sirve */
const planNo=p=>p.age>29?`Con ${p.age} años ya no crece`:p.ovr>=p.pot?'Ya llegó a su techo':'';
const planChip=p=>planOn(p)?`<span class="plm ${planNo(p)?'no':''}" title="Plan individual">Plan ${planL(p)[p.plan]}</span>`:'';
function planHTML(p){
  if(p.club!==S.user||p.where!=='first')return '';
  const L=planL(p),l=planes(),lleno=l.length>=MAX_PLANS&&p.plan==null,ask=UI.plan&&UI.plan.id===p.id&&lleno?UI.plan.at:null,no=planNo(p);
  return `<div class="evol plan13"><div class="row spread"><b>Plan individual</b><span class="sub">${l.length} de ${MAX_PLANS} plazas</span></div>
   <p class="sub">${no?`<b class="warn">${no}: el plan no le ayudaría.</b>`:p.plan!=null?`Crece un 50 % más rápido y mejora ${L[p.plan]}.`:'Elige qué reforzar. Crecerá un 50 % más rápido.'}</p>
   <div class="plat" role="group" aria-label="Atributo que refuerza">${L.map((n,i)=>`<button class="${p.plan===i||ask===i?'on':''}" aria-pressed="${p.plan===i}" data-act="plset" data-id="${p.id}" data-v="${i}">${n}<small>${p.a[i]}</small></button>`).join('')}</div>
   ${p.plan!=null?`<button class="btn sm" data-act="plset" data-id="${p.id}" data-v="">Quitar el plan</button>`:''}
   ${ask!=null?`<div class="plsw"><b>Las ${MAX_PLANS} plazas están ocupadas. ¿A quién se la quitas?</b>${l.slice().sort((a,b)=>(planNo(b)?1:0)-(planNo(a)?1:0)||(a.pot-a.ovr)-(b.pot-b.ovr)).map(q=>`<button data-act="plswap" data-id="${p.id}" data-v="${q.id}">${posTag(q.pos,q)}<span><b>${esc(q.name)}</b><small class="${planNo(q)?'warn':''}">${planL(q)[q.plan]}, ${q.age} años. ${planNo(q)||`Puede subir ${q.pot-q.ovr}`}</small></span><i>Pasar</i></button>`).join('')}<button class="btn sm" data-act="plno">Cancelar</button></div>`:''}</div>`;
}
/* franja de la plantilla: quién ocupa cada plaza */
function planFranja(){
  const l=planes();return `<div class="plfr"><div class="row spread"><b>Planes individuales</b><span class="sub">${l.length} de ${MAX_PLANS}</span></div><div class="plfs">${l.map(p=>`<button data-act="player" data-id="${p.id}" class="${planNo(p)?'no':''}"><b class="ellip">${esc(shortName(p,12))}</b><small>${planNo(p)?'No le sirve':planL(p)[p.plan]}</small></button>`).join('')}${l.length<MAX_PLANS?`<span class="vac">${MAX_PLANS-l.length} libre${MAX_PLANS-l.length===1?'':'s'}</span>`:''}</div>${l.length?'':'<p class="sub">Asígnalos desde la ficha de cada jugador.</p>'}</div>`;
}
/* quien se va o está en la cantera no conserva su plan, y nunca hay más de las plazas permitidas */
function planLimpia(){
  if(!S||S.user==null)return;Object.values(S.players).forEach(p=>{if(p.plan!=null&&!planOn(p))delete p.plan;});planes().slice(MAX_PLANS).forEach(p=>{delete p.plan;});
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act="plset"],[data-act="plswap"],[data-act="plno"]');if(!b||!S||S.user==null)return;e.stopImmediatePropagation();e.preventDefault();
  const a=b.dataset.act,p=S.players[+b.dataset.id],caja=document.querySelector('.modal .box'),y=caja?caja.scrollTop:0,fin=t=>{if(t){save();toast(t);render();}else renderModal();const c=document.querySelector('.modal .box');if(c)c.scrollTop=y;};
  if(a==='plno'){UI.plan=null;return fin();}if(!p)return;
  if(a==='plset'){
    if(b.dataset.v===''){delete p.plan;UI.plan=null;return fin('Plan retirado. Queda una plaza libre.');}
    const v=+b.dataset.v;if(p.plan==null&&planes().length>=MAX_PLANS){UI.plan={id:p.id,at:v};return fin();}
    p.plan=v;UI.plan=null;return fin(`${sname(p)} refuerza ${planL(p)[v]}.`);}
  const q=S.players[+b.dataset.v];if(!q||!UI.plan||UI.plan.id!==p.id)return;delete q.plan;p.plan=UI.plan.at;UI.plan=null;fin(`${sname(q)} deja su plaza a ${sname(p)}.`);
},true);
