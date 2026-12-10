"use strict";
/* ================= pantallas de rumores, charla del descanso, derbi y desafíos ================= */
const RETO_SLOT=NSLOTS; /* ranura aparte: nunca pisa una carrera */

function rumorsHTML(){
  const list=rumState().list,res={yes:['Se cumplió','good'],no:['No pasó nada','']};
  return `<div class="panel"><div class="hd"><h2>Rumores</h2><span class="sub">Los últimos 30</span></div>${list.map(r=>`<div class="news"><span class="w">${fmtD(r.t)}</span><span>${esc(r.txt)} <span class="chip ${r.res?res[r.res][1]:'acc'}">${r.res?res[r.res][0]:'En el aire'}</span></span></div>`).join('')||'<p class="sub">Todavía no se oye nada. Los rumores llegan semana a semana.</p>'}</div>`;
}

function derbyHTML(full){
  const c=userClub();if(!c||c.rival==null)return '';
  const r=derbyRec(c.rival),n=r.w+r.d+r.l,line=n?`${r.w}G ${r.d}E ${r.l}P · goles ${r.gf}-${r.ga}`:'Primer derbi';
  if(!full)return line;
  return `<h3 style="margin-top:12px">Historia del derbi</h3><div class="sub">${line}${r.unb>=2?` · ${r.unb} sin perder`:''}${r.lost>=2?` · ${r.lost} derrotas seguidas`:''}</div>`;
}

const TALKS=[['push','Apretar'],['calm','Calmar'],['press','Más presión'],['low','Bajar el bloque']];
const _nwHT=renderHT;
renderHT=function(){
  _nwHT.apply(this,arguments);
  const ms=UI.ms,box=$('#mPanel .panel');if(!box)return;
  box.querySelector('.hd').insertAdjacentHTML('afterend',`<div class="lbl">Charla del descanso</div>${ms.talk?`<p style="margin:6px 0 10px">${esc(ms.talk)}</p>`:`<div class="row" style="margin:6px 0 10px;flex-wrap:wrap">${TALKS.map(([k,l])=>`<button class="btn sm" data-act="talk" data-v="${k}">${l}</button>`).join('')}</div>`}`);
};

function mRetos(){
  const sc=retoScores(),day=dailyReto(),q=parseReto(day),saved=slotsMeta().list[RETO_SLOT],best=k=>sc[k]?` · mejor: ${sc[k].score}${sc[k].ok?' ✓':''}`:'';
  return modalShell('Desafíos',`${saved?`<div class="row spread" style="margin-bottom:12px"><span class="sub">En curso: ${esc(saved.club||'')}</span><button class="btn sm pri" data-act="continue" data-v="${RETO_SLOT}">Continuar</button></div>`:''}
   <div class="msg"><b>Reto de hoy · ${RETOS[q.type].nm}</b><div class="sub">${RETOS[q.type].goal}${best(day)}</div><button class="btn sm pri" data-act="reto" data-v="${day}">Jugar ${day}</button></div>
   ${Object.entries(RETOS).map(([k,r])=>`<div class="msg"><b>${r.nm}</b><div class="sub">${r.goal}</div><button class="btn sm" data-act="retonew" data-v="${k}">Nuevo</button></div>`).join('')}
   <div class="row" style="gap:8px;margin-top:10px"><input id="retocode" aria-label="Código de desafío" placeholder="Código, p. ej. S-1A2B3C" maxlength="9"><button class="btn sm" data-act="retoplay">Jugar código</button></div>
   ${Object.keys(sc).length?`<div class="lbl" style="margin-top:12px">Tus resultados</div>${Object.entries(sc).slice(-10).map(([k,v])=>`<div class="kv"><span>${esc(k)}</span><b>${+v.score}${v.ok?' ✓':''}</b></div>`).join('')}`:''}`);
}
const _nwModal=renderModal;
renderModal=function(){if(UI.m&&UI.m.type==='retos'){$('#modalRoot').innerHTML=mRetos();return;}return _nwModal.apply(this,arguments);};

function playReto(code){
  if(!parseReto(code)){toast('Ese código no es válido.');return;}
  const go=async()=>{
    if(S)await flushSave();
    UI.m=null;$('#modalRoot').innerHTML='';toast('Preparando el desafío…');
    setTimeout(()=>{buildReto(code,RETO_SLOT);UI.menu=false;UI.tab='home';save();render();toast(RETOS[S.ch.type].goal);},60);
  };
  if(slotsMeta().list[RETO_SLOT])ask('Ya hay un desafío guardado: se sustituirá. ¿Continuar?',go,'Sustituir');else go();
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='retos')openModal({type:'retos'});
  else if(a==='reto')playReto(v);
  else if(a==='retonew')playReto(retoCode(v,Math.floor(Math.random()*2e9)));
  else if(a==='retoplay')playReto(($('#retocode')||{}).value);
  else if(a==='talk'&&UI.ms&&!UI.ms.talk){UI.ms.talk=teamTalk(UI.ms.M,UI.ms.side,v);renderHT();}
  else if(a==='continue'&&+v===RETO_SLOT){UI.m=null;$('#modalRoot').innerHTML='';}
});
/* la pestaña activa no se queda fuera de la pantalla */
const _nwRender=render;
render=function(){_nwRender.apply(this,arguments);const on=document.querySelector('.subnav .on');if(on&&typeof on.offsetLeft==='number'){const n=on.parentElement;n.scrollLeft=on.offsetLeft-n.offsetLeft-(n.clientWidth-on.offsetWidth)/2;}};
if(!S)render();
