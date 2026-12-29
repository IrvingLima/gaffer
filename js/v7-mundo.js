"use strict";
/* ================= v7.30 · mundo equilibrado, onces rápidos, historias del banquillo y gala anual ================= */

/* ---------- 1. onces: mismo resultado, sin repetir cuentas ---------- */
/* valor fijo de cada jugador en cada puesto (castigo por posición y estilos): solo cambia si cambian sus posiciones */
const _pv=new Map();
function slotValue(p,sp,grp){
  let m=_pv.get(p.id);const sig=(p.sp||'')+'|'+(p.alt||'').length+'|'+(p.ps||'').length;
  if(!m||m.p!==p||m.sig!==sig){m={p,sig,v:{}};_pv.set(p.id,m);if(_pv.size>60000)_pv.clear();}
  const k=sp+grp;return m.v[k]!==undefined?m.v[k]:(m.v[k]=psBonus(p,grp,sp)-posPen(p,sp));
}
/* en el parón cuenta quién vuelve a tiempo para TU próximo partido, no quién falta hoy */
let _nmT={t:-1,u:-1,v:0};
function readyDay(cid){
  if(cid!==S.user||S.pend)return S.t;
  if(_nmT.t!==S.t||_nmT.u!==cid||_nmT.S!==S){const n=nextUserMatch();_nmT={t:S.t,u:cid,S,v:n?Math.max(S.t,n.t):S.t};}
  return _nmT.v;
}

/* ---------- 2. fichas de liga por competición: al cambiar de liga se empieza de cero ---------- */
const _matchBookL=matchBook;
matchBook=function(M,league){
  if(league)[[M.H,M.hid],[M.A,M.aid]].forEach(([L,cid])=>{const lg=S.clubs[cid].lg;L.xi.forEach(x=>{const p=x.p;if(!p||p.id<0)return;
    if(p.ls&&p.ls.lg!=null&&p.ls.lg!==lg){p.prev={...p.ls,sg:p.sg||0};delete p.ls;}
    if(!p.ls)p.ls=newLs();p.ls.lg=lg;});});
  return _matchBookL(M,league);
};
const lsIn=(p,lg)=>p.ls&&(p.ls.lg==null||p.ls.lg===lg)?p.ls:null;

