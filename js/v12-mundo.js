"use strict";
/* ================= v9 · los países nuevos dentro del mundo: estadios, nombres, partidas viejas y escudos que faltan ================= */
Object.assign(STAD_PRE,NUEVAS.stad);
const esNuevo=cc=>NUEVAS.cc.includes(cc),maxTier=cc=>LG_BY_CC[cc]?LG_BY_CC[cc].t.length:4;
/* siglas a partir del nombre: iniciales si tiene varias palabras, tres letras si no */
const siglas=(n,sn)=>{const w=strip(crestSlug(n)).toUpperCase().split('-').filter(x=>x&&!/^(FC|FK|CD|CA|SK|IF|NK|HNK|SC|AS|SK|IK|DE|DEL|LA|EL|\d)$/.test(x)),j=w.join('')||'CLU',o=[w.length>2?w.map(x=>x[0]).join('').slice(0,3):'',w.length>1?w[0].slice(0,2)+w[1][0]:'',j.slice(0,3),w[0][0]+(w[1]||w[0]).slice(-2)];let s=o.find(x=>x.length===3&&!sn[x]);for(let i=1;!s&&i<j.length-1;i++)for(let k=i+1;k<j.length;k++){const x=j[0]+j[i]+j[k];if(!sn[x]){s=x;break;}}return s||j.slice(0,3);};
/* nombre real de los clubes de los países nuevos (las partidas viejas ya habían pasado por applyRealNames) */
function nombraNuevas(){
  const slots=identSlots(),seen={};
  S.clubs.forEach(c=>{const sl=slots[c.id];if(!sl||!esNuevo(c.cc)||c.custom||c.cc!==sl[0]||c.nmOk)return;
    const [cc,ti,i]=sl,r=ti===0?REAL[cc].split(',')[i].split('|'):[REAL_CITY[cc][c.city]];if(!r[0])return;
    if(c.stad&&c.suf&&c.stad.includes(c.suf))c.stad='Estadio de '+c.city;c.suf=c.name=r[0];const k=c.lg;seen[k]=seen[k]||{};
    if(r[1])c.short=r[1];else c.short=siglas(r[0],seen[k]);seen[k][c.short]=1;c.nmOk=1;});
}
applyRealNames=(f=>function(){f();if(S&&S.clubs)nombraNuevas();})(applyRealNames);
/* partidas de versiones anteriores: los países nuevos entran con sus plazas internacionales */
fillLeagues=(f=>function(){
  const falta=LEAGUES.filter(L=>!S.leagues.some(l=>l.cc===L.cc)).map(L=>L.cc);f();if(!falta.length)return;
  nombraNuevas();S.nextQual=S.nextQual||{};
  falta.forEach(cc=>{const l=S.leagues.find(x=>x.cc===cc&&x.tier===1);S.nextQual[cc]=l.ids.slice().sort((a,b)=>S.clubs[b].skill-S.clubs[a].skill);
    /* quien ya estaba en el equipo de jóvenes de ese país sigue ojeable como libre */
    (S.pools&&S.pools[cc]||[]).forEach(i=>{const p=S.players[i];if(p&&p.where==='pool'){p.where='free';p.club=null;p.fa=S.t;S.free.push(i);}});if(S.pools)delete S.pools[cc];
    if(S.tn&&!S.tn['cup:'+cc]&&S.t<dayOf(l.Y,LG_BY_CC[cc].start[0],LG_BY_CC[cc].start[1]))createCup(cc,l.Y);});
  if(typeof mundoNuevoAviso==='function')mundoNuevoAviso(falta);
})(fillLeagues);
function mundoNuevoAviso(l){if(S.user==null&&!S.mgr)return;inbox({ty:'info',title:`El mundo crece: ${l.length} países más`,body:`${l.map(c=>LG_BY_CC[c].nm).join(', ')} ya tienen liga, clubes y jugadores. Puedes fichar allí, y sus campeones entran en los torneos internacionales de la próxima temporada.`});}

/* un club sin imagen se muestra con sus siglas y sus colores, sin inventarle un escudo */
const sinEscudo=c=>c&&c.id!=null&&!c.custom&&!c.lookCustom&&!CRESTS[c.ck||c.name]&&!CRESTS[c.name]&&!zcSrc({name:c.ck||c.name});
crest=(f=>function(c,size){
  if(!sinEscudo(c))return f(c,size);size=size||40;const t=esc(String(c.short||'').slice(0,3)),cl=lum(c.c1)>.35?'#101416':'#f7f4ea';
  return `<i class="sinesc" role="img" aria-label="${esc(c.name)}" style="--a:${c.c1};--b:${c.c2};width:${size}px;height:${Math.round(size*1.1)}px;font-size:${Math.max(7,Math.round(size*.34))}px;color:${cl}">${size>=22?t:t[0]}</i>`;
})(crest);crest._v6=1;
