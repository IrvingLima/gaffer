"use strict";
/* ================= celebraciones, creador de club y avisos ================= */
function mTrophy(){
  const x=(S.celebrate||[])[0];if(!x)return '';
  const c=userClub(),champ=x.champ;
  const cup='<svg viewBox="0 0 64 64" class="tcup" aria-hidden="true"><path d="M18 6h28v14c0 10-6 17-14 18-8-1-14-8-14-18zM18 10H8c0 10 4 15 11 16M46 10h10c0 10-4 15-11 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M20 8h24v12c0 9-5 15-12 16-7-1-12-7-12-16z" fill="currentColor"/><path d="M29 38h6v10h-6zM20 48h24v8H20z" fill="currentColor"/></svg>';
  const conf=champ?`<div class="confetti" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${(i%9)*0.17}s;background:${[c.c1,c.c2,'#f2c200','#fff'][i%4]}"></i>`).join('')}</div>`:'';
  const logro=!champ&&x.pos==null; /* los logros usan la misma ventana, sin puesto */
  return modalShell(champ?'¡Campeones!':logro?'Logro desbloqueado':'Fin de la liga',`<div class="trophy ${champ?'win':''}">${conf}${champ?cup:crest(c,96)}
    <h3>${esc(champ?c.name+' gana '+x.nm:logro?x.nm:c.name+' termina '+x.pos+'º')}</h3><p class="sub">${esc(x.txt||'')}</p>
    ${x.lines?`<div class="tlines">${x.lines.map(l=>`<div class="kv"><span>${esc(l[0])}</span><b class="${l[2]||''}">${esc(l[1])}</b></div>`).join('')}</div>`:''}
    <button class="btn pri lg" data-act="trophyok">Continuar</button></div>`,'narrow');
}
/* aparece en cuanto vuelves a la pantalla principal tras el partido decisivo */
const _render0=render;
render=function(){
  _render0.apply(this,arguments);
  if(S&&S.celebrate&&S.celebrate.length&&!userClub())S.celebrate=[];
  if(S&&!UI.menu&&!UI.m&&S.celebrate&&S.celebrate.length&&S.mgr)openModal({type:'trophy'});
};
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='trophyok'||(a==='mclose'&&UI.m&&UI.m.type==='trophy')){if(S&&S.celebrate)S.celebrate.shift();UI.m=null;$('#modalRoot').innerHTML='';save();render();e.stopImmediatePropagation();e.preventDefault();return;}
  if(a==='faafford'&&S){UI.f.fa.afford=!UI.f.fa.afford;UI.f.fa.lim=40;render();e.stopImmediatePropagation();return;}
  if(a==='docreate'){const cr=UI.setup.create,miss=[!String(cr.city||'').trim()&&'la ciudad',!String(cr.suf||'').trim()&&'el nombre del club'].filter(Boolean);
    if(miss.length){toast('Falta '+miss.join(' y ')+' para crear el club.');const f=document.getElementById(!String(cr.city||'').trim()?'cc_city':'cc_suf');if(f)f.focus();e.stopImmediatePropagation();e.preventDefault();}}
},true);
/* la vista previa del escudo sigue lo que escribes */
document.addEventListener('input',e=>{
  const t=e.target;if(!t||!/^cc_(city|suf|short)$/.test(t.id||'')||!UI.setup)return;
  const cr=UI.setup.create;cr[t.id.slice(3)]=t.id==='cc_short'?t.value.toUpperCase():t.value;
  const city=cr.city||'Ciudad',suf=cr.suf||'Club',short=cr.short&&cr.short.length>=2?cr.short:strip(city.slice(0,2)+suf[0]).toUpperCase();
  const box=document.getElementById('cr_prev'),nm=document.getElementById('cr_name');
  if(box)box.innerHTML=crest({name:clubNameOf(city,suf),short,c1:cr.c1,c2:cr.c2,pat:cr.pat,sh:cr.sh||0,em:cr.em,custom:true,suf,city},96);
  if(nm)nm.textContent=clubNameOf(city,suf);
});
/* identidad editable: ciudad y filosofía */
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!S||(t.id!=='id_city'&&t.id!=='id_phil'))return;const c=userClub();if(!c)return;
  if(t.id==='id_city'){const v=t.value.trim();if(v){c.city=v;c.name=clubNameOf(c.city,c.suf);c.custom=true;}}
  else c.phil=t.value;
  save();setTimeout(render,0);
});
/* ayuda básica */
function mHelp(){
  const g=[['Continuar','Avanza los días hasta tu próximo partido. Si hay una decisión urgente, se abre la lista.'],['Media','Nivel actual del jugador, de 30 a 99.'],['Potencial (Pot.)','Nivel máximo al que puede llegar. Un rango indica que aún lo conoces poco: ojéalo.'],['xG','Probabilidad de gol de cada tiro. La suma de todos es el xG de tu equipo.'],['Condición','Cansancio: por debajo del 70 % rinde peor. Rota o baja la presión.'],['Crecimiento','Los jóvenes crecen más si juegan, con mentor y con plan intensivo (en la cantera ves el ritmo estimado).'],['Pretemporada','La liga empieza en agosto (o a comienzos de año en América). Elige tu torneo cuando llegue la propuesta.'],['Guardado','Se guarda solo en este dispositivo. Exporta una copia desde Ajustes de vez en cuando.']];
  return modalShell('Cómo se juega',g.map(([a,b])=>`<div class="why"><b>${a}</b><br>${b}</div>`).join(''),'narrow');
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="help"]');if(!b)return;openModal({type:'help'});e.stopImmediatePropagation();e.preventDefault();},true);
