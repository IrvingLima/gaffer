"use strict";
/* ================= partido: crónica en directo con mapa de tiros (sustituye al campo con puntos) ================= */
const shotHash=e=>{let h=(e.m*73856093)^((e.pid||0)*19349663)^((e.xg||0.1)*1e4|0);h=(h^(h>>>13))*1274126177;return Math.abs(h^(h>>>16));};
function shotXY(e){
  const h=shotHash(e),near=1-Math.min(0.95,(e.xg||0.1)*1.6),depth=4+(h%1000)/1000*(8+near*18),lat=((h>>>10)%1000)/1000*2-1;
  const x=e.home?105-depth:depth,y=34+lat*(6+near*13);return [x,Math.max(6,Math.min(62,y))];
}
function shotPitchSVG(){
  return `<svg viewBox="0 0 105 68" class="shotmap" id="p2d" role="img" aria-label="Mapa de tiros del partido"><rect x="1" y="1" width="103" height="66" rx="2" class="pl"/><path d="M52.5 1v66" class="pl"/><circle cx="52.5" cy="34" r="9" class="pl"/>
   <rect x="1" y="14" width="16" height="40" class="pl"/><rect x="88" y="14" width="16" height="40" class="pl"/><rect x="1" y="25" width="5" height="18" class="pl"/><rect x="99" y="25" width="5" height="18" class="pl"/><rect class="goalfx" x="1" y="1" width="103" height="66"/><g id="shots"></g></svg>`;
}
function addShot(e){
  if(!(e.t==='goal'||e.t==='save'||e.t==='miss'))return;
  const g=$('#shots');if(!g)return;const ms=UI.ms,M=ms.M,hc=M.tc?M.tc.h:S.clubs[M.hid],ac=M.tc?M.tc.a:S.clubs[M.aid],c=e.home?hc:ac,[x,y]=shotXY(e),r=1.3+(e.xg||0.1)*7;
  const ns='http://www.w3.org/2000/svg',pos=document.createElementNS(ns,'g'),el=document.createElementNS(ns,'g');pos.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);el.setAttribute('class','shot '+e.t);pos.appendChild(el);
  const kc=kitColors(hc,ac)[e.home?0:1];const dot=document.createElementNS(ns,'circle');dot.setAttribute('r',r.toFixed(2));dot.setAttribute('fill',e.t==='miss'?'transparent':kc);dot.setAttribute('stroke',e.t==='miss'?mixHex(kc,'#ffffff',.45):'#fff');dot.setAttribute('stroke-width',e.t==='goal'?'.9':'.6');
  el.appendChild(dot);
  if(e.t==='goal'){const ring=document.createElementNS(ns,'circle');ring.setAttribute('r',(r+1.5).toFixed(2));ring.setAttribute('class','ring');ring.setAttribute('stroke',kc);el.appendChild(ring);}
  g.appendChild(pos);
}
function pulseHTML(){
  return `<div class="pulse"><div class="row spread"><span class="lbl" id="mPossH">50%</span><span class="lbl">Posesión</span><span class="lbl" id="mPossA">50%</span></div>
   <div class="possbar"><i id="mPoss" style="width:50%"></i></div>
   <div class="row spread" style="margin-top:6px"><span class="num sm" id="mXgH">0.00</span><span class="lbl">xG · tiros</span><span class="num sm" id="mXgA">0.00</span></div></div>`;
}
function updatePulse(){
  const ms=UI.ms,M=ms.M;if(!$('#mPoss'))return;
  if(typeof renderMatchTab==='function')renderMatchTab();
  const ph=Math.round(M.pw/Math.max(1,M.m)*100);
  $('#mPoss').style.width=ph+'%';$('#mPossH').textContent=ph+'%';$('#mPossA').textContent=(100-ph)+'%';
  $('#mXgH').textContent=`${M.hx.toFixed(2)} · ${M.hs}`;$('#mXgA').textContent=`${M.ax.toFixed(2)} · ${M.as}`;
}
function drawMatch(){
  const ms=UI.ms,M=ms.M,hc=M.tc?M.tc.h:S.clubs[M.hid],ac=M.tc?M.tc.a:S.clubs[M.aid];
  let pauseHTpref=true;try{pauseHTpref=localStorage.getItem('gaffer.htpause')!=='0';}catch(e){}
  ms.pauseHT=pauseHTpref;
  const tm=c=>`<div class="tm">${crest(c,38)}<span>${esc(c.name)}</span></div>`;
  $('#modalRoot').innerHTML=`<div class="modal mmatch" role="dialog" aria-modal="true" aria-label="Partido"><div class="box wide mbox">
   <header class="mtop"><div class="lbl mcomp">${esc(M.nt?'Selecciones · '+M.ntFix.label:M.youth?'Liga juvenil':S.pend&&S.pend.nm?S.pend.nm+' · '+S.pend.rn:leagueOf(S.user).nm)}${(userClub().rival===M.hid||userClub().rival===M.aid)?' · DERBI · '+derbyHTML():''}</div>
     <div class="score">${tm(hc)}<div class="mcenter"><div class="res" id="mScore" aria-live="polite">0-0</div><span class="mmin" id="mMin">Min 0'</span></div>${tm(ac)}</div>
     <div class="timeline"><i id="mBar" style="width:0"></i><s></s></div>
     <div class="seg mtabs" role="tablist" aria-label="Vista del partido">${[['live','En directo'],['stats','Estadísticas'],['players','Jugadores']].map(([k,l])=>`<button role="tab" class="${(ms.tab||'live')===k?'on':''}" data-act="mtab" data-v="${k}">${l}</button>`).join('')}</div></header>
   <div class="mbody" id="mBody"><div id="mPanel"></div>
     <div id="mt-live" ${(ms.tab||'live')==='live'?'':'hidden'}>${shotPitchSVG()}${pulseHTML()}<div class="feed" id="mFeed" tabindex="0" aria-label="Cronología"></div></div><div id="mt-extra" ${(ms.tab||'live')==='live'?'hidden':''}></div></div>
   <footer class="matchctl">
     <div class="mplay"><button class="mbig" id="mPause" data-act="mpause" aria-label="Pausar o reanudar">${ms.paused?'▶':'⏸'}</button>
       <div class="speed" id="mSpeed" role="group" aria-label="Velocidad">${[0.5,1,2,4].map(v=>`<button class="btn ${ms.speed===v?'on':''}" data-act="mspeed" data-v="${v}">${v}×</button>`).join('')}</div></div>
     <div class="mjump"><button class="btn" id="mHT" data-act="mtoht">${ic('clock','sm')} Al descanso</button><button class="btn" id="mSkip" data-act="mskip">${ic('arrow','sm')} Al final</button></div>
     <div class="mopts"><button class="mchip ${M.keyOn?'on':''}" id="mKey" data-act="mkeytoggle" aria-pressed="${!!M.keyOn}" title="Juegas solo las ocasiones de más peso">${ic('star','sm')} Momentos clave</button>
       <label class="chk mchip"><input type="checkbox" id="mHTpref" ${pauseHTpref?'checked':''}> Pausa al descanso</label></div>
     <button class="btn pri" id="mClose" data-act="mend" disabled>Continuar</button></footer></div></div>`;
  /* cuando aparece un aviso (descanso, momento clave, resumen), se muestra arriba */
  const panel=$('#mPanel');if(panel&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(panel.innerHTML){const body=$('#mBody');if(body)body.scrollTop=0;}}).observe(panel,{childList:true});
  refreshAll();
}
function refreshAll(){
  const ms=UI.ms,M=ms.M;if(!M)return;const f=$('#mFeed');
  if(f)f.innerHTML=M.ev.slice().reverse().map(evLine).join('');
  const g=$('#shots');if(g){g.innerHTML='';M.ev.forEach(addShot);}
  const sc=$('#mScore');if(sc)sc.textContent=`${M.hg}-${M.ag}`;
  const mn=$('#mMin');if(mn)mn.textContent=`Min ${M.m}'${M.m>90?' (prórroga)':''}`;
  const b=$('#mBar');if(b)b.style.width=(M.m/(ms.lim||90)*100)+'%';updatePulse();
}
function moveBall(){}
function matchTick(){
  if(!$("#mScore")){clearInterval(UI.mt);UI.mt=null;return;} /* la ventana ya no está */
  const ms=UI.ms;if(!ms||ms.done)return;const M=ms.M;
  const before=M.ev.length;runMinutes(M,M.m+1);
  if(M.keyPending){clearInterval(UI.mt);UI.mt=null;ms.paused=true;showKey();return;}
  for(let i=before;i<M.ev.length;i++){feedAdd(M.ev[i]);addShot(M.ev[i]);if(M.ev[i].t==='goal'){const s=$('#p2d');if(s){s.classList.add('goal');setTimeout(()=>s.classList.remove('goal'),900);}}}
  const lim=ms.lim||90;
  $('#mScore').textContent=`${M.hg}-${M.ag}`;$('#mMin').textContent=`Min ${M.m}'${M.m>90?' (prórroga)':''}`;$('#mBar').style.width=(M.m/lim*100)+'%';updatePulse();
  if(M.m===45&&!ms.ht){ms.ht=true;if(ms.pauseHT){pauseHT();return;}}
  if(M.m>=90&&!ms.etChk){ms.etChk=true;if(needsDeciderUI(M)){ms.lim=120;feedAdd({m:90,t:'inj',home:true,txt:'Empate: se juega la prórroga.'});}}
  if(M.m>=(ms.lim||90))endMatchUI();
}
/* simular de golpe hasta el final (sin parar en el descanso) */
function simToEnd(){
  const ms=UI.ms;if(!ms||ms.done)return;clearInterval(UI.mt);UI.mt=null;ms.paused=false;const M=ms.M;
  $('#mPanel').innerHTML='';
  if(M.keyPending)resolveKey(M,null);
  runAuto(M,90);ms.ht=true;ms.etChk=true;
  if(needsDeciderUI(M)){ms.lim=120;M.ev.push({m:90,t:'inj',home:true,txt:'Empate: se juega la prórroga.'});runAuto(M,120);}
  refreshAll();endMatchUI();
}
function simToHT(){
  const ms=UI.ms;if(!ms||ms.done||ms.ht)return;clearInterval(UI.mt);UI.mt=null;
  if(ms.M.keyPending)resolveKey(ms.M,null);
  runAuto(ms.M,45);ms.ht=true;refreshAll();pauseHT();
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!UI.ms||!UI.m||UI.m.type!=='match')return;const a=b.dataset.act;
  if(a==='mskip'||a==='mskipyes'){const M=UI.ms.M;
    if(a==='mskip'&&M.keyOn&&!UI.ms.done&&(M.keyCount||0)<6){clearInterval(UI.mt);UI.mt=null;UI.ms.paused=true;
      $('#mPanel').innerHTML=`<div class="panel" style="margin-top:12px"><div class="hd"><h2>¿Ir al final?</h2></div><p class="sub">Las ocasiones clave que queden las decidirá tu asistente con la opción segura. En el resumen aparecerán como «asistente».</p><div class="row" style="gap:8px;justify-content:flex-end"><button class="btn" data-act="mpause">Seguir jugando</button><button class="btn pri" data-act="mskipyes">Simular hasta el final</button></div></div>`;}
    else simToEnd();
    e.stopImmediatePropagation();e.preventDefault();return;}
  if(a==='mtoht'){simToHT();e.stopImmediatePropagation();e.preventDefault();return;}
  if(a==='mpause'){const ms=UI.ms;if(ms.done)return;if(ms.paused){ms.paused=false;b.textContent='⏸';$('#mPanel').innerHTML='';startTimer();}else if(!ms.paused){ms.paused=true;clearInterval(UI.mt);UI.mt=null;b.textContent='▶';}e.stopImmediatePropagation();e.preventDefault();return;}
},true);
document.addEventListener('change',e=>{
  if(e.target&&e.target.id==='mHTpref'){try{localStorage.setItem('gaffer.htpause',e.target.checked?'1':'0');}catch(x){}if(UI.ms)UI.ms.pauseHT=e.target.checked;}
});