/* ---------- 3. mundo: los nombres libres salen de los clubes, el nivel medio se sostiene ---------- */
/* un club suelta a uno de los suyos: el mercado de libres se llena con gente conocida, no con inventados */
function freeFromClub(lo,hi,a0,a1,tag){
  for(let k=0;k<400;k++){
    const c=pick(S.clubs);if(!c||c.id===S.user||c.players.length<=20)continue;
    const p=S.players[pick(c.players)];
    if(!p||p.ovr<lo||p.ovr>hi||p.age<a0||p.age>a1||p.pre||p.lo||p.where!=='first')continue;
    if(posCount(c)[p.pos]<=POS_MIN[p.pos])continue;
    warnLostContract(p,c);c.players=c.players.filter(i=>i!==p.id);p.club=null;p.where='free';p.fa=S.t;p.fc=tag;S.free.push(p.id);return p;
  }
  return null;
}
genFreeClass=function(scale){
  const POS=['GK','DEF','DEF','DEF','MID','MID','MID','FWD','FWD'],k=scale||1,mk=(target,a0,a1,tag,opt)=>{
    const p=mkPlayer(pick(POS),target,a0,a1,pickNat(pick(LEAGUES).cc),null,opt);p.where='free';p.fa=S.t;p.fc=tag;S.players[p.id]=p;S.free.push(p.id);return p;};
  for(let i=0;i<Math.round(11*k);i++)freeFromClub(76,88,31,35,'star')||mk(rnd(75,82),31,35,'star');
  for(let i=0;i<Math.round(4*k);i++)freeFromClub(73,81,26,30,'star')||mk(rnd(73,78),27,29,'star');
  for(let i=0;i<Math.round(24*k);i++)freeFromClub(65,75,25,32,'solid')||mk(rnd(63,72),25,32,'solid');
  for(let i=0;i<Math.round(30*k);i++)mk(rnd(52,63),23,34,'mid');
  for(let i=0;i<Math.round(24*k);i++)mk(rnd(50,62),18,22,'gem',{yq:1.15});
  for(let i=0;i<Math.round(30*k);i++)mk(rnd(42,58),20,34,'low');
};
genFreeTrickle=function(){
  const r=Math.random(),POS=['GK','DEF','DEF','DEF','MID','MID','MID','FWD','FWD'];
  if(r<0.34&&(r<0.06?freeFromClub(76,85,29,34,'star'):freeFromClub(64,74,24,32,'solid')))return;
  const [tag,t0,t1,a0,a1]=r<0.62?['mid',52,62,22,33]:r<0.8?['gem',50,62,18,22]:['low',42,56,20,34];
  const p=mkPlayer(pick(POS),rnd(t0,t1),a0,a1,pickNat(pick(LEAGUES).cc),null,tag==='gem'?{yq:1.15}:undefined);p.where='free';p.fa=S.t;p.fc=tag;S.players[p.id]=p;S.free.push(p.id);
};
replenishFree=function(){
  for(let i=0,miss=Math.min(40,FREE_MIN+60-S.free.length);i<miss;i++)genFreeTrickle();
  for(let i=0,miss=Math.min(3,FREE_GOOD+4-goodFree());i<miss;i++)if(!freeFromClub(75,83,27,34,'star'))break;
};
/* proporción de jugadores de cada nivel por club con la que nace el mundo */
const WORLD_REF=[[68,2.3],[75,.77],[80,.30],[85,.095]],STAR_REF=.0145;
function balanceWorld(){
  const act=Object.values(S.players).filter(p=>p.where!=='retired'),n=S.clubs.length;
  /* si sobran jugadores de un nivel, los años pesan más; quien viene de una gran temporada resiste. Vale para todos, también para ti */
  for(let k=WORLD_REF.length-1;k>=0;k--){
    const [lv,ref]=WORLD_REF[k],top=k<WORLD_REF.length-1?WORLD_REF[k+1][0]:89,all=act.filter(p=>p.ovr>=lv).length,ex=all-ref*n*1.04;
    if(ex<=0)continue;
    const pool=act.filter(p=>p.ovr>=lv&&p.ovr<top&&p.age>=25&&!((p.sg||0)>=2)),q=clamp(ex/Math.max(1,pool.length)*2.6,0,.6);
    pool.forEach(p=>{const old=p.age>=30?1.3:p.age>=28?1:.7;if(Math.random()<q*old){const d=Math.min(p.ovr-lv+1,ri(1,3));p.ovr-=d;p.pot=Math.max(p.ovr,Math.min(p.pot,p.ovr+potHead(p.age)));if(p.club===S.user)p._why='El nivel de la élite se mueve: una temporada discreta le cuesta.';}});
  }
  /* cada generación trae sus figuras: si faltan, los mejores jóvenes apuntan más alto */
  const stars=act.filter(p=>p.ovr>=90).length,need=Math.ceil(STAR_REF*n)-stars;
  if(need>0)act.filter(p=>p.ovr>=83&&p.ovr<90&&p.age>=20&&p.age<=28).sort((a,b)=>(b.ovr+(b.pot-b.ovr)*.5+(b.sg||0))-(a.ovr+(a.pot-a.ovr)*.5+(a.sg||0))).slice(0,need).forEach(p=>{p.ovr+=ri(1,2);p.pot=Math.max(p.pot,p.ovr,ri(90,94));});
  act.filter(p=>p.age<=18&&p.club!=null).sort((a,b)=>b.pot-a.pot).slice(0,8).forEach(p=>{p.pot=Math.max(p.pot,ri(89,94));});
}
/* los retirados que ya no aparecen en ningún sitio se olvidan: la partida pesa menos y guarda más rápido */
function pruneRetired(){
  const keep=new Set(),take=o=>{if(!o)return;for(const m of JSON.stringify(o).matchAll(/"(?:pid|id|h|a|out|in)":(\d+)|"(\d+)":|[\[,](\d+)(?=[,\]])/g))keep.add(+(m[1]||m[2]||m[3]));};
  Object.keys(S).forEach(k=>{if(['players','clubs','leagues','pools','free','know','kq','ev','news','ledger'].includes(k))return;take(S[k]);});
  Object.keys(S.players).forEach(id=>{const p=S.players[id];if(p.where!=='retired'&&p.mentor)keep.add(+p.mentor);});
  let n=0;
  Object.keys(S.players).forEach(id=>{const p=S.players[id];if(p.where!=='retired')return;if(p.rt==null){p.rt=S.Y;return;}if(p.rt>=S.Y||p.car||p.h||keep.has(+id))return;delete S.players[id];delete S.know[id];if(S.kq)delete S.kq[id];n++;});
  _pv.clear();return n;
}

