/* La Jaula · subasta por rendimiento, peso de las habilidades y carrera profesional */
(function(){

/* ---------- cuánto rindes ---------- */
JA.ELITE=['real-madrid','fc-barcelona','manchester-city','liverpool','liverpool-fc','bayern-munchen','fc-bayern-munchen','bayern-munich','paris-saint-germain','psg','inter-milan','inter','arsenal','arsenal-fc'];
JA.GRANDE=['atletico-de-madrid','juventus','ac-milan','milan','chelsea','chelsea-fc','manchester-united','borussia-dortmund','napoli','ssc-napoli','as-roma','roma','tottenham','tottenham-hotspur','bayer-leverkusen','benfica','fc-porto','ajax'];
JA.nivelClub=c=>!c?60:JA.ELITE.includes(c.slug)?84:JA.GRANDE.includes(c.slug)?79:c.division===1?(JA.BIG.includes(c.pais)?72:66):c.division===2?60:56;
JA.recientes=g=>(g.log||[]).filter(x=>x.n!=null).slice(-8);
JA.rend=function(g){
  const l=JA.recientes(g),n=l.length,nota=n?l.reduce((s,x)=>s+x.n,0)/n:6.5,gol=n?l.reduce((s,x)=>s+(x.g||0)+(x.a||0)*.6,0)/n:0;
  let top=0;if(!g.pro&&g.acad){const p=JA.pos(g,'global');top=p<=10?3:p<=100?1.5:0;}
  const titulos=g.pro?Math.min(4,g.pro.palmares.length+g.pro.premios.length):(g.campeon?3:0);
  const partes={media:JA.media(g),nota:+((nota-7)*4).toFixed(1),goles:+Math.min(9,gol*3).toFixed(1),fama:+(g.fama/25).toFixed(1),extra:top+titulos};
  return {total:Math.round(Object.values(partes).reduce((s,x)=>s+x,0)),partes,prom:nota,gol,n};
};
JA.ROLOF=d=>d>=4?'Titular indiscutible':d>=-3?'Titular':d>=-9?'Rotación con minutos':'Pelear el puesto';
JA.anual=(score,c)=>Math.round(40000*Math.pow(1.125,JA.clamp(score,45,110)-55)*(JA.ELITE.includes(c.slug)?1.35:JA.GRANDE.includes(c.slug)?1.2:c.division===1?1:.6)/1000)*1000;
const pais=g=>JA.PAIS_CONT&&g.pais;
JA.interesados=function(g,score,excl){
  return JA.CLUBS.filter(c=>{if(excl.includes(c.slug)||!c.slug)return false;const d=score-JA.nivelClub(c);
    if(c.division>2&&score>=64)return false;if(c.division===2&&score>=76)return false;
    if(c.division===1&&!JA.BIG.includes(c.pais)&&score>=86&&c.pais!==g.pais)return false;
    return d>=-6&&d<=22;});
};
const clubDe=slug=>JA.CLUBS.find(c=>c.slug===slug);
const elegirClub=(g,score,l)=>{const peso=l.map(c=>{const d=Math.abs(score-JA.nivelClub(c)-4);return [c,JA.r()*24-d+(c.pais===g.pais?3:0)+(JA.ELITE.includes(c.slug)&&score>=84?14:JA.GRANDE.includes(c.slug)&&score>=80?9:0)];}).sort((a,b)=>b[1]-a[1]);return peso.length?peso[0][0]:null;};
/* ---------- la subasta: los clubes pujan, suben o se bajan según cómo juegas ---------- */
JA.pujas=function(g,_n,r){
  const S=JA.rend(g).total,P=g.puja||(g.puja={rondas:0,b:{},fuera:[]});P.rondas++;
  const buena=!r||r.nota>=7.5,mala=r&&r.nota<6.3,salen=[];
  for(const [slug,x] of Object.entries(P.b)){
    x.antes=x.monto;x.nuevo=false;const c=clubDe(slug);
    if(!c||(mala&&JA.r()<.4)){delete P.b[slug];P.fuera.push(slug);if(c)salen.push(c.nombre);continue;}
    const sube=r?(r.nota-7)*.05+r.goles*.05+(r.gana?.03:-.02):0;
    x.monto=Math.round(Math.max(x.monto*(1+Math.max(-.15,sube)),mala?0:JA.anual(S,c)*x.gusto)/1000)*1000;
  }
  const meta=Math.min(12,4+P.rondas*2),max=Object.keys(P.b).length;
  let entran=mala?0:Math.max(max?0:4,Math.min(meta-max,buena?3+(r?Math.min(2,r.goles):0):1));
  while(entran-->0){const c=elegirClub(g,S,JA.interesados(g,S,Object.keys(P.b).concat(P.fuera)));if(!c)break;const gusto=+(.88+JA.r()*.3).toFixed(2);P.b[c.slug]={monto:JA.anual(S,c)*gusto,gusto,nuevo:true};P.b[c.slug].monto=Math.round(P.b[c.slug].monto/1000)*1000;}
  if(!Object.keys(P.b).length){const c=elegirClub(g,S,JA.CLUBS.filter(x=>x.slug&&x.division===2));P.b[c.slug]={monto:JA.anual(S,c),gusto:1,nuevo:true};}
  P.salen=salen;
  return JA.ofertasDePuja(g);
};
JA.ofertasDePuja=function(g){
  const S=JA.rend(g).total;
  return Object.entries(g.puja.b).map(([slug,x])=>{const c=clubDe(slug),d=S-JA.nivelClub(c),sueldo=Math.round(x.monto/52/100)*100;
    return {c,sueldo,anual:x.monto,antes:x.antes,nuevo:x.nuevo,min:JA.rolDe(g,c),diff:d,clausula:Math.round(x.monto*(6+Math.max(0,d)/3)/100000)*100000,motivo:`Les falta ${JA.NECESITA[g.pos]}`};
  }).sort((a,b)=>b.anual-a.anual);
};
/* cómo quedas frente a los demás de La Jaula */
JA.cotizados=function(g){
  const P=g.puja,mio=Math.max(...Object.values(P.b).map(x=>x.monto)),base={slug:'',division:1,pais:''};
  const otros=[];for(let k=1;k<=40;k++){const x=JA.juvenil(g,k),n=JA.nombreEnRanking(g,k),m=JA.mediaDe?JA.mediaDe(g,k,k,300):x.media;
    otros.push({n,media:m,monto:JA.anual(m+4+(JA.hash(g.seed+k,P.rondas*7)%90)/10,base),yo:false});}
  const todos=otros.concat({n:g.nombre,media:JA.media(g),monto:mio,yo:true}).sort((a,b)=>b.monto-a.monto),pos=todos.findIndex(x=>x.yo)+1;
  return {pos,top:todos.slice(0,8),mio};
};
JA.dolar=n=>n>=1e6?`$${(n/1e6).toFixed(n>=1e7?0:2)} M`:`$${Math.round(n/1000)} mil`;

/* ---------- el peso de las habilidades, a la vista ---------- */
JA.PASIVA={rank:1,fama:1,err:1,fis:1,ent:1,quim:1,radar:1};
JA.detalleHab=(g,m,s,op)=>JA.activas(g).map(h=>[h,JA.bonoJugada(Object.assign({},g,{hab:[h.id]}),m,s,op)]).filter(x=>x[1]>0);
const _jugarC=JA.jugar;
JA.jugar=function(g,m,op){
  const d=JA.detalleHab(g,m,JA.sit(g,m),op),bruto=d.reduce((a,x)=>a+x[1],0),k=bruto>18?18/bruto:1;
  const x=_jugarC(g,m,op);
  const I=g.impacto||(g.impacto={}),M=m.habs||(m.habs={});
  d.forEach(([h,v])=>{for(const o of [I,M]){const e=o[h.id]||(o[h.id]={u:0,p:0});e.u++;e.p+=v*k/100;}});
  return x;
};
const _finC=JA.fin;
JA.fin=function(g,m){
  const r=_finC(g,m);
  r.habs=Object.entries(m.habs||{}).map(([id,e])=>({id,u:e.u,p:e.p})).sort((a,b)=>b.p-a.p);
  if(!g.pro&&g.fase>=8&&r.gana&&g.paso>=2)g.campeon=true;
  return r;
};
JA.impactoTxt=function(g,h){
  if(JA.PASIVA[h.ef])return 'Efecto permanente: no suma a una jugada concreta, actúa solo.';
  const e=(g.impacto||{})[h.id];
  return e?`Ha actuado en ${e.u} jugada${e.u>1?'s':''} y te ha regalado unas ${e.p.toFixed(1)} que habrías fallado.`:'Todavía no ha entrado en acción desde que se mide.';
};

/* ---------- carrera profesional, al estilo modo carrera ---------- */
const nombre=p=>JA.nombreAzar(p);
const ciudadDe=c=>c.ciudad||c.pais;
JA.equipoLiga=function(club){
  let l=JA.CLUBS.filter(c=>c.pais===club.pais&&c.division===club.division&&c.nombre!==club.nombre);
  if(l.length<9)l=l.concat(JA.CLUBS.filter(c=>c.pais===club.pais&&c.division!==club.division&&c.nombre!==club.nombre).sort((a,b)=>a.division-b.division));
  if(l.length<9)l=l.concat(JA.CLUBS.filter(c=>c.division===club.division&&c.pais!==club.pais&&c.nombre!==club.nombre));
  /* los históricos siempre están en la liga */
  const fijos=l.filter(c=>JA.ELITE.includes(c.slug)||JA.GRANDE.includes(c.slug)).slice(0,5);
  return fijos.concat(JA.barajar(l.filter(c=>!fijos.includes(c)))).slice(0,9);
};
JA.entrarPro=function(g){
  const P=g.pro;if(P.v2)return;P.v2=true;
  const v=JA.vida(g);P.dinero+=v.dinero;v.dinero=P.dinero;
  g.exComp=g.rivales;JA.plantel(g);
  P.coach=nombre(P.club.pais);
  v.pend=null;v.cola=[];v.ultima=null;const S=JA.soc(g);S.buzon=[];S.hist.mentor=[];
  JA.anota(g,'mentor',false,`Bienvenido a ${P.club.nombre}. Aquí se gana el puesto cada semana.`);
};
JA.plantel=function(g){
  const P=g.pro,n=JA.nivelClub(P.club),base=g.exComp||g.rivales;
  g.rivales=base.map((x,i)=>{const nm=nombre(P.club.pais);return Object.assign({},x,{n:nm,apodo:nm.split(' ').pop(),frase:'Compañero de vestidor.',media:n+JA.int(-6,5),quim:JA.int(30,48)});});
};
JA.temporada=function(g){
  const P=g.pro;JA.entrarPro(g);
  const rivales=JA.equipoLiga(P.club),yo={n:P.club.nombre,slug:P.club.slug,r:JA.nivelClub(P.club),yo:true};
  const t=[yo,...rivales.map(c=>({n:c.nombre,slug:c.slug,r:JA.nivelClub(c)}))].map(x=>Object.assign(x,{j:0,g:0,e:0,p:0,gf:0,gc:0,pts:0}));
  const ge=JA.generacion(g);
  const dg=t.slice(1).map(x=>{const v=ge.find(z=>z.club===x.n);return {n:v?v.n:nombre(P.club.pais),ex:v?v.ap:'',club:x.n,q:v?.3+(v.m-60)/50*(['DEL','EXT'].includes(v.pos)?1:.35):.3+JA.r()*.45+(x.r-60)/90,g:0};});
  P.liga={t,goleadores:dg,jornada:0,total:rivales.length*2};
  const orden=JA.barajar(rivales),r=c=>Math.round(JA.nivelClub(c));
  const cal=orden.concat(orden).map((c,i)=>{const v=dg.find(x=>x.club===c.nombre&&x.ex),vuelta=i>=orden.length;return {n:`Jornada ${i+1} · ${c.nombre}${v?` · ${vuelta?'revancha':'reencuentro'} con ${v.n} «${v.ex}»`:''}`,liga:c.nombre,r:r(c)+((i+(vuelta?1:0))%2?1:0),tipo:v||(vuelta&&r(c)>=79)?'final':undefined};});
  const otro=()=>JA.pick(rivales);
  cal.splice(4,0,{n:'Copa · cuartos',r:r(otro()),copa:1});
  if(P.club.division===1&&(JA.nivelClub(P.club)>=72||P.clasificado))cal.splice(12,0,{n:'Continental · semifinal',r:76+JA.int(0,6),cont:1,tipo:'final'});
  const llama=JA.rend(g).total>=76||g.hitos.includes('Debut en selección')&&JA.media(g)>=74;
  if(llama)cal.splice(8,0,{n:'Selección de '+g.pais,r:72+JA.int(0,6),sel:1,tipo:'final'});
  if(llama&&P.temp%2===0)cal.push({n:`${P.temp%4===2?'Mundial':'Copa de selecciones'} · grupo`,r:73+JA.int(0,3),mundo:1,sel:1,tipo:'final'});
  P.inv=false;P.mitad='';P.salida=false;P.mundoG='';
  P.cal=cal;P.i=0;P.st={pj:0,g:0,a:0,sum:0};P.copa=false;P.cont=false;
  const gm=Math.round(cal.length*(['DEL','EXT'].includes(g.pos)?.8:g.pos==='MED'?.4:.12));
  P.metas={g:Math.max(1,gm),nota:7,pos:JA.nivelClub(P.club)>=79?2:JA.nivelClub(P.club)>=70?5:7};
  JA.nuevaSemana(g);
};
/* titular: por nivel, confianza y, sobre todo, por lo que estás haciendo */
JA.titular=function(g){
  const P=g.pro,l=JA.recientes(g).slice(-4),prom=l.length?l.reduce((s,x)=>s+x.n,0)/l.length:0;
  if(prom>=7.4)return true;
  if(prom&&prom<6)return false;
  return g.dt>=40&&JA.media(g)>=P.puesto.media-4;
};
const marca=(x,gf,gc)=>{x.j++;x.gf+=gf;x.gc+=gc;if(gf>gc){x.g++;x.pts+=3;}else if(gf===gc){x.e++;x.pts++;}else x.p++;};
const goles=(a,b)=>{let n=0;const p=JA.clamp(.24+(a-b)/80,.06,.6);for(let i=0;i<5;i++)if(JA.r()<p)n++;return n;};
JA.jornada=function(g,rival,r){
  const L=g.pro.liga,yo=L.t.find(x=>x.yo),ri=L.t.find(x=>x.n===rival);if(!ri)return;
  marca(yo,r.mio,r.suyo);marca(ri,r.suyo,r.mio);
  const resto=JA.barajar(L.t.filter(x=>x!==yo&&x!==ri));
  for(let i=0;i+1<resto.length;i+=2){const a=resto[i],b=resto[i+1],ga=goles(a.r,b.r),gb=goles(b.r,a.r);marca(a,ga,gb);marca(b,gb,ga);}
  L.goleadores.forEach(x=>{if(JA.r()<x.q*.95)x.g+=JA.r()<.22?2:1;});
  L.yo=(L.yo||0)+r.goles;L.jornada++;
};
JA.tabla_=g=>g.pro.liga.t.slice().sort((a,b)=>b.pts-a.pts||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf);
JA.pichichi=g=>g.pro.liga.goleadores.concat({n:g.nombre,club:g.pro.club.nombre,g:g.pro.liga.yo||0,yo:true}).sort((a,b)=>b.g-a.g).slice(0,6);
/* por partido: el agente cobra, el nivel de vida cuesta y la fama paga */
JA.flujo=g=>{const P=g.pro,bruto=Math.round(P.sueldo*(P.liga&&P.liga.total?2.2:3)),agente=Math.round(bruto*.1),gastos=Math.round(bruto*(.2+.05*(P.vida.casa+P.vida.coche))),marca=Math.round(Math.max(0,g.fama-30)*P.sueldo*.03);return {bruto,agente,gastos,marca,neto:bruto-agente-gastos+marca};};
const _proTras=JA.proTras;
/* en profesional los rivales aprietan más */
const rival0=JA.proRival;
JA.proRival=function(g){const o=rival0(g);o.rival+=8+({DEL:4,EXT:2,MED:-3,DFC:-4,POR:-2}[g.pos]||0);o.n=JA.titular(g)?6:4;return o;};
JA.proTras=function(g,r){
  const P=g.pro,k=P.cal[P.i];
  P.dinero+=JA.flujo(g).neto;JA.vida(g).dinero=P.dinero;
  if(k.liga)JA.jornada(g,k.liga,r);
  if(!k.liga)JA.siguienteRonda(P,k,r.gana,P.i+(k.mundo?1:3));
  return _proTras(g,r);
};
JA.cierre=function(g){
  const P=g.pro,c=P.club,media=P.st.pj?P.st.sum/P.st.pj:6,tit=JA.titular(g),t=JA.tabla_(g),puesto=t.findIndex(x=>x.yo)+1;
  const st={pj:P.st.pj,g:P.st.g,a:P.st.a,nota:+media.toFixed(2)};
  P.total.pj+=st.pj;P.total.g+=st.g;P.total.a+=st.a;
  const ganado=[],premios=[];
  if(puesto===1)ganado.push(c.division===1?'Liga':'Liga de ascenso');else if(puesto===2&&c.division>1)ganado.push('Ascenso');
  if(P.copaG)ganado.push('Copa');if(P.contG)ganado.push('Copa continental');if(P.mundoG)ganado.push(P.mundoG);
  const lider=JA.pichichi(g)[0];
  if(lider&&lider.yo&&lider.g>0)premios.push('Máximo goleador de la liga');
  if(P.edad<=20&&media>=7.2&&!P.premios.some(x=>x.startsWith('Jugador revelación')))premios.push('Jugador revelación');
  if(media>=8.3&&puesto<=3)premios.push('Mejor jugador de la liga');
  const gala=JA.gala(g,{c,st,media,ganado});if(gala.pos===1)premios.push('Balón de Oro');
  const m=P.metas,cumplidas=[st.g>=m.g,media>=m.nota,puesto<=m.pos].filter(Boolean).length;
  ganado.forEach(x=>P.palmares.push(`${x} ${P.temp} · ${c.nombre}`));premios.forEach(x=>P.premios.push(`${x} · temporada ${P.temp}`));
  const w=JA.POS[g.pos].armas[g.arma],propios=[...new Set([...JA.POS[g.pos].clave,w[1],w[2],'control','vision','temple','resistencia'])];
  const antes=JA.media(g),sube=P.edad<=21?JA.int(2,3):P.edad<=25?JA.int(1,2):P.edad<=29?JA.int(0,1):0;
  if(sube)propios.forEach(a=>g.atr[a]=Math.min(Math.max(g.pot,g.atr[a]),g.atr[a]+sube+(tit?0:-1)));
  if(P.edad>=30)['velocidad','potencia','resistencia','salto'].forEach(a=>g.atr[a]=Math.max(25,g.atr[a]-(P.edad>=33?JA.int(2,3):1)));
  if(P.edad>=34)['regate','control','temple'].forEach(a=>g.atr[a]=Math.max(25,g.atr[a]-1));
  P.hist.push({temp:P.temp,edad:P.edad,club:P.mitad?`${P.mitad} / ${c.nombre}`:c.nombre,slug:c.slug,...st,puesto,titulos:ganado.concat(premios),media:JA.media(g)});
  g.fama=JA.clamp(g.fama+(ganado.length+premios.length)*6+cumplidas*2,0,100);
  P.dinero+=cumplidas*P.sueldo*4;
  P.clasificado=puesto<=4&&c.division===1;P.copaG=P.contG=false;
  if(puesto<=2&&c.division>1)P.club=Object.assign({},c,{division:c.division-1});
  P.edad++;P.temp++;P.contrato--;P.puesto.media=JA.nivelClub(P.club)-6+JA.int(-3,3);
  const fis=(g.atr.velocidad+g.atr.resistencia+g.atr.potencia+g.atr.salto)/4,obligado=P.edad>40||(P.edad>=33&&fis<45);
  let cedido='';
  if(P.cedidoDe){P.club=P.cedidoDe;P.cedidoDe=null;cedido='Vuelves de la cesión. ';JA.plantel(g);}
  else if(!tit&&P.edad<=23&&c.division<3){const l=JA.CLUBS.filter(x=>x.division===c.division+1&&x.pais===c.pais);if(l.length){P.cedidoDe=c;P.club=JA.pick(l);cedido=`Perdiste el puesto con ${P.puesto.n}: te ceden a ${P.club.nombre}. `;g.dt=60;P.puesto.media=JA.nivelClub(P.club)-6;JA.plantel(g);}}
  const resumen={st,puesto,titulos:ganado.concat(premios),sube:JA.media(g)-antes,msg:cedido,metas:cumplidas,gala};
  if(obligado)return {t:'balance',resumen,sig:{t:'retiro'}};
  /* sin contrato y con una mala temporada nadie te firma */
  if(P.contrato<=0&&!P.cedidoDe&&media<6.4){resumen.msg=`Terminó tu contrato tras una temporada de ${media.toFixed(1)}: ningún club te ofrece otro.`;return {t:'balance',resumen,sig:{t:'retiro'}};}
  return {t:'balance',resumen,sig:P.cedidoDe?{t:'nueva'}:{t:'mercado',ofertas:JA.mercado(g),puedeRetirar:P.edad>=32}};
};
JA.mercado=function(g){
  const P=g.pro,R=JA.rend(g),S=R.total,edad=P.edad>32?.6:1;
  const hacer=(c,extra)=>{const d=S-JA.nivelClub(c),anual=Math.round(JA.anual(S,c)*edad*(.9+JA.r()*.25)/1000)*1000;return Object.assign({c,anual,sueldo:Math.round(anual/52/100)*100,min:JA.rolDe(g,c),diff:d},extra);};
  const actual=hacer(P.club,{renovar:true});actual.sueldo=Math.max(actual.sueldo,Math.round(P.sueldo*(1+Math.max(0,R.prom-6.8)*.12)/100)*100);actual.anual=actual.sueldo*52;
  if(P.contrato<=0)actual.motivo='Tu contrato termina';
  const out=[actual],usados=[P.club.slug],n=S>=88?7:S>=76?5:S>=66?4:2;
  for(let i=0;i<n;i++){const c=elegirClub(g,S,JA.interesados(g,S,usados));if(!c)break;usados.push(c.slug);out.push(hacer(c,{motivo:`Buscan ${JA.NECESITA[g.pos]}`}));}
  return [out[0],...out.slice(1).sort((a,b)=>b.anual-a.anual)];
};
const prometer=(g,o)=>{const P=g.pro,n=JA.nivelClub(o.c),tit=o.minutos||/Titular/.test(o.min||'');
  g.dt=o.min==='Titular indiscutible'?75:tit?65:o.min==='Rotación con minutos'?50:42;
  P.puesto={n:JA.nombreAzar(o.c.pais),media:tit?Math.min(n-6,JA.media(g)+2):n-4+JA.int(-2,3)};};
JA.debutar=function(g,o){
  const media=JA.media(g);JA.ATR.forEach(a=>g.atr[a]=Math.max(25,g.atr[a]-2));
  g.pro={club:o.c,sueldo:o.sueldo,contrato:3,edad:18,temp:1,dinero:o.sueldo*4,vida:{casa:0,coche:0,fund:0},moral:70,capitan:45,puesto:{n:'',media:media},
    hist:[],palmares:[],premios:[],cedidoDe:null,i:0,les:0,st:{pj:0,g:0,a:0,sum:0},total:{pj:0,g:0,a:0},minutos:o.min};
  prometer(g,o);g.sotano=0;g.hitos.push(`Debut con ${o.c.nombre}`);delete g.puja;
  JA.temporada(g);
  return {t:'debut'};
};
JA.desdeAbajo=(g,club)=>JA.debutar(g,{c:club,sueldo:9000,min:'Rotación con minutos'});
JA.fichar=function(g,o){
  const P=g.pro;
  P.sueldo=o.sueldo;P.contrato=3;if(o.clausula===true)g.fama=Math.min(100,g.fama+8);
  if(!o.renovar){g.hitos.push(`Temporada ${P.temp}: fichó por ${o.c.nombre}`);P.club=o.c;P.capitan=35;P.coach=JA.nombreAzar(o.c.pais);prometer(g,o);JA.plantel(g);}
  else if(o.minutos)g.dt=Math.max(g.dt,65);
  JA.temporada(g);return {t:'semana',msg:`Temporada ${P.temp} con ${P.club.nombre}.`};
};

/* ---------- ya fuera de la academia, nada de la academia ---------- */
const nombreRel0=JA.nombreRel;
JA.nombreRel=(g,k)=>k==='mentor'&&g.pro&&g.pro.coach?g.pro.coach:nombreRel0(g,k);
const SOLO_ACADEMIA=['cumple','noche','capitan','prensa','apuesta','pueblo','soledad_','mo3','mo4','mo7','video','rival'];
const D=(id,quien,obj,texto,ops)=>[id,quien,obj,texto,ops,g=>!!g.pro&&g.partidos>=0];
const o=(t,e,re,eco)=>eco?[t,e,re,eco]:[t,e,re];
JA.DECIS.push(
 D('pr1','agente','contrato','Se filtró que un club más grande pregunta por ti. La afición de tu equipo pide que hables.',[o('«Estoy feliz aquí»',{fama:2,mentor:8,agente:-6},'La grada canta tu nombre.'),o('No confirmar ni negar',{agente:6,mentor:-4},'{agente} sonríe: la puja sube sola.'),o('«Algún día quiero jugar ahí»',{fama:6,mentor:-10,ego:6},'Portada al día siguiente.')]),
 D('pr2','mentor','camiseta','{director} te ofrece el 10. Su dueño actual sigue en el plantel.',[o('Aceptarlo',{ego:8,fama:5,quim:-5},'La camiseta pesa. Te la pones.'),o('Esperar a que él se vaya',{quim:8,mentor:5},'Te lo agradece delante de todos.')]),
 D('pr3','papa','llave','Ya puedes comprarle a tu familia la casa que siempre quisieron en {ciudad}.',[o('Comprarla',{dinero:-60000,mama:25,papa:25,animo:18},'{mama} no suelta las llaves ni para saludarte.',[3,'{papa} manda foto de la primera cena en la casa nueva.',{animo:8,temple:2}]),o('Todavía no',{papa:-2,temple:1},'«No hay prisa, hijo».')]),
 D('pr4','agente','botines','Una marca grande quiere un botín con tu nombre.',[o('Firmar',{dinero:40000,fama:8,fat:6,agente:10},'«{apodo}» ya está impreso en la suela.'),o('Exigir que una parte vaya a canchas de {ciudad}',{dinero:20000,fama:10,papa:10,animo:8},'Aceptan. Inauguran la primera en verano.')]),
 D('pr5','mentor','pizarra','{director} te pide liderar la charla antes de un partido grande.',[o('Hablar desde la experiencia en La Jaula',{quim:9,mentor:6,temple:2},'Silencio. Luego golpes en las taquillas.'),o('Que hable el capitán',{quim:3},'Cada quien en su lugar.')]),
 D('pr6','amigo','maleta','{amigo} quiere mudarse contigo «unos meses».',[o('Recibirlo',{amigo:18,animo:10,fat:6},'La casa huele a comida de {ciudad} y a desorden.'),o('Ayudarle a rentar algo cerca',{dinero:-3000,amigo:8},'Se ven los días libres.'),o('Decirle que no es momento',{amigo:-14,fat:-5},'«Entendido, figura».')])
);
const pend0=JA.pendiente;
JA.pendiente=function(g){
  if(!g.pro)return pend0(g);
  const lista=JA.DECIS;JA.DECIS=lista.filter(d=>!SOLO_ACADEMIA.includes(d[0]));
  try{return pend0(g);}finally{JA.DECIS=lista;if(JA.vida(g).pend&&!lista.some(d=>d[0]===JA.vida(g).pend.id))JA.vida(g).pend=null;}
};
/* en la carrera, la cartera es una sola y los nombres cambian */
const vida0=JA.vida;
JA.vida=function(g){const v=vida0(g);if(g.pro&&g.pro.v2)v.dinero=g.pro.dinero;JA.EFN.mentor=g.pro?'Técnico':'Director';const p=JA.PLANES.find(x=>x[0]==='mentor');if(p)p[1]=g.pro?'Pedir consejo a tu entrenador':'Pedir consejo al director';return v;};
const aplicar0=JA.aplicar;
JA.aplicar=function(g,e){aplicar0(g,e);if(g.pro&&g.pro.v2&&e.dinero)g.pro.dinero=Math.max(0,g.pro.dinero+e.dinero);};
const plan0=JA.plan;
JA.plan=function(g,id){const p=JA.PLANES.find(x=>x[0]===id),v=JA.vida(g),antes=v.libres,cabe=v.dinero>=p[2],t=plan0(g,id);if(g.pro&&g.pro.v2&&cabe&&antes>0&&p[2]&&!p[4].dinero)g.pro.dinero=Math.max(0,g.pro.dinero-p[2]);return t;};
JA.PRENSA=JA.PRENSA.map(x=>x.replace('Secreto del cuarto','Secreto del vestidor'));
const evento0=JA.evento;
JA.evento=function(g,cat,sig){
  if(!g.pro)return evento0(g,cat,sig);
  let e,i=0;do e=evento0(g,cat==='vida'?'pro':cat,sig);while(/director|cuarto|debutar|pueblo|Jaula|academia/i.test(JSON.stringify(JA.EVENTOS[e.cat][e.i]))&&++i<20);return e;
};
})();