/* ---- momentos clave ---- */
function showKey(){
  const ms=UI.ms,M=ms.M;if(!M.keyPending)return;
  const k=M.keyPending,info=keyOptions(M);
  if(ms.tab&&ms.tab!=='live'){const tb=document.querySelector('.mtabs [data-v="live"]');if(tb)tb.click();}
  $('#mMin').textContent=`Min ${M.m}'`;$('#mScore').textContent=`${M.hg}-${M.ag}`;updatePulse();
  $('#mPanel').innerHTML=`<div class="panel keycard" style="margin-top:12px"><div class="hd"><h2>Momento clave · min ${k.m}'</h2><span class="chip ${info.kind==='att'?'good':'bad'}">${info.kind==='att'?'Tu ocasión':'Ocasión rival'}</span></div>
   <p style="margin:6px 0 10px">${esc(info.txt)}</p>
   <div class="keyopts">${info.opts.map(o=>`<button class="btn ${o.k==='shoot'||o.k==='press'?'pri':''}" data-act="mkey" data-v="${o.k}"><b>${o.l}</b><span class="sub">${esc(o.h)}</span></button>`).join('')}</div>
   <p class="sub" style="margin:8px 0 0">Ninguna opción es siempre mejor: cambia el riesgo y la recompensa. Si no decides, lo hace el entrenador asistente.</p></div>`;
}
function keyHTML(M){
  const sum=[];const me=M.hid===S.user;
  const evs=M.ev.filter(e=>e.t==='goal'||(e.xg||0)>=0.2).map(e=>({e,w:(e.t==='goal'?1:0)+(e.xg||0)})).sort((a,b)=>b.w-a.w).slice(0,3).sort((a,b)=>a.e.m-b.e.m);
  const log=M.keyLog||[];
  let h=chancesHTML(M)+`<div class="lbl" style="margin-top:12px">Los momentos que decidieron el partido</div>`;
  h+=evs.length?evs.map(({e})=>`<div class="ev ${e.t==='goal'?'goal':''}"><span class="m">${e.m}'</span><span>${esc(e.txt)} <span class="mute">${/xG/.test(e.txt)?'':`(xG ${e.xg})`}${e.key?' · lo jugaste tú':''}</span></span></div>`).join(''):'<div class="sub">Sin ocasiones claras.</div>';
  if(log.length){
    const mine=log.filter(x=>x.mine&&!x.auto),goals=mine.filter(x=>x.res==='goal').length,autoN=log.filter(x=>x.auto).length;
    h+=`<div class="lbl" style="margin-top:10px">Momentos clave: ${log.length-autoN} decididos por ti${autoN?` · ${autoN} por el asistente`:''}</div>`+log.map(x=>`<div class="kv"><span>${x.m}' · ${esc(x.who)} · ${esc(x.choice)}${x.auto?' <span class="chip">asistente</span>':''}</span><b class="${x.res==='goal'?(x.mine?'good':'bad'):''}">${x.res==='goal'?'Gol':x.res==='save'?'Parada':'Fuera'}</b></div>`).join('')+`<div class="sub">El resto del partido se simuló. Tus ocasiones jugadas dieron ${goals} gol${goals===1?'':'es'}.</div>`;
  }else h+=`<div class="sub" style="margin-top:6px">Partido sin momentos jugados: todo simulado.</div>`;
  return h;
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!UI.ms||!UI.m||UI.m.type!=='match')return;const a=b.dataset.act;
  if(a==='mkey'){const ms=UI.ms,M=ms.M,before=M.ev.length;resolveKey(M,b.dataset.v);for(let i=before;i<M.ev.length;i++){feedAdd(M.ev[i]);addShot(M.ev[i]);if(M.ev[i].t==='goal'){const s=$('#p2d');if(s){s.classList.add('goal');setTimeout(()=>s.classList.remove('goal'),900);}}}
    $('#mScore').textContent=`${M.hg}-${M.ag}`;updatePulse();$('#mPanel').innerHTML='';ms.paused=false;const pb=$('#mPause');if(pb)pb.textContent='⏸';startTimer();e.stopImmediatePropagation();e.preventDefault();return;}
  if(a==='mkeytoggle'){const ms=UI.ms,M=ms.M;M.keyOn=!M.keyOn;b.classList.toggle('on',M.keyOn);b.setAttribute('aria-pressed',M.keyOn);if(M.keyOn){ms.speed=4;document.querySelectorAll('#mSpeed .btn[data-v]').forEach(x=>x.classList.toggle('on',+x.dataset.v===4));if(!ms.done&&!ms.paused)startTimer();}e.stopImmediatePropagation();e.preventDefault();return;}
},true);
/* en el descanso solo se ofrecen recambios de la misma línea que el que sale */
function fillSubs(){
  const ms=UI.ms,out=$('#ht_out'),inn=$('#ht_in');if(!ms||!out||!inn)return;
  const L=ms.side==='h'?ms.M.H:ms.M.A,x=L.xi.find(q=>q.p.id===+out.value);if(!x)return;
  const line=lineOf(x.spos),list=L.bench.filter(p=>(p.pos==='GK')===(x.slot==='GK')).map(p=>({p,pen:posPen(p,x.spos)})).sort((a,b)=>(a.p.pos!==line)-(b.p.pos!==line)||a.pen-b.pen||b.p.ovr-a.p.ovr);
  inn.innerHTML=list.map(({p})=>`<option value="${p.id}">Entra: ${esc(sname(p))} (${p.sp?SPL[p.sp]:POSL[p.pos]} ${p.ovr})</option>`).join('')||`<option value="">No hay ${LINE_NAME[line]} en el banquillo</option>`;
  const b=document.querySelector('[data-act="htsub"]');if(b)b.disabled=!list.length||ms.M.subs[ms.side]>=3;
}
const _renderHT=renderHT;
renderHT=function(){_renderHT();fillSubs();const p=$('#mPause');if(p)p.textContent='▶';};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='ht_out')fillSubs();});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="htgo"]')){const p=document.getElementById('mPause');if(p)p.textContent='⏸';}},true);
/* todas las ocasiones del partido: su xG suma exactamente el del marcador */
function chancesHTML(M){
  const sh=M.ev.filter(e=>(e.t==='goal'||e.t==='save'||e.t==='miss')&&e.xg!=null);if(!sh.length)return '';
  const name=h=>{const c=M.tc?(h?M.tc.h:M.tc.a):S.clubs[h?M.hid:M.aid];return c.short||c.name;};
  const col=h=>{const l=sh.filter(e=>e.home===h);return `<div><div class="lbl">${esc(name(h))} · ${l.length} tiros · xG ${(h?M.hx:M.ax).toFixed(2)}</div>${l.map(e=>`<div class="chn ${e.t==='goal'?'goal':''}"><span>${e.m}'</span><span class="ellip">${esc(S.players[e.pid]?sname(S.players[e.pid]):'')}</span><span>${e.t==='goal'?'Gol':e.t==='save'?'Parada':'Fuera'}</span><b>${e.xg.toFixed(2)}</b></div>`).join('')||'<div class="sub">Sin tiros.</div>'}</div>`;};
  return `<details class="chances"><summary>Todas las ocasiones · cada una con su xG</summary><p class="sub">El xG es la probabilidad de gol de cada tiro (0,10 = 1 de cada 10). La suma de los tiros de cada equipo es su xG total.</p><div class="chgrid">${col(true)}${col(false)}</div></details>`;
}