/* ---------- 4. gala anual ---------- */
const LG_W=c=>c.tier===1?({ES:1,EN:1,DE:.95,IT:.95,FR:.9,PT:.8,BR:.8,NL:.78,AR:.75,MX:.72}[c.cc]||.65):c.tier===2?.4:.15;
function galaScore(p){
  const c=S.clubs[p.club],s=p.ls&&p.ls.pj>=12?p.ls:p.prev&&p.prev.pj>=12?p.prev:null;if(!c||!s||c.tier>2)return 0;
  const lg=S.leagues[c.lg],pos=lg&&lg.final?lg.final.indexOf(p.club)+1:10;
  return (s.g*1+s.a*.55+s.cs*.55+(p.pos==='DEF'||p.pos==='MID'?s.pj*.12:0))*LG_W(c)*.95+(p.ovr-70)*1.15+(pos===1?6:pos>0&&pos<=3?3:0)*LG_W(c);
}
function runGala(){
  const line=p=>{const s=p.ls&&p.ls.pj>=12?p.ls:p.prev;return {pid:p.id,n:p.name,club:S.clubs[p.club].name,cid:p.club,ovr:p.ovr,age:p.age,g:s.g,a:s.a,pos:p.pos,mine:p.club===S.user};};
  const l=Object.values(S.players).filter(p=>p.where==='first'&&p.club!=null&&S.clubs[p.club].tier<=2&&(p.ls||p.prev)).map(p=>[p,galaScore(p)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  if(l.length<20)return null;
  const top=l.slice(0,10).map(x=>line(x[0])),boot=l.map(x=>x[0]).filter(p=>S.clubs[p.club].tier===1).sort((a,b)=>{const f=p=>(p.ls&&p.ls.pj>=12?p.ls:p.prev).g*LG_W(S.clubs[p.club]);return f(b)-f(a);})[0],young=l.map(x=>x[0]).find(p=>p.age<=21);
  const xi=[];for(const [pos,n] of [['GK',1],['DEF',4],['MID',3],['FWD',3]])l.filter(x=>x[0].pos===pos).slice(0,n).forEach(x=>xi.push(line(x[0])));
  const G={Y:S.Y-1,top,boot:boot&&line(boot),young:young&&line(young),xi};
  (S.hist.gala=S.hist.gala||[]).unshift(G);S.hist.gala.length=Math.min(S.hist.gala.length,12);
  news(`${top[0].n} (${top[0].club}) gana el Balón de Oro.`,'c');
  const mine=[...new Map(top.concat(xi,G.boot||[],G.young||[]).filter(x=>x.mine).map(x=>[x.pid,x])).values()];
  if(S.user!=null){
    if(mine.length){const won=top[0].mine;S.mgr.rep=clamp(S.mgr.rep+(won?4:2),5,98);mine.forEach(x=>{const p=S.players[x.pid];if(p){p.mo=clamp((p.mo==null?70:p.mo)+8,0,100);p.mv=Math.min(1.2,(p.mv||1)*1.08);}});
      inbox({ty:'info',title:won?`¡${top[0].n}, Balón de Oro!`:'Los tuyos, en la gala',body:`${mine.map(x=>x.n).join(', ')} ${mine.length>1?'reciben':'recibe'} premio en la gala mundial. Tu reputación también sube.`,pid:mine[0].pid});}
    else inbox({ty:'info',title:'Gala mundial del fútbol',body:`Balón de Oro: ${top[0].n} (${top[0].club}), con ${top[0].g} goles y ${top[0].a} asistencias. Lo tienes completo en Liga → Mundo.`});
  }
  return G;
}
function galaHTML(){
  const G=(S.hist.gala||[])[0];if(!G)return '';
  const row=(x,i)=>`<div class="kv nw ${x.mine?'mine':''}" ${S.players[x.pid]?`data-act="player" data-id="${x.pid}" style="cursor:pointer"`:''}><span class="row nw" style="gap:8px"><b class="gn">${i}</b>${S.clubs[x.cid]?crest(S.clubs[x.cid],22):''}<span><b>${esc(x.n)}</b><div class="sub">${esc(x.club)}</div></span></span><b>${x.g} G · ${x.a} A</b></div>`;
  return `<div class="panel gala"><div class="hd"><h2>Balón de Oro ${seasonLabel(G.Y)}</h2><span class="sub">votación mundial</span></div>${G.top.map((x,i)=>row(x,i+1)).join('')}
   <div class="lbl" style="margin-top:14px">Otros premios</div>${G.boot?`<div class="kv"><span>Bota de Oro</span><b>${esc(G.boot.n)} · ${G.boot.g} goles</b></div>`:''}${G.young?`<div class="kv"><span>Mejor joven</span><b>${esc(G.young.n)} (${G.young.age})</b></div>`:''}
   <details style="margin-top:10px"><summary class="sub">Once del año</summary>${G.xi.map(x=>`<div class="kv"><span>${posTag(x.pos)} ${esc(x.n)}</span><span class="sub">${esc(x.club)}</span></div>`).join('')}</details>
   ${S.hist.gala.length>1?`<details style="margin-top:8px"><summary class="sub">Ganadores anteriores</summary>${S.hist.gala.slice(1).map(g=>`<div class="kv"><span>${seasonLabel(g.Y)}</span><b>${esc(g.top[0].n)} · ${esc(g.top[0].club)}</b></div>`).join('')}</details>`:''}</div>`;
}
const _vLeagueG=vLeague;
vLeague=function(){const h=_vLeagueG.apply(this,arguments);return UI.sub.league==='world'?h+galaHTML():h;};

/* plantilla corta: también al cerrar los años naturales, para no jugar con 12 */
function fillShort(){const c=userClub();if(!c||c.players.length>=16)return;const n=16-c.players.length;refillClub(c,16);
  inbox({ty:'info',title:'Plantilla corta',body:`Te quedabas con ${16-n} jugadores tras los contratos vencidos: suben ${n} juveniles para poder competir. Refuerza en cuanto puedas.`});}
const _endSeasonG=endSeason;
endSeason=function(){
  const r=_endSeasonG.apply(this,arguments);
  try{runGala();}catch(e){console.error('gala',e);}
  balanceWorld();pruneRetired();fillShort();save();return r;
};
const _closeCalG=closeCalYear;
closeCalYear=function(cc){const r=_closeCalG.apply(this,arguments);if(cc===ucc())fillShort();return r;};

/* ---------- 5. historias del banquillo: situaciones con nombres de tu plantilla y consecuencias ---------- */
DECISIONS.push('story');MSG_TYPES.story=['Tu decisión','gold'];
const stSt=()=>{const s=S.sty||(S.sty={seen:{},last:0,q:[]});return s;};
function stCtx(){
  const c=userClub(),l=c.players.map(i=>S.players[i]).filter(p=>p&&!p.inj),by=l.slice().sort((a,b)=>b.ovr-a.ovr),f=c.form5||[];
  const lsg=p=>(p.ls&&p.ls.g)||0,sc=l.slice().sort((a,b)=>lsg(b)-lsg(a))[0];
  return {c,l,star:by[0],second:by[1],sub:by.slice(14).find(p=>p.age>=23),kid:l.filter(p=>p.age<=20).sort((a,b)=>b.pot-a.pot)[0],vet:l.filter(p=>p.age>=32).sort((a,b)=>b.ovr-a.ovr)[0],cap:S.cap!=null?S.players[S.cap]:null,
    scorer:sc&&lsg(sc)>=5?sc:null,gk:l.filter(p=>p.pos==='GK').sort((a,b)=>b.ovr-a.ovr)[0],foreign:l.find(p=>p.nat!==c.cc&&p.since&&S.t-p.since<150),sad:l.find(p=>(p.mo==null?70:p.mo)<45),
    pos:posOf(c.id),n:leagueOf(c.id).ids.length,rd:leagueOf(c.id).rd,rival:c.rival!=null?S.clubs[c.rival]:null,
    streakL:f.slice(-3).length===3&&f.slice(-3).every(x=>x==='L'),streakW:f.slice(-4).length===4&&f.slice(-4).every(x=>x==='W'),tired:l.filter(p=>p.fit<70).length,rich:c.budget>wageBill(c)*30,poor:c.budget<wageBill(c)*4};
}
/* efectos: b directiva · m moral del grupo · p moral del protagonista · w semanas de salarios · r prestigio del club · x tu reputación · f condición del grupo · up mejora del protagonista (prob.) · go [historia, días] */
const ST=(id,cond,who,title,body,ops)=>({id,cond,who,title,body,ops});
const STORIES=[
 ST('fiesta',x=>x.star&&x.rd>2,x=>x.star,'{p} sale en portada','Una foto de {p} de madrugada, a dos días del partido, corre por toda {ciudad}.',[['Multa y a entrenar',{b:3,p:-8,m:2},'Paga la multa sin rechistar. El grupo toma nota.'],['Hablarlo a solas',{p:6,b:-1,up:.15},'Te da las gracias. Llega el primero toda la semana.','fiesta2'],['Defenderlo en público',{p:10,b:-4,x:-1},'«Era mi cumpleaños, míster».']]),
 ST('fiesta2',null,null,'{p} cumple su palabra','{p} lleva un mes llegando antes que nadie. Pide ser el que hable en el vestuario antes del próximo partido.',[['Dejarlo hablar',{m:6,p:6},'Nadie esperaba ese discurso. Salen encendidos.'],['Todavía no',{p:-4,b:1},'Asiente. Seguirá intentándolo.']]),
 ST('pelea',x=>x.star&&x.second&&x.rd>3,x=>x.second,'Empujones en el entrenamiento','{p} y {star} casi llegan a las manos por una entrada. Todos te miran.',[['Los dos fuera, sin discusión',{m:3,b:2,p:-6},'Vuelven juntos, callados. Ha quedado claro quién manda.'],['Que lo arreglen entre ellos',{m:-3,p:2},'Se dan la mano, sin mirarse.','pelea2'],['Ponerlos de pareja toda la semana',{m:5,up:.12},'Al tercer día ya se buscan con el balón.']]),
 ST('pelea2',null,null,'Lo de {p} no se olvidó','Aquella pelea que dejaste pasar divide el comedor en dos mesas.',[['Cena obligatoria con todo el grupo',{w:-.3,m:6},'A los postres vuelve a haber una sola mesa.'],['Vender a quien no quiera estar',{m:-4,b:3},'El mensaje llega. El ambiente, regular.']]),
 ST('chaval',x=>x.kid&&x.kid.pot>x.kid.ovr+8,x=>x.kid,'Los padres de {p}','Los padres de {p} piden verte: dicen que otro club les promete más minutos.',[['Enseñarles tu plan',{p:9,up:.2},'Salen convencidos. {p} también.'],['«Aquí se gana el sitio»',{p:-5,b:2},'Se van serios. El chico aprieta los dientes.'],['Prometer que jugará pronto',{p:12,m:-2},'Los veteranos se enteran. No les hace gracia.','chaval2']]),
 ST('chaval2',null,null,'{p} espera su oportunidad','Le prometiste minutos a {p}. Sus compañeros bromean con ello; él no se ríe.',[['Dárselos esta semana en los entrenos con el once',{p:8,up:.3},'Se le nota en los ojos.'],['Pedirle paciencia',{p:-10},'«Eso me dijo la otra vez, míster».']]),
 ST('veterano',x=>x.vet,x=>x.vet,'{p} piensa en retirarse','{p}, {edad} años, te confiesa que le duele levantarse por las mañanas.',[['Ofrecerle un sitio en tu cuerpo técnico',{p:14,m:4,b:1},'Se emociona. Entrena a los jóvenes al acabar.','veterano2'],['Dosificarlo',{p:6,f:3},'Agradece los descansos.'],['Pedirle un último esfuerzo',{p:3,m:2},'«Por usted, lo que haga falta».']]),
 ST('veterano2',null,null,'La herencia de {p}','{p} se queda una hora extra cada tarde con los chavales. Pide balones nuevos para la cantera.',[['Comprarlos',{w:-.25,m:3,r:1},'La foto de los críos estrenando balones da la vuelta a {ciudad}.'],['No hay dinero para eso',{p:-5},'Los paga él.']]),
 ST('racha',x=>x.streakL,x=>x.cap,'Pitos en {estadio}','Tres derrotas seguidas. Un grupo de aficionados espera a la salida.',[['Bajar a dar la cara',{r:1,b:2,x:1},'Hay gritos, pero también algún aplauso.'],['Salir por la puerta de atrás',{r:-1,b:-3},'Alguien lo graba.'],['Que hablen los capitanes',{m:-3,b:1},'Lo hacen. No les gusta.']]),
 ST('euforia',x=>x.streakW,x=>x.star,'La ciudad se ilusiona','Cuatro victorias seguidas. La radio ya habla de título y {p} dice que «este año sí».',[['Bajar los humos',{m:-1,b:2,up:.1},'«Partido a partido». Todos ruedan los ojos y siguen.'],['Subirse a la ola',{m:5,r:1,b:-2},'{estadio} vende todas las entradas. La exigencia sube.'],['Día libre para todos',{f:6,m:4,b:-1},'Vuelven frescos.']]),
 ST('extranjero',x=>x.foreign,x=>x.foreign,'{p} no se adapta','{p} come solo y apenas habla el idioma.',[['Buscarle un profesor y un compañero de coche',{w:-.1,p:14,up:.15},'A las dos semanas ya discute por la música.'],['Darle tiempo',{p:-5},'Pasa los días mirando el teléfono.'],['Traer a su familia',{w:-.35,p:20},'Su hija ya va al colegio de {ciudad}.']]),
 ST('triste',x=>x.sad,x=>x.sad,'{p} ha perdido la sonrisa','El utillero te avisa: {p} lleva días sin bromear. No es solo el fútbol.',[['Darle dos días con los suyos',{p:16,f:1},'Vuelve distinto.'],['Hablar con él',{p:9},'Te cuenta más de lo que esperabas.'],['Exigirle que se centre',{p:-9,b:1},'Cumple. Sin más.']]),
 ST('goleador',x=>x.scorer,x=>x.scorer,'{p} quiere los penaltis','{p} lleva {goles} goles y pide tirar todos los penaltis. El que los tiraba no está de acuerdo.',[['Dárselos',{p:9,m:-2},'Coloca el balón como si fuera suyo de siempre.'],['Que se los jueguen en el entrenamiento',{m:4,up:.1},'Gana a la séptima tanda. Nadie protesta.'],['Se queda como está',{p:-7,m:1},'Asiente. No le ha gustado.']]),
 ST('portero',x=>x.gk,x=>x.gk,'Un error que se hizo meme','El fallo de {p} tiene millones de reproducciones.',[['Confianza total',{p:10},'«El próximo lo paro con los ojos cerrados».'],['Reírse con él delante del grupo',{m:4,p:4},'Se imprime la foto y la cuelga en su taquilla.'],['Plantearle descansar',{p:-9,b:1},'No duerme esa noche.']]),
 ST('suplente',x=>x.sub,x=>x.sub,'{p} protesta en el banquillo','{p} tiró el peto al suelo al no salir. Las cámaras lo vieron.',[['Apartarlo unos días',{b:3,p:-10,m:1},'Entrena solo, con rabia.'],['Explicarle su papel',{p:7},'No le convence del todo, pero lo entiende.'],['Que pida perdón al grupo',{m:4,p:-2},'Lo hace. Le aplauden.']]),
 ST('derbi',x=>x.rival,x=>x.cap,'El presidente de {rival} se burla','En una entrevista dice que tu club «es simpático».',[['Pegar la frase en el vestuario',{m:6},'Nadie la quita en toda la semana.'],['Contestarle en sala de prensa',{r:1,x:2,b:-2},'Tu respuesta abre los informativos.'],['Silencio',{b:3},'La directiva aprecia la elegancia.']]),
 ST('aficion',x=>x.rd>1,null,'Un niño te espera en la puerta','Lleva una pancarta: «Míster, mi abuelo vio aquí su primer partido».',[['Invitarlos al entrenamiento',{m:4,r:1},'El abuelo corrige a tu lateral. Tiene razón.'],['Firmarle la pancarta',{r:1},'Sonríe hasta las orejas.'],['No tienes tiempo',{r:-1},'Alguien lo cuenta en redes.']]),
 ST('directivo',x=>x.rd>3,x=>x.kid,'Un directivo opina del once','Un directivo «sugiere» que juegue más {p}: sería bueno para venderlo caro.',[['El once lo haces tú',{b:-5,m:5,x:1},'Se corre la voz. El vestuario te respeta más.'],['Tomar nota',{b:4,m:-3},'«Sabía que era razonable».'],['Pedir algo a cambio',{b:-1,w:.8},'Consigues un extra para fichar.']]),
 ST('cansancio',x=>x.tired>=5,x=>x.star,'El médico levanta la mano','{n} jugadores van justos de físico. Recomienda parar un día.',[['Descanso para todos',{f:9,m:3,b:-1},'Duermen. Se nota.'],['Solo los más cargados',{f:4},'Un término medio.'],['Nadie para',{f:-3,b:2,m:-2},'Aprietan los dientes.']]),
 ST('gira',x=>x.poor,null,'Un amistoso que paga las cuentas','Una marca pone dinero por un amistoso a mitad de semana, lejos.',[['Aceptar',{w:2.2,f:-8,m:-2},'Vuelven cansados y con las cuentas más sanas.'],['Mandar a los suplentes',{w:1,m:1},'Pagan menos, pero nadie se rompe.'],['Rechazarlo',{m:3,b:-3},'El tesorero suspira.']]),
 ST('obra',x=>x.rich,null,'¿Qué hacemos con el dinero?','El club va holgado y la directiva te pregunta por un gesto.',[['Bajar los abonos',{w:-3,r:3,b:1},'Colas para renovar.'],['Prima para la plantilla',{w:-2.5,m:9},'Aplauso en el vestuario.'],['Guardarlo',{b:4},'«Así se lleva un club».']]),
 ST('capitan',x=>x.cap,x=>x.cap,'{p} viene en nombre del grupo','{p} pide cambiar las concentraciones: quieren dormir en casa la víspera.',[['Aceptar',{m:7,b:-2},'Prometen no fallarte.'],['Solo en casa',{m:4},'Trato hecho.'],['No se negocia',{m:-5,b:2,p:-4},'{p} transmite el mensaje. Nadie sonríe.']]),
 ST('analista',x=>x.rd>4,x=>x.second,'Tu analista ve algo en {p}','Dice que {p} rendiría más recibiendo unos metros más atrás.',[['Probarlo toda la semana',{up:.35,f:-2},'Los primeros días no sale nada. El viernes, sí.'],['Preguntarle a él',{p:6,up:.15},'«Siempre quise jugar así».'],['No tocar lo que funciona',{b:1},'El analista guarda el informe.']]),
 ST('documental',x=>x.pos<=4&&x.rd>6,x=>x.star,'Quieren grabar el vestuario','Una plataforma ofrece dinero por meter cámaras hasta final de curso.',[['Aceptar',{w:3,r:3,m:-4},'{p} aprende rápido dónde está cada cámara.'],['Solo en los entrenamientos',{w:1.2,r:1},'Queda bonito y no molesta.'],['El vestuario es sagrado',{m:5,b:-2},'Lo celebran más que un gol.']]),
 ST('descenso',x=>x.pos>x.n-4&&x.rd>8,x=>x.cap,'Se habla de descenso','El grupo entrena en silencio. {p} propone una charla sin entrenadores.',[['Dejarlos solos',{m:7},'Salen dos horas después. Algo ha cambiado.'],['Estar presente',{m:3,b:1},'Dicen la mitad de lo que piensan.'],['Traer a una leyenda del club',{w:-.4,m:6,r:1},'Cuenta cómo se salvaron en el último minuto.']]),
 ST('lider',x=>x.pos===1&&x.rd>6,x=>x.vet,'Primeros, y con vértigo','{p} te avisa: los jóvenes miran la clasificación cada diez minutos.',[['Quitar la tabla del vestuario',{m:3,up:.1},'Alguien la dibuja en el vaho de la ducha.'],['«Miradla: es vuestra»',{m:6,b:-1},'Se lo creen.'],['Doble sesión',{f:-5,b:3},'No queda energía para los nervios.']]),
 ST('idolo',x=>x.kid&&x.star&&x.kid.pos===x.star.pos,x=>x.kid,'{p} imita a {star}','{p} se queda cada tarde copiando los movimientos de {star}.',[['Pedirle a {star} que lo ayude',{up:.35,p:8},'Acaban los dos riéndose del mismo regate.'],['Que encuentre su estilo',{p:3,up:.15},'Al principio le cuesta.']]),
 ST('padre',x=>x.second,x=>x.second,'{p} va a ser padre','Su pareja está de parto y mañana hay entrenamiento a puerta cerrada.',[['Que se vaya ya',{p:18,m:3},'Manda foto a las cuatro de la mañana.'],['Que vuelva para el partido',{p:8},'Vuelve con ojeras y sonrisa.'],['Lo necesitas aquí',{p:-16,m:-5,b:1},'Se queda. No te habla.']])
];
const stSub=(s,m)=>{const c=userClub(),p=m.pid!=null&&S.players[m.pid],x=m.x||{};
  const v={p:p?p.name:'tu capitán',edad:p?p.age:'',star:x.star||'tu figura',ciudad:c.city,estadio:c.stad||'el estadio',rival:x.rival||'el rival',goles:x.goles||0,n:x.n||0};return s.replace(/\{(\w+)\}/g,(a,k)=>v[k]!==undefined?v[k]:a);};
const stChips=e=>{const o=[],g=(k,l)=>{if(e[k])o.push(`${l} ${e[k]>0?'+':'−'}`);};g('m','vestuario');g('p','su moral');g('b','directiva');g('r','afición');g('x','tu fama');g('f','físico');if(e.w)o.push(`${e.w>0?'+':'−'}${EUR(Math.abs(Math.round(e.w*wageBill(userClub())/1e3)*1e3))}`);if(e.up)o.push('puede mejorar');return o.join(' · ');};
function pushStory(d,pid,ctx){
  const x={star:ctx.star&&ctx.star.id!==pid?ctx.star.name:ctx.second&&ctx.second.name,rival:ctx.rival&&ctx.rival.name,goles:pid!=null&&S.players[pid].ls?S.players[pid].ls.g:0,n:ctx.tired},m={ty:'story',st:d.id,pid:pid==null?undefined:pid,x,exp:S.t+12};
  m.title=stSub(d.title,m);m.body=stSub(d.body,m);m.ch=d.ops.map((o,i)=>({k:String(i),l:`<span class="stl">${esc(stSub(o[0],m))}<small>${esc(stChips(o[1]))}</small></span>`}));inbox(m);
}
function storyWeek(){
  const c=userClub(),s=stSt();if(!c||c.players.length<14||S.inbox.some(m=>m.ty==='story'&&!m.done))return;
  if(typeof S.sty.cid==='number'&&S.sty.cid!==c.id)s.q=[];s.cid=c.id;
  const ctx=stCtx();
  /* primero, lo que dejaste a medias */
  const i=s.q.findIndex(q=>q.t<=S.t);
  if(i>=0){const q=s.q.splice(i,1)[0],d=STORIES.find(z=>z.id===q.id),p=S.players[q.pid];if(d&&(q.pid==null||(p&&p.club===c.id))){pushStory(d,q.pid,ctx);s.last=S.t;return;}}
  if(!leagueOf(c.id).rd||S.t-s.last<17||Math.random()>.7)return;
  const ok=STORIES.filter(d=>d.cond&&(s.seen[d.id]==null||S.t-s.seen[d.id]>720)&&d.cond(ctx));if(!ok.length)return;
  /* lo que depende de tu momento pesa más que lo general */
  const hot=['racha','euforia','descenso','lider','triste','cansancio','goleador'],d=pickWeighted(ok.map(z=>[z,hot.includes(z.id)?4:1])),p=d.who&&d.who(ctx);
  if(d.who&&!p)return;
  s.seen[d.id]=S.t;s.last=S.t;pushStory(d,p?p.id:null,ctx);
}
const _eventsG=eventsWeek;
eventsWeek=function(){_eventsG();storyWeek();};
const _respondG=respond;
respond=function(id,key){
  const m=S.inbox.find(x=>x.id===id);if(!m||m.done||m.ty!=='story')return _respondG(id,key);
  const d=STORIES.find(x=>x.id===m.st),o=d&&d.ops[+key],c=userClub();m.done=true;if(!o){save();return null;}
  const e=o[1],p=m.pid!=null?S.players[m.pid]:null,W=wageBill(c);let extra='';
  if(e.b)c.board=clamp(c.board+e.b,0,100);if(e.r)c.rep=clamp(c.rep+e.r,2,95);if(e.x)S.mgr.rep=clamp(S.mgr.rep+e.x,5,98);
  if(e.w){const v=Math.round(e.w*W/1e3)*1e3;c.budget+=v;S.ledger.unshift({t:S.t,k:'bonus',v,txt:m.title});}
  if(e.m||e.f)c.players.forEach(i=>{const q=S.players[i];if(!q)return;if(e.m)q.mo=clamp((q.mo==null?70:q.mo)+e.m,0,100);if(e.f)q.fit=clamp(q.fit+e.f,15,100);});
  if(p&&e.p)p.mo=clamp((p.mo==null?70:p.mo)+e.p,0,100);
  if(p&&e.up&&p.ovr<p.pot&&Math.random()<e.up){p.ovr++;p._why='Un gesto tuyo en el momento justo: sube un punto.';extra=` ${p.name} sube a ${p.ovr}.`;}
  if(o[3])stSt().q.push({id:o[3],pid:m.pid,t:S.t+ri(24,40)});
  const txt=stSub(o[2],m)+extra;m.res=txt;news(txt,'n');save();return txt;
};

/* ningún club se queda sin equipo: ni el que dejas, ni los que perdieron a sus porteros */
function healClubs(){S.clubs.forEach(c=>{if(!c||c.id===S.user)return;let gk=0;c.players.forEach(i=>{if(S.players[i]&&S.players[i].pos==='GK')gk++;});if(c.players.length<18||!gk)refillClub(c,20);});}
const _weeklyG=weeklyTick;
weeklyTick=function(){const r=_weeklyG.apply(this,arguments);healClubs();return r;};
