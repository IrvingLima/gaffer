"use strict";
/* ================= La Jaula · reglas: jugador, puesto, partidos, días, torre, mundo y carrera ================= */
(function(){
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pk=l=>l[Math.floor(R()*l.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mez=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=ri(0,i);[l[i],l[j]]=[l[j],l[i]];}return l;};
Object.assign(LJ,{ri,pk,cl,mez});
LJ.media=g=>{const w=LJ.ROL[g.rol].w;let s=0,t=0;for(const k in w){s+=w[k]*g.at[k];t+=w[k];}return Math.round(s/t);};
/* ---------- creación ---------- */
LJ.nuevo=function(f){
  const w=LJ.ROL[f.rol].w,at={};Object.keys(LJ.ATR).forEach(k=>{at[k]=w[k]?ri(49,52)+w[k]:ri(38,44);});if(f.rol!=='POR')at.ref=25;
  return {v:5,nombre:f.nombre,apodo:f.apodo||f.nombre.split(' ')[0],pais:f.pais,ciudad:f.ciudad,num:231,dorsal:f.dorsal||9,rol:f.rol,pie:f.pie||'D',at,xp:0,pts:3,armas:{[f.arma]:1},eq:[f.arma],hambre:30,energia:90,fam:0,
    nodo:0,puesto:231,vivos:240,mejor:231,llaves:0,vinc:Object.fromEntries(LJ.GENTE.map(p=>[p.id,LJ.CELDA.includes(p.id)?20:5])),fuera:[],equipo:LJ.CELDA.slice(),ratos:{},form:{},log:[],pj:0,goles:0,asis:0,cortes:0,paradas:0,liga:null,piso:0,acad:null,valor:0,pro:null,hitos:[],ini:Date.now()};
};
/* ---------- guion ---------- */
const N=[['esc','prologo'],['tuto'],['esc','carta'],['acto',1],['esc','llegada'],['esc','celda9'],['dia'],['esc','puerta'],['puerta'],['esc','puerta_ok'],['acto',2],['esc','dia_ligas'],['dia'],['liga',0],['dia'],['esc','gemelos'],['liga',1],['dia'],['esc','notario'],['liga',2],['dia'],['esc','marea'],['liga',3],['corte'],
 ['acto',3],['esc','torre'],['dia'],['piso',0],['dia'],['piso',1],['esc','grieta'],['dia'],['piso',2],['dia'],['piso',3],['dia'],['piso',4],['esc','gasolina'],['dia'],['piso',5],['esc','azotea'],
 ['acto',4],['esc','mundo'],['acad'],['dia'],['mundo',0],['dia'],['mundo',1],['esc','visita'],['dia'],['mundo',2],['dia'],['mundo',3],['dia'],['mundo',4],['acto',5],['esc','final_pre'],['dia'],['esc','final_axel'],['final'],['esc','salida'],['subasta']];
LJ.GUION=N;LJ.nodo=g=>N[g.nodo]||['pro'];
LJ.ACTOS=[null,['El pabellón','Doscientos cuarenta. Una puerta.'],['Cinco celdas','Gana y elige. Pierde y despide a alguien.'],['La Torre','Seis pisos. Uno contra uno.'],['El mundo mira','Ahora tienes precio.'],['La última cerradura','Todos los que se fueron juegan hoy.']];
LJ.acto=g=>{let a=0;for(let i=0;i<=Math.min(g.nodo,N.length-1);i++)if(N[i][0]==='acto')a=N[i][1];return a;};
LJ.avanza=g=>{g.nodo++;g.dia=null;return LJ.nodo(g);};
/* ---------- puesto: la media manda, la forma empuja ---------- */
const TAB=[[44,238],[50,224],[53,196],[57,140],[61,88],[65,50],[69,26],[73,12],[77,4],[81,1]];
LJ.recalcula=function(g){
  const f=g.log.slice(-5),nt=f.length?f.reduce((s,x)=>s+x.nota,0)/f.length:6.4,v=LJ.media(g)+(nt-6.6)*2.2+Object.keys(g.form).length*.12;let p=238;
  for(let i=1;i<TAB.length;i++){const [a,x]=TAB[i-1],[b,y]=TAB[i];if(v>=b){p=y;continue;}if(v>=a)p=x+(y-x)*(v-a)/(b-a);break;}
  const min=[200,150,18,5,2,1][LJ.acto(g)]||1,ant=g.puesto;g.puesto=Math.round(cl(ant+(p-ant)*.6,g.uno?1:Math.max(min,1),Math.max(1,g.vivos-1)));g.mejor=Math.min(g.mejor,g.puesto);return ant-g.puesto;
};
LJ.efectos=function(g,fx){
  if(!fx)return [];const o=[];
  if(fx.h){g.hambre=cl(g.hambre+fx.h,0,100);o.push(['Hambre',fx.h]);}if(fx.e){g.energia=cl(g.energia+fx.e,5,100);o.push(['Energía',fx.e]);}if(fx.fam){g.fam=cl(g.fam+fx.fam,0,100);o.push(['Fama',fx.fam]);}
  if(fx.x){g.xp+=fx.x;o.push(['Experiencia',fx.x]);sube(g);}
  if(fx.at)for(const k in fx.at){const q=k==='ref'&&g.rol!=='POR'?'men':k;g.at[q]=Math.min(99,g.at[q]+fx.at[k]);o.push([LJ.ATR[q],fx.at[k]]);}
  if(fx.v)for(const k in fx.v){const id=k==='*'?null:k;if(id){g.vinc[id]=cl((g.vinc[id]||0)+fx.v[k],0,100);o.push([LJ.G9(id).n.split(' ')[0],fx.v[k]]);}}
  if(fx.vt){g.equipo.forEach(id=>{g.vinc[id]=cl((g.vinc[id]||0)+fx.vt,0,100);});o.push(['Celda 9',fx.vt]);}
  if(g.pro){if(fx.d){const n=Math.round(g.pro.sueldo*40*fx.d/1000)*1000;g.pro.dinero+=n;o.push(['Dinero',n]);}if(fx.ent){g.pro.ent=cl(g.pro.ent+fx.ent,0,100);o.push(['Entrenador',fx.ent]);}}
  return o;
};
function sube(g){let n=0;while(g.xp>=30){g.xp-=30;g.pts++;n++;}return n;}
LJ.coste=v=>v>=96?10:v>=93?7:v>=88?4:v>=81?3:v>=73?2:1;
LJ.mejora=(g,k)=>{const c=LJ.coste(g.at[k]);if(g.pts<c||g.at[k]>=99||(k==='ref'&&g.rol!=='POR'))return false;g.pts-=c;g.at[k]++;return true;};
/* ---------- armas ---------- */
LJ.fam=g=>g.rol==='POR'?'p':LJ.ROL[g.rol].m[1]>0?'ad':'a';
LJ.sirve=(g,id)=>LJ.ARMA[id]&&LJ.ARMA[id][2].split('').some(c=>LJ.fam(g).includes(c));
LJ.aprende=function(g,id){if(!g.armas[id])g.armas[id]=1;else g.armas[id]=Math.min(4,g.armas[id]+1);const mx=LJ.ranuras(g);if(g.eq.length<mx&&!g.eq.includes(id))g.eq.push(id);};
LJ.ranuras=g=>LJ.acto(g)>=4||g.pro?3:2;
LJ.tienda=g=>Object.keys(LJ.ARMA).filter(id=>id!=='eclipse'&&LJ.sirve(g,id)&&!g.armas[id]);
/* ---------- partidos ---------- */
/* mis compañeros en el campo: los del grupo con más vínculo rinden mejor */
LJ.mios=function(g,niv){
  if(g.pro)return [{num:7,niv:g.pro.niv,n:''},{num:10,niv:g.pro.niv+1,n:''},{num:8,niv:g.pro.niv,n:''}];
  const l=g.equipo.concat(g.fich||[]).filter(id=>id!==g.rolde).map(LJ.G9).filter(Boolean).sort((a,b)=>(g.vinc[b.id]||0)-(g.vinc[a.id]||0)).map(p=>({id:p.id,num:p.num,n:p.ap,rol:p.rol,niv:Math.round(p.niv+(LJ.acto(g)-1)*3.2+(g.vinc[p.id]||0)*.09)}));
  const o=l.filter(p=>p.rol!=='POR');while(o.length<4)o.push({num:ri(60,190),niv:niv||50});return o;
};
LJ.partido=function(g,o){
  const n=o.inst||5,min=[];for(let i=0;i<n;i++)min.push(cl(Math.round(8+(82/n)*i+R()*(70/n)),3,i===n-1?90:86));if(n>=4&&min[n-1]<80)min[n-1]=ri(81,90);
  return Object.assign({t:o.t,riv:o.riv,niv:o.niv,min,k:0,gm:0,gr:0,mg:0,ma:0,mc:0,mp:0,fallos:0,nota:6,tr:cl(Math.round(g.hambre*.45),0,60),usos:Object.fromEntries(g.eq.map(id=>[id,1+Math.floor((g.armas[id]||1)/2)])),log:[],formN:[],est:g.estudio?1:0,gan:null},o.extra||{});
};
LJ.opciones=function(g,M){
  const E=LJ.ROL[g.rol],r=R(),modo=E.m[2]?'arco':r<E.m[0]?'ataque':'defensa',dos=(l)=>mez(l.filter(x=>!(M.usadas||[]).includes(x))).slice(0,2);
  if(modo==='arco'){const l=['lejano','mano','cruzado','doble','penal'],p=[25,24,24,17,10];let q=R()*100,i=0;while(q>p[i]&&i<4)q-=p[i++];return {modo,l:[l[i]]};}
  if(modo==='defensa')return {modo,l:[pk(Object.keys(LJ.DEF))]};
  let l=dos(E.esc);if(l.length<2)l=mez(E.esc).slice(0,2);return {modo,l};
};
/* configuración de una ocasión para el campo */
LJ.cfg=function(g,M,modo,esc,x){
  const can=Math.max(.55,Math.min(1,g.energia/55)),at=Object.assign({},g.at);if(can<1){at.vel=Math.round(at.vel*(.82+.18*can));at.reg=Math.round(at.reg*(.88+.12*can));}
  const nv=50+(M.niv-50)*.85,cap=M.cap&&LJ.G9(M.cap),riv=[];if(cap&&cap.rol!=='POR')riv.push({num:cap.num,n:cap.ap,niv:nv+5,id:cap.id,est:cap.rol==='EXT'?'rayo':'',nem:1});if(M.otro){const o=LJ.G9(M.otro);riv.push({num:o.num,n:o.ap,niv:nv+4,id:o.id,nem:1});}
  while(riv.length<5)riv.push({num:[2,4,5,6,3,8,14][riv.length],niv:nv+ri(-3,3)});
  return Object.assign({modo,esc,espejo:R()<.5,yo:{at,num:g.pro?g.dorsal:g.num>99?g.num:g.num},mios:LJ.mios(g,nv),riv,niv:nv,gk:nv+(cap&&cap.rol==='POR'?5:0),gkm:nv,gkest:cap&&cap.arma==='felino'?'felino':'',dif:M.est?.86:1,trance:false},x||{});
};
const BIEN=['gol','asistencia','golmio','corteyo','corte','aguantas','paradayo'];LJ.BIEN=BIEN;
/* cierra una ocasión y devuelve lo que hay que contar */
LJ.cierra=function(g,M,modo,f){
  let r=f.r;const t=f.tags.slice(),min=M.min?M.min[M.k]||90:60;if(modo==='arco'&&r==='parada')r='paradayo';if(modo==='defensa'&&['fuera','palo','parada','tiempo'].includes(r))r='aguantas';if(min>=85)t.push('ultimo');if(M.contra9)t.push('contra9');M.contra9=0;if(f.esc==='doble')t.push('doble9');if(f.esc==='penal')t.push('penal9');
  const v={gol:1.35,asistencia:1.05,golmio:.6,corteyo:.95,corte:.4,aguantas:.55,paradayo:.95,encajado:-.75,robo:-.35,parada:-.05,palo:-.05,fuera:-.25,bloqueo:-.2,tiempo:-.35}[r]||0;
  M.nota=cl(M.nota+v,3,10);let tr={gol:26,asistencia:22,golmio:12,corteyo:22,corte:9,aguantas:14,paradayo:20,encajado:6,robo:4}[r]||8;tr+=t.filter(x=>x==='regate').length*9;
  if(r==='gol'){M.gm++;M.mg++;}else if(r==='asistencia'){M.gm++;M.ma++;}else if(r==='golmio')M.gm++;else if(r==='encajado')M.gr++;else if(r==='corteyo')M.mc++;else if(r==='paradayo')M.mp++;
  const rr=r==='paradayo'?'parada':r,nuevas=[],rep=[];LJ.FORM.forEach(F=>{if((modo!=='arco'&&r==='parada')&&['segura','estirada','final','dosarmas'].includes(F.id))return;let ok=false;try{ok=F.ok(t,rr);}catch(e){}if(!ok)return;const n=g.form[F.id]=(g.form[F.id]||0)+1;if(n===1){nuevas.push(F);g.pts+=F.x;}else rep.push(F);tr+=n===1?14:5;M.nota=cl(M.nota+(n===1?.35:.12),3,10);M.formN.push(F.id);});
  M.tr=cl(M.tr+tr,0,100);if(t.includes('trance'))M.tr=0;const bien=BIEN.includes(r);if(!bien)M.fallos++;
  M.log.push({min,r,nuevas:nuevas.map(x=>x.id)});return {r,bien,nuevas,rep,t,min};
};
/* lo que pasa en el campo mientras no la tocas */
LJ.entre=function(g,M){
  const pw=g.pro?.16:.35,d=(LJ.media(g)*pw+LJ.mios(g,M.niv).slice(0,3).reduce((s,x)=>s+x.niv,0)/3*(1-pw))-(50+(M.niv-50)*.85)+(M.nota-6)*3,o=[],ata=LJ.ROL[g.rol].m[0],a=cl(.15+(1-ata)*.17+d*.009,.04,.5),b=cl(.2-d*.009-(LJ.ROL[g.rol].m[2]?.12:0)+(g.pro?.05:0),.03,.45);
  if(R()<a){M.gm++;o.push('mio');}if(R()<b){M.gr++;o.push('riv');}return o;
};
LJ.acabaPartido=function(g,M){
  if(M.gm===M.gr&&M.desempate!==false){const p=.5+(M.nota-6.5)*.06;if(R()<p){M.gan=true;M.pen=1;}else{M.gan=false;M.pen=1;}if(M.empate)M.gan=null;}else M.gan=M.gm>M.gr;if(M.gan)M.nota=cl(M.nota+.3,3,10);
  M.nota=Math.round(M.nota*10)/10;g.pj++;g.goles+=M.mg;g.asis+=M.ma;g.cortes+=M.mc;g.paradas+=M.mp;g.log.push({r:M.riv,nota:M.nota,g:M.mg,a:M.ma,gan:M.gan,gm:M.gm,gr:M.gr,t:M.t});if(g.log.length>60)g.log.shift();
  const xp=Math.round(((M.nota-3)*9+M.mg*8+M.ma*7+M.mc*4+M.mp*3+(M.gan?12:0))*(g.pro?(g.pro.edad>=31?.2:g.pro.edad>=26?.34:.5)*(g.rol==='POR'?.5:g.rol==='DFC'?.75:1):1)*(M.t==='piso'&&!M.gan?.3:1));g.xp+=xp;const p0=g.pts,sub=sube(g);g.energia=cl(g.energia-22,5,100);g.hambre=cl(g.hambre+(M.gan?2:7),0,100);g.estudio=0;if(M.gan&&!g.pro)g.llaves++;
  g.equipo.slice(0,3).forEach(id=>{g.vinc[id]=cl((g.vinc[id]||0)+(M.ma?4:1.5),0,100);});
  const mv=LJ.recalcula(g);return {xp,pts:sub,mv};
};
/* ---------- celdas ---------- */
LJ.iniLiga=g=>{g.liga=[{n:'Celda 9',yo:1,p:0,dg:0}].concat(LJ.CELDAS.map(c=>({n:c.n,niv:c.niv,p:0,dg:0})));};
LJ.jornada=function(g,i,M){
  const T=g.liga,y=T[0],r=T[i+1],sm=(a,b,x,z)=>{a.dg+=x-z;b.dg+=z-x;if(x>z)a.p+=3;else if(z>x)b.p+=3;else{a.p++;b.p++;}};sm(y,r,M.gm,M.gr);if(M.pen){if(M.gan)y.p+=1;else r.p+=1;}
  const otros=[[[2,3],[4,1]],[[1,3]],[[1,2],[4,3]],[[2,4]]][i]||[];otros.forEach(([a,b])=>{const A=T[a],B=T[b],d=(A.niv-B.niv)/14,x=Math.max(0,Math.round(1.3+d+R()*1.8-.9)),z=Math.max(0,Math.round(1.3-d+R()*1.8-.9));sm(A,B,x,z);});
};
LJ.tablaLiga=g=>g.liga.slice().sort((a,b)=>b.p-a.p||b.dg-a.dg);
/* cuando pierdes, uno de los tuyos hace la maleta */
LJ.condenado=g=>g.equipo.slice().sort((a,b)=>(LJ.G9(a).niv+(g.vinc[a]||0)*.2)-(LJ.G9(b).niv+(g.vinc[b]||0)*.2))[0];
LJ.echa=(g,id)=>{g.equipo=g.equipo.filter(x=>x!==id);if(!g.fuera.includes(id))g.fuera.push(id);};
/* ---------- mundo ---------- */
LJ.ofertasAcad=function(g){const c=LJ.CONT[g.pais]||'EU',l=mez(LJ.ACAD),b=['vel','reg','tir','pas','def','men'];return [l.find(a=>a.cont===c)].concat(l.filter(a=>a.cont!==c).slice(0,3)).filter(Boolean).map(a=>{const w=Object.keys(LJ.ROL[g.rol].w);return {slug:a.slug,at:pk(w),n:ri(2,4),puja:Math.round((LJ.media(g)-40)*ri(16,26)/10)*100000};}).sort((x,y)=>y.puja-x.puja);};
LJ.rivMundo=g=>{if(!g.mundo||g.mundo.length<5){const l=mez(LJ.ACAD.filter(a=>a.slug!==g.acad));g.mundo=l.slice(0,5).map(a=>a.slug);}return g.mundo;};
LJ.NIVM=[62,65,68,70,73];
LJ.tasa=function(g){const f=g.log.slice(-3),nt=f.length?f.reduce((s,x)=>s+x.nota,0)/f.length:6.5,m=LJ.media(g);return Math.round(Math.pow(1.17,m-50)*(.7+Math.max(0,nt-5.5)*.32)*(1+g.fam/160)*900000/1e5)*1e5;};
LJ.pizarra=function(g){const v=g.valor||LJ.tasa(g),base=LJ.GENTE.filter(p=>p.niv>=60).map(p=>({n:p.ap,v:Math.round(Math.pow(1.17,p.niv+(LJ.acto(g)-3)*2-50)*1.35*900000/1e5)*1e5,id:p.id}));return base.concat({n:g.apodo,v,yo:1}).sort((a,b)=>b.v-a.v);};
/* ---------- carrera ---------- */
const ELITE=['real-madrid','fc-barcelona','manchester-city','liverpool','liverpool-fc','bayern-munchen','fc-bayern-munchen','paris-saint-germain','inter','arsenal','arsenal-fc'],GRAN=['atletico-de-madrid','juventus','ac-milan','milan','chelsea','chelsea-fc','manchester-united','borussia-dortmund','napoli','ssc-napoli','as-roma','tottenham-hotspur','bayer-leverkusen','benfica','fc-porto','ajax'],BIG=['España','Inglaterra','Italia','Alemania','Francia'];
LJ.nivelClub=c=>ELITE.includes(c.slug)?85:GRAN.includes(c.slug)?80:c.div===1?(BIG.includes(c.pais)?74:68):c.div===2?62:55;
LJ.sueldo=(m,c)=>Math.round(1800*Math.pow(1.128,m-60)*(ELITE.includes(c.slug)?1.5:GRAN.includes(c.slug)?1.2:1)/100)*100;
LJ.ofertas=function(g,n,x){
  const m=LJ.media(g)+(g.log.slice(-6).reduce((s,q)=>s+q.nota,0)/Math.max(1,g.log.slice(-6).length)-6.7)*1.6+(x||0),mx=Math.min(89,m),act=g.pro&&g.pro.club,l=Object.values(LJ.CLUB).filter(c=>c.slug!==act&&c.div<=2).map(c=>[c,LJ.nivelClub(c)]).filter(q=>q[1]<=mx+7&&q[1]>=mx-9);
  return l.map(([c,v])=>[c,v+R()*13+(c.pais===g.pais?3:0)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([c])=>{const v=LJ.nivelClub(c),d=LJ.media(g)-v;return {slug:c.slug,sueldo:Math.round(LJ.sueldo(LJ.media(g),c)*(.85+R()*.4)/100)*100,anos:ri(2,5),rol:d>=2?'Titular':d>=-5?'Rotación':'Suplente',prima:0};}).map(o=>Object.assign(o,{prima:Math.round(o.sueldo*ri(12,40)/1000)*1000}));
};
LJ.firma=function(g,o){
  const c=LJ.CLUB[o.slug],P=g.pro||(g.pro={edad:18,temp:0,dinero:0,hist:[],pal:[],prem:[],sel:0,selg:0});P.club=c.slug;P.niv=LJ.nivelClub(c);P.sueldo=o.sueldo;P.anos=o.anos;P.dinero+=o.prima;P.ent=o.rol==='Titular'?62:o.rol==='Rotación'?46:34;P.desde=P.temp+1;g.hitos.push(`${P.temp?'Ficha':'Debut profesional'}: ${c.n}`);
};
const LIGA=['liga','liga','copa0','liga','cont0','liga','copa1','liga','cont1','liga'];
LJ.temporada=function(g){
  const P=g.pro,c=LJ.CLUB[P.club];P.temp++;if(P.temp>1)P.edad++;P.k=0;P.g=0;P.a=0;P.pj=0;P.ns=[];P.copa=1;P.cont=P.niv>=79||P.cla?1:0;P.cla=0;P.niv=LJ.nivelClub(c);
  let l=(LJ.CLUBES[c.pais][c.div-1]||[]).filter(x=>x.slug!==c.slug);const f=l.filter(x=>LJ.nivelClub(x)>=79);l=f.slice(0,6).concat(mez(l.filter(x=>!f.includes(x)))).slice(0,11);
  P.tabla=[{s:c.slug,p:0,dg:0,yo:1,f:ri(-5,2)}].concat(l.map(x=>({s:x.slug,p:0,dg:0,f:ri(-4,7)})));P.cal=LIGA.filter(x=>!x.startsWith('cont')||P.cont);P.riv=mez(l.map(x=>x.slug));g.energia=95;
};
LJ.papel=g=>{const P=g.pro,v=LJ.media(g)-P.niv+(P.ent-50)*.22;return v>=1?'Titular':v>=-6?'Rotación':'Suplente';};
LJ.partidoPro=function(g){
  const P=g.pro,k=P.cal[P.k],pa=LJ.papel(g),inst=pa==='Titular'?4:pa==='Rotación'?3:2;let c,t,niv;
  if(k==='liga'){c=LJ.CLUB[P.riv[P.k%P.riv.length]];t='Liga';niv=LJ.nivelClub(c);}
  else if(k.startsWith('copa')){c=LJ.CLUB[pk(P.riv)];t=k==='copa0'?'Copa · semifinal':'Copa · final';niv=LJ.nivelClub(c)+(k==='copa0'?7:10);}
  else{const l=Object.values(LJ.CLUB).filter(x=>x.slug!==P.club&&LJ.nivelClub(x)>=79);c=pk(l);t=k==='cont0'?'Torneo continental · semifinal':'Torneo continental · final';niv=LJ.nivelClub(c)+(k==='cont0'?7:10);}
  return LJ.partido(g,{t:'pro',riv:c.n,niv,inst,extra:{slug:c.slug,tit:t,kk:k,papel:pa,empate:k==='liga'}});
};
LJ.trasPro=function(g,M){
  const P=g.pro,T=P.tabla,y=T[0];P.pj++;P.g+=M.mg;P.a+=M.ma;P.ns.push(M.nota);P.ent=cl(P.ent+(M.nota-6.4)*4,0,100);g.fam=cl(g.fam+(M.nota-6.5)*1.6+(M.mg?1.5:0),0,100);
  const sim=(a,b,x,z)=>{a.dg+=x-z;b.dg+=z-x;if(x>z)a.p+=3;else if(z>x)b.p+=3;else{a.p++;b.p++;}};
  if(M.kk==='liga'){const r=T.find(x=>x.s===M.slug);if(r)sim(y,r,M.gm,M.gr);
    /* entre partido y partido pasan cinco jornadas más */
    for(let j=0;j<5;j++){const m=mez(T);for(let i=0;i+1<m.length;i+=2){const A=m[i],B=m[i+1],na=A.yo?P.niv+(LJ.media(g)-P.niv)*.14+(A.f||0):LJ.nivelClub(LJ.CLUB[A.s])+(A.f||0),nb=B.yo?P.niv+(LJ.media(g)-P.niv)*.14+(B.f||0):LJ.nivelClub(LJ.CLUB[B.s])+(B.f||0),d=(na-nb)/11;sim(A,B,Math.max(0,Math.round(1.35+d+R()*2.6-1.3)),Math.max(0,Math.round(1.35-d+R()*2.6-1.3)));}
      const pa=M.papel,q=pa==='Titular'?1:pa==='Rotación'?.6:.25;if(R()<q){P.pj++;const w=LJ.ROL[g.rol].w,pg=({DC:.52,EXT:.36,MCO:.3,MC:.14,MCD:.07,LAT:.06,DFC:.06,POR:0}[g.rol])*(1+(LJ.media(g)-P.niv)*.045),pa2=({DC:.18,EXT:.32,MCO:.34,MC:.24,MCD:.12,LAT:.18,DFC:.04,POR:0}[g.rol])*(1+(LJ.media(g)-P.niv)*.03);if(R()<pg){P.g++;g.goles++;}if(R()<pg*.3){P.g++;g.goles++;}if(R()<pa2){P.a++;g.asis++;}g.pj++;}}}
  if(M.kk==='copa0')P.copa=M.gan?2:0;if(M.kk==='copa1'&&M.gan){P.pal.push({t:'Copa',c:P.club,y:P.temp});P.ga=(P.ga||[]).concat('la copa');}if(M.kk==='cont0')P.cont=M.gan?2:0;if(M.kk==='cont1'&&M.gan){P.pal.push({t:'Título continental',c:P.club,y:P.temp});P.ga=(P.ga||[]).concat('el título continental');}
  P.k++;while(P.k<P.cal.length&&((P.cal[P.k]==='copa1'&&P.copa!==2)||(P.cal[P.k]==='cont1'&&P.cont!==2)))P.k++;
};
LJ.tablaPro=g=>g.pro.tabla.slice().sort((a,b)=>b.p-a.p||b.dg-a.dg);
LJ.cierreTemp=function(g){
  const P=g.pro,T=LJ.tablaPro(g),pos=T.findIndex(x=>x.yo)+1,nt=P.ns.reduce((s,x)=>s+x,0)/Math.max(1,P.ns.length),prem=[],c=LJ.CLUB[P.club];if(pos===1){P.pal.push({t:c.div===1?'Liga':'Liga de 2ª',c:P.club,y:P.temp});(P.ga=P.ga||[]).push('la liga');}
  if(pos<=4&&c.div===1)P.cla=1;const m=LJ.media(g),tit=(P.ga||[]).length,idx=m*1+(nt-6.5)*5+tit*3+Math.min(10,(P.g+P.a*.7)*.22);
  if(P.g>=27&&c.div===1)prem.push('Máximo goleador');if(P.edad<=21&&m>=74&&nt>=6.9)prem.push('Mejor joven');if(nt>=(g.rol==='POR'?8.4:7.6)&&m>=80&&c.div===1)prem.push('Mejor jugador de la liga');if(c.div===1&&P.niv>=74&&idx>=112)prem.push('Mejor jugador del mundo');
  prem.forEach(x=>P.prem.push({t:x,y:P.temp}));const h={y:P.temp,edad:P.edad,c:P.club,pos,g:P.g,a:P.a,pj:P.pj,nota:Math.round(nt*10)/10,tit:P.ga||[],prem,m};P.hist.push(h);P.ga=null;P.dinero+=P.sueldo*45;P.anos--;
  /* la edad: hasta los 23 creces solo, desde los 31 pagas la cuenta */
  const w=Object.keys(LJ.ROL[g.rol].w);let ed=0;if(P.edad<=20)ed=2;else if(P.edad<=23)ed=1;else if(P.edad<=26)ed=1;else if(P.edad>=36)ed=-13;else if(P.edad>=34)ed=-10;else if(P.edad>=32)ed=-7;else if(P.edad>=30)ed=-3;
  for(let i=0;i<Math.abs(ed);i++){const k=ed<0?pk(['vel','vel',w[0],w[1],...w]):pk(w);g.at[k]=cl(g.at[k]+Math.sign(ed),30,99);}h.ed=ed;P.desc=c.div===1&&pos>=T.length-1;return h;
};
LJ.toca=g=>{const P=g.pro;return P.temp%2===0&&LJ.media(g)>=73;};
/* ---------- partidas de la versión anterior: tu jugador sigue, en el punto equivalente ---------- */
LJ.migra=function(o){
  const m={DEL:'DC',EXT:'EXT',MED:'MC',MCD:'MCD',LAT:'LAT',DFC:'DFC',POR:'POR'},rol=o.rol==='MCO'?'MCO':m[o.pos]||'DC',g=LJ.nuevo({nombre:o.nombre,apodo:o.apodo,pais:o.pais,ciudad:o.ciudad,dorsal:o.num,rol,arma:LJ.ROL[rol].ar[0]}),a=o.atr||{},q=(...k)=>Math.round(k.reduce((s,x)=>s+(a[x]||50),0)/k.length);
  g.at={vel:q('velocidad','velocidad','resistencia'),reg:q('regate','control'),tir:q('tiro','tiro','potencia'),pas:q('pase','pase','vision'),def:q('defensa','defensa','salto'),men:q('vision','temple'),ref:rol==='POR'?q('porteria','porteria','salto'):25};
  g.pj=o.partidos||0;g.goles=o.goles||0;g.asis=o.asis||0;g.fam=Math.min(100,o.fama||0);g.hambre=cl(o.ego||40,20,100);LJ.ROL[rol].ar.slice(0,2).forEach(x=>LJ.aprende(g,x));g.pts=4;g.llaves=3;
  const al=(t,k)=>{const i=N.findIndex(x=>x[0]===t&&(k==null||x[1]===k));g.nodo=i;};
  if(o.pro&&o.pro.club){const c=LJ.CLUB[o.pro.club.slug]||Object.values(LJ.CLUB).find(x=>x.n===o.pro.club.nombre)||LJ.CLUBES['España'][1][0];al('subasta');g.nodo++;g.acad=o.acad||null;g.puesto=1;g.mejor=1;g.vivos=23;g.uno=1;LJ.firma(g,{slug:c.slug,sueldo:LJ.sueldo(LJ.media(g),c),anos:Math.max(1,o.pro.contrato||2),rol:'Titular',prima:0});
    Object.assign(g.pro,{edad:(o.pro.edad||18),temp:Math.max(0,(o.pro.temp||1)-1),dinero:o.pro.dinero||0,pal:(o.pro.palmares||[]).map(x=>typeof x==='string'?{t:x,y:0}:{t:x.t||x.n||x.nombre||'Título',y:x.temp||x.y||0}),prem:(o.pro.premios||[]).map(x=>typeof x==='string'?{t:x,y:0}:{t:x.t||x.n||x.nombre||'Premio',y:x.temp||x.y||0}),viejo:1});g.pro.desde=g.pro.temp+1;if(g.pro.temp)g.pro.edad--;LJ.temporada(g);}
  else{const f=o.fase||0;if(f>=7){al('acto',5);g.acad=o.acad;g.vivos=23;}else if(f>=5){al('acad');g.vivos=48;}else if(f>=3){al('acto',3);g.vivos=48;}else if(f>=1){al('acto',2);g.vivos=228;}g.puesto=Math.max(2,Math.min(g.vivos-1,o.rank||150));g.mejor=g.puesto;if(f>=3)g.liga=null;}
  g.hitos.push('Llegó de la versión anterior de La Jaula');g.mig=1;return g;
};
})();
