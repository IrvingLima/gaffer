/* La Jaula · carrera larga: ida y vuelta, invierno, selección, tu generación y Balón de Oro */
(function(){
const club=n=>JA.CLUBS.find(c=>c.nombre===n);
const cerca=(nivel,pais)=>{const l=JA.CLUBS.filter(c=>c.slug&&c.division<=2&&Math.abs(JA.nivelClub(c)-nivel)<=5),casa=l.filter(c=>c.pais===pais);const de=casa.length&&JA.r()<.45?casa:l.length?l:JA.CLUBS.filter(c=>c.slug&&c.division===1);return JA.pick(de);};

/* ---------- papel que te ofrecen: tu nivel frente al del club, corregido por cómo vienes jugando ---------- */
JA.huecoCon=function(g,c){const R=JA.rend(g);return JA.nivelClub(c)-JA.media(g)-Math.max(0,R.prom-7)*3-Math.min(4,R.gol*1.2)-(g.fama>=80?1.5:0);};
JA.rolDe=(g,c)=>{const h=JA.huecoCon(g,c);return h<=2?'Titular indiscutible':h<=8?'Titular':h<=13?'Rotación con minutos':'Pelear el puesto';};
const interes0=JA.interesados;
JA.interesados=(g,s,e)=>{const l=interes0(g,s,e),r=l.filter(c=>JA.huecoCon(g,c)<=15);return r.length>=3?r:l;};

/* ---------- tu generación: los que salieron contigo de La Jaula también hacen carrera ---------- */
JA.generacion=function(g){
  if(g.gen)return g.gen;const P=g.pro,ex=g.exComp||[],t=P?P.temp-1:0,mia=JA.media(g);
  g.gen=ex.map((x,i)=>{const pot=78+JA.hash(g.seed+i,31)%15,m=Math.min(pot,Math.round(JA.clamp(x.media||mia,60,74)+t*1.6)),c=cerca(m+4,g.pais);return {n:x.n,ap:x.apodo,pos:x.pos,m,pot,club:c.nombre,slug:c.slug,edad:P?P.edad:18,g:0,tot:0,tit:0,bo:0};});
  return g.gen;
};
JA.astros=function(g){
  if(g.astros)return g.astros;const paises=['Brasil','Francia','Inglaterra','España','Argentina','Portugal','Alemania','Italia'];
  g.astros=paises.map((p,i)=>nuevoAstro(g,p,i));return g.astros;
};
const nuevoAstro=(g,p,i)=>{const c=JA.pick(JA.CLUBS.filter(x=>JA.ELITE.includes(x.slug)));return {n:JA.nombreAzar(p),pos:JA.pick(['DEL','DEL','EXT','MED','DFC']),m:86+JA.int(0,5),edad:JA.int(22,29),club:c.nombre,slug:c.slug,bo:0};};
/* una temporada de los demás: goles, nota y cambios de club */
function curso(g){
  const out=[],marca=x=>{const base={DEL:.62,EXT:.45,MED:.24,LAT:.08,MCD:.07,DFC:.06,POR:0}[x.pos]??.1,pj=JA.int(24,34);x.g=Math.round(pj*base*Math.max(.3,(x.m-55)/28)*(.8+JA.r()*.45));x.nota=+(6.35+(x.m-60)/26+JA.r()*.7).toFixed(2);x.tit=(x.tit||0)+(x.gano=JA.r()<(x.m-68)/50?1:0);x.tot=(x.tot||0)+x.g;out.push(x);};
  JA.generacion(g).forEach(marca);JA.astros(g).forEach(marca);return out;
}
function envejecer(g){
  JA.generacion(g).forEach(x=>{x.edad++;x.m=Math.round(JA.clamp(x.edad<=26?Math.min(x.pot,x.m+JA.int(0,3)):x.edad<=30?x.m+JA.int(-1,1):x.m-JA.int(0,2),55,95));
    if(JA.r()<.35||Math.abs(JA.nivelClub(club(x.club))-x.m-3)>10){const c=cerca(x.m+3,g.pais);x.club=c.nombre;x.slug=c.slug;}});
  g.astros=JA.astros(g).map((x,i)=>{x.edad++;if(x.edad>33)return nuevoAstro(g,JA.pick(['Brasil','Francia','Inglaterra','España','Argentina','Portugal','México','Japón']),i);x.m=JA.clamp(x.m+(x.edad<=27?JA.int(0,1):JA.int(-2,0)),82,94);return x;});
}
JA.gala=function(g,d){
  const val=(m,nota,go,tit,niv)=>(m-60)*1.6+(nota-6)*9+Math.min(12,go*.35)+Math.min(12,tit*4)+(niv-70)*.5;
  const l=curso(g).map(x=>({n:x.n,ap:x.ap,club:x.club,slug:x.slug,m:x.m,g:x.g,nota:x.nota,ref:x,v:val(x.m,x.nota,x.g,x.gano,JA.nivelClub(club(x.club)))}));
  l.push({n:g.nombre,ap:g.apodo,club:d.c.nombre,slug:d.c.slug,m:JA.media(g),g:d.st.g,nota:d.st.nota,yo:true,v:d.st.pj<8?0:val(JA.media(g),d.media,d.st.g,d.ganado.length,JA.nivelClub(d.c))});
  l.sort((a,b)=>b.v-a.v);if(l[0].ref)l[0].ref.bo=(l[0].ref.bo||0)+1;
  const pos=l.findIndex(x=>x.yo)+1,lim=x=>{const {ref,...y}=x;y.v=Math.round(y.v);return y;};
  const G={temp:g.pro.temp,pos,top:l.slice(0,10).map(lim),yo:lim(l[pos-1])};
  (g.pro.galas=g.pro.galas||[]).unshift({temp:G.temp,n:l[0].n,club:l[0].club,pos});envejecer(g);return G;
};

/* ---------- partidos que te pierdes: el equipo sigue jugando sin ti ---------- */
const sinTi=(g,r)=>{const n=JA.nivelClub(g.pro.club),f=(a,b)=>{let k=0;const p=JA.clamp(.24+(a-b)/80,.06,.6);for(let i=0;i<5;i++)if(JA.r()<p)k++;return k;};const mio=f(n,r),suyo=f(r,n);return {mio,suyo,goles:0,gana:mio>suyo};};
JA.siguienteRonda=function(P,k,gana,desde){
  if(!gana)return;const mete=(n,o)=>P.cal.splice(Math.min(P.cal.length,desde),0,Object.assign({n,r:k.r+3,tipo:'final'},o));
  if(k.copa){if(k.n==='Copa · cuartos')mete('Copa · semifinal',{copa:1});else if(k.n==='Copa · semifinal')mete('Copa · final',{copa:1});else P.copaG=true;}
  if(k.cont){if(k.n==='Continental · semifinal')mete('Continental · final',{cont:1});else P.contG=true;}
  if(k.mundo){const R=['grupo','octavos','cuartos','semifinal','final'],[t,f]=k.n.split(' · '),i=R.indexOf(f);if(i<4)P.cal.splice(desde,0,{n:`${t} · ${R[i+1]}`,r:k.r+2,mundo:1,sel:1,tipo:'final'});else P.mundoG=t==='Mundial'?'Campeón del mundo':'Campeón continental de selecciones';}
};
JA.perdidos=function(g,desde,hasta){
  const P=g.pro;
  for(let i=desde;i<hasta;i++){const k=P.cal[i];if(!k)continue;const r=sinTi(g,k.r);if(k.liga)JA.jornada(g,k.liga,r);else JA.siguienteRonda(P,k,r.gana,hasta+(k.mundo?0:2));}
};

/* ---------- mercado de invierno ---------- */
JA.invierno=function(g){
  const P=g.pro;P.inv=true;if(P.cedidoDe)return null;const R=JA.rend(g);
  const l=JA.mercado(g).slice(1).filter(o=>P.salida||(R.prom>=7&&JA.nivelClub(o.c)>=JA.nivelClub(P.club)-2)).slice(0,P.salida?4:2);
  if(!l.length)return null;l.forEach(o=>o.motivo=P.salida?'Saben que quieres salir':'Pagan para tenerte ya');return {t:'invierno',ofertas:l};
};
JA.ficharInvierno=function(g,o){
  const P=g.pro,st=P.st,de=P.club.nombre,temp=P.temp,copas=[P.copaG,P.contG];
  P.salida=false;JA.fichar(g,o);P.st=st;P.temp=temp;P.inv=true;P.mitad=de;P.copaG=copas[0];P.contG=copas[1];
  P.cal.filter(k=>k.liga&&+k.n.match(/\d+/)[0]<=9).forEach(k=>JA.jornada(g,k.liga,sinTi(g,k.r)));P.liga.yo=0;
  P.cal=P.cal.filter(k=>(k.liga&&+k.n.match(/\d+/)[0]>9)||k.mundo);P.i=0;
  P.metas.g=st.g+Math.max(1,Math.round(P.metas.g*.45));JA.nuevaSemana(g);
  return {t:'semana',msg:`Fichaje de invierno: de ${de} a ${P.club.nombre}.`};
};
const tras0=JA.proTras;
JA.proTras=function(g,r){
  const P=g.pro,k=P.cal[P.i],s=tras0(g,r);
  if(k.mundo&&r.gana&&k.n.endsWith('final')&&!k.n.endsWith('semifinal')&&!g.hitos.includes(P.mundoG||''))g.hitos.push(P.mundoG||'');
  const n=P.cal[P.i];if((s.t==='semana'||(s.t==='aviso'&&s.sig.t==='semana'))&&!P.inv&&n&&/^Jornada 10 /.test(n.n)){const v=JA.invierno(g);if(v){if(s.t==='semana')return v;s.sig=v;}}
  return s;
};

/* ---------- hablar con el club ---------- */
JA.CHARLAS=[['minutos','Pedir más minutos','El técnico te escucha si vienes bien'],['aumento','Pedir aumento','Tu agente aprieta: cuenta tu nota'],['salida','Pedir salir','Más ofertas en el próximo mercado · el técnico se enfría']];
JA.puedeCharla=g=>g.pro.charla==null||g.pro.charla.t!==g.pro.temp||g.pro.i-g.pro.charla.i>=6;
JA.charla=function(g,id){
  if(!JA.puedeCharla(g))return 'Ya hablaste hace poco. Espera unos partidos.';
  const P=g.pro,R=JA.rend(g);P.charla={t:P.temp,i:P.i};
  if(id==='salida'){P.salida=true;g.dt=JA.clamp(g.dt-10,0,100);g.fama=JA.clamp(g.fama-2,0,100);return `${P.coach} lo sabe. En el próximo mercado llegarán más clubes; hasta entonces, demuestra.`;}
  if(id==='minutos'){if(JA.titular(g))return 'Ya eres titular: te mira extrañado.';if(JA.r()<.35+(R.prom-6)*.2+g.dt/400){P.puesto.media-=5;g.dt=JA.clamp(g.dt+8,0,100);return `«Te lo has ganado». ${P.coach} te da el sitio de ${P.puesto.n} unas semanas.`;}g.dt=JA.clamp(g.dt-4,0,100);return '«Entrena y calla». Habrá que ganárselo en la cancha.';}
  if(JA.r()<.15+(R.prom-6.6)*.35+(P.contrato<=1?.15:0)){const v=Math.round(P.sueldo*1.15/100)*100;P.sueldo=Math.max(v,P.sueldo+100);return `Sueldo nuevo: ${JA.dolar(P.sueldo*52)} al año.`;}
  g.dt=JA.clamp(g.dt-3,0,100);return 'El director deportivo sonríe y no firma nada.';
};

/* ---------- jugar rápido: una semana y un partido con tu plan ---------- */
JA.simular=function(g){
  while(g.bloques<JA.bloques(g))JA.accion(g,g.fat>42?'descanso':'tecnica');
  const m=JA.partido(g,JA.rivalDe(g));m.plan=g.plan||'seguro';m.sim=true;
  while(m.i<m.n){const x=JA.r();const op=m.plan==='riesgo'?(x<.45?'e':'a'):m.plan==='seguro'?(x<.4?'s':'a'):(x<.2?'s':x<.85?'a':'e');JA.jugar(g,m,(op==='s'&&m.ult==='s')||(op==='e'&&JA.prob(g,m,'e')<40)?'a':op);}
  return JA.fin(g,m);
};
})();
