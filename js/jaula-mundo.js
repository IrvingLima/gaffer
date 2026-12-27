"use strict";
/* La Jaula · mundo: ciudades por país, sede de cada academia y nombres acordes, progreso, vida personal y decisiones. */
JA.CIUDADES={};
`Albania:Tirana,Durrës,Shkodër;Alemania:Berlín,Múnich,Hamburgo,Colonia,Stuttgart,Dortmund,Leipzig;Angola:Luanda,Huambo,Benguela;Arabia Saudí:Riad,Yeda,Dammam,La Meca;Argelia:Argel,Orán,Constantina;Argentina:Buenos Aires,Córdoba,Rosario,La Plata,Mendoza,Santa Fe,Tucumán,Mar del Plata;Armenia:Ereván,Gyumri;Australia:Sídney,Melbourne,Brisbane,Perth,Cairns,Adelaida;Austria:Viena,Salzburgo,Graz,Linz;Azerbaiyán:Bakú,Ganyá;Benín:Cotonú,Porto Novo;Bielorrusia:Minsk,Brest,Gómel;Bolivia:La Paz,Santa Cruz,Cochabamba,El Alto;Bosnia:Sarajevo,Mostar,Banja Luka;Brasil:São Paulo,Río de Janeiro,Belo Horizonte,Porto Alegre,Salvador,Recife,Curitiba,Santos;Bulgaria:Sofía,Plovdiv,Varna;Burkina Faso:Uagadugú,Bobo-Dioulasso;Bélgica:Bruselas,Amberes,Brujas,Lieja,Gante;Cabo Verde:Praia,Mindelo;Camerún:Yaundé,Duala,Garua;Canadá:Toronto,Montreal,Vancouver,Calgary;Catar:Doha,Al Rayyan;Chequia:Praga,Brno,Ostrava;Chile:Santiago,Valparaíso,Concepción,Antofagasta;China:Pekín,Shanghái,Cantón,Chengdu,Dalian;Chipre:Nicosia,Limasol;Colombia:Bogotá,Medellín,Cali,Barranquilla,Cartagena,Bucaramanga;Congo:Brazzaville,Pointe-Noire;Corea del Sur:Seúl,Busan,Incheon,Daegu;Costa Rica:San José,Alajuela,Heredia,Limón;Costa de Marfil:Abiyán,Bouaké,Yamusukro;Croacia:Zagreb,Split,Rijeka;Cuba:La Habana,Santiago de Cuba,Santa Clara;Dinamarca:Copenhague,Aarhus,Odense,Aalborg;EE. UU.:Nueva York,Los Ángeles,Chicago,Houston,Miami,Dallas,Seattle;Ecuador:Quito,Guayaquil,Cuenca,Ambato;Egipto:El Cairo,Alejandría,Guiza,Port Said;El Salvador:San Salvador,Santa Ana,San Miguel;Emiratos Árabes:Dubái,Abu Dabi,Sharjah;Escocia:Glasgow,Edimburgo,Aberdeen,Dundee;Eslovaquia:Bratislava,Košice;Eslovenia:Liubliana,Maribor;España:Madrid,Barcelona,Sevilla,Valencia,Bilbao,Zaragoza,Málaga,Vigo,Gijón;Estonia:Tallin,Tartu;Etiopía:Adís Abeba,Dire Dawa,Bahir Dar;Filipinas:Manila,Cebú,Davao;Finlandia:Helsinki,Tampere,Turku;Francia:París,Marsella,Lyon,Lille,Burdeos,Nantes,Toulouse;Gabón:Libreville,Port-Gentil;Georgia:Tiflis,Batumi,Kutaisi;Ghana:Acra,Kumasi,Tamale;Grecia:Atenas,Salónica,Patras;Guatemala:Ciudad de Guatemala,Quetzaltenango,Escuintla;Guinea:Conakri,Kankan;Haití:Puerto Príncipe,Cabo Haitiano;Honduras:Tegucigalpa,San Pedro Sula,La Ceiba;Hungría:Budapest,Debrecen,Szeged;India:Bombay,Delhi,Calcuta,Goa,Bangalore;Indonesia:Yakarta,Surabaya,Bandung;Inglaterra:Londres,Mánchester,Liverpool,Birmingham,Leeds,Newcastle,Sheffield;Irak:Bagdad,Basora,Erbil;Irlanda:Dublín,Cork,Galway;Irán:Teherán,Isfahán,Tabriz,Mashhad;Islandia:Reikiavik,Akureyri;Italia:Roma,Milán,Turín,Nápoles,Bari,Florencia,Génova;Jamaica:Kingston,Montego Bay;Japón:Tokio,Osaka,Yokohama,Nagoya,Sapporo,Fukuoka;Jordania:Amán,Zarqa;Kazajistán:Astaná,Almaty;Kenia:Nairobi,Mombasa,Kisumu;Letonia:Riga,Daugavpils;Libia:Trípoli,Bengasi;Lituania:Vilna,Kaunas;Luxemburgo:Luxemburgo,Esch-sur-Alzette;Macedonia del Norte:Skopie,Bitola;Madagascar:Antananarivo,Toamasina;Malasia:Kuala Lumpur,Johor Bahru,Penang;Malta:La Valeta,Sliema;Malí:Bamako,Sikasso;Marruecos:Casablanca,Rabat,Marrakech,Fez,Tánger;Moldavia:Chisináu,Tiráspol;Montenegro:Podgorica,Nikšić;Mozambique:Maputo,Beira;México:Ciudad de México,Guadalajara,Monterrey,Puebla,Toluca,León,Torreón,Mérida,Tijuana,Veracruz,Querétaro,Pachuca;Nigeria:Lagos,Ibadán,Kano,Abuya,Enugu;Noruega:Oslo,Bergen,Trondheim;Nueva Zelanda:Auckland,Wellington,Christchurch,Dunedin;Panamá:Ciudad de Panamá,Colón,David;Paraguay:Asunción,Ciudad del Este,Encarnación;Países Bajos:Ámsterdam,Róterdam,Eindhoven,Utrecht,La Haya;Perú:Lima,Cusco,Arequipa,Trujillo,Chiclayo;Polonia:Varsovia,Cracovia,Katowice,Gdansk,Poznan;Portugal:Lisboa,Oporto,Braga,Coímbra;RD del Congo:Kinsasa,Lubumbashi;Rep. Dominicana:Santo Domingo,Santiago de los Caballeros;Rumanía:Bucarest,Cluj,Timisoara;Rusia:Moscú,San Petersburgo,Kazán,Krasnodar;Senegal:Dakar,Thiès,Saint-Louis;Serbia:Belgrado,Novi Sad,Nis;Siria:Damasco,Alepo;Sudáfrica:Johannesburgo,Ciudad del Cabo,Durban,Pretoria;Sudán:Jartum,Port Sudán;Suecia:Estocolmo,Gotemburgo,Malmö;Suiza:Zúrich,Ginebra,Basilea,Berna;Tailandia:Bangkok,Chiang Mai,Pattaya;Tanzania:Dar es Salaam,Arusha;Togo:Lomé,Sokodé;Trinidad y Tobago:Puerto España,San Fernando;Turquía:Estambul,Ankara,Esmirna,Trebisonda;Túnez:Túnez,Sfax,Susa;Ucrania:Kiev,Leópolis,Odesa,Dnipró;Uganda:Kampala,Jinja;Uruguay:Montevideo,Salto,Paysandú,Maldonado;Uzbekistán:Taskent,Samarcanda;Venezuela:Caracas,Maracaibo,Valencia,Barquisimeto;Vietnam:Hanói,Ciudad Ho Chi Minh,Da Nang;Zambia:Lusaka,Ndola;Zimbabue:Harare,Bulawayo`.split(';').forEach(x=>{const [p,l]=x.split(':');JA.CIUDADES[p]=l.split(',');});
JA.ciudades=p=>(JA.CIUDADES[p]||[]).slice().sort((a,b)=>a.localeCompare(b,'es'));

/* sede de cada academia: de ahí salen los nombres de su gente */
JA.SEDE={'zero-frontier':['Argentina','Rosario'],'condor-ascent':['Perú','Cusco'],'jaguar-instinct':['México','Mérida'],'caribbean-tempest':['Colombia','Barranquilla'],'pampa-ego':['Uruguay','Montevideo'],
'clockwork-ego':['Alemania','Stuttgart'],'wolf-pack-north':['Dinamarca','Aarhus'],'olive-dominion':['Italia','Bari'],'iron-hammer-east':['Polonia','Katowice'],'atlantic-compass':['Portugal','Oporto'],
'jade-dragon':['China','Cantón'],'white-tiger-zero':['Corea del Sur','Busan'],'rising-sun-system':['Japón','Osaka'],'desert-falcon':['Arabia Saudí','Yeda'],'long-river-flow':['Vietnam','Hanói'],
'savanna-king':['Ghana','Kumasi'],'baobab-root':['Senegal','Thiès'],'gazelle-velocity':['Etiopía','Adís Abeba'],'river-drumbeat':['Nigeria','Ibadán'],'atlas-star':['Marruecos','Marrakech'],
'great-wave-ego':['Nueva Zelanda','Auckland'],'kiwi-fury':['Nueva Zelanda','Dunedin'],'southern-coral':['Australia','Cairns']};
JA.sede=slug=>{const s=JA.SEDE[slug];return s?`${s[1]}, ${s[0]}`:'';};
/* nombre estable a partir de una semilla: la misma fila del ranking siempre se llama igual */
JA.conSemilla=function(n,fn){const r=Math.random,p=typeof window!=='undefined'?window.pick:null;let s=(n>>>0)%2147483646+1;
  const rr=()=>(s=(s*48271)%2147483647)/2147483647;rr();rr();Math.random=rr;if(p)window.pick=a=>a[Math.floor(rr()*a.length)];
  try{return fn();}finally{Math.random=r;if(p)window.pick=p;}};
JA.gente=new Map();
/* 7 de cada 10 son del país de la sede; el resto, de academias del mismo continente */
JA.persona=function(semilla,slug){
  const k=semilla+'|'+slug;let v=JA.gente.get(k);if(v)return v;
  v=JA.conSemilla(semilla,()=>{const a=JA.acad(slug),local=(JA.SEDE[slug]||['México'])[0];
    let pais=local;if(Math.random()>=.7&&a){const otros=JA.academiasDe(a.cont).map(x=>JA.SEDE[x.slug][0]);pais=otros[Math.floor(Math.random()*otros.length)]||local;}
    return {n:JA.nombreAzar(pais),pais};});
  if(JA.gente.size>6000)JA.gente.clear();JA.gente.set(k,v);return v;
};
/* tus seis compañeros pasan a ser gente de tu academia; conservan apodo, carácter y química */
JA.locales=function(g){
  if(!g.acad||g.localesDe===g.acad)return;const usados=new Set([g.nombre]);
  g.rivales.forEach((x,i)=>{let p,k=0;do{p=JA.persona(g.seed+1000+i*31+k*7,g.acad);k++;}while(usados.has(p.n)&&k<9);usados.add(p.n);
    const viejo=x.n;x.n=p.n;x.pais=p.pais;
    if(g.trazos)g.trazos=g.trazos.map(t=>t===viejo?p.n:t);if(g.devora&&g.devora[viejo]!=null){g.devora[p.n]=g.devora[viejo];delete g.devora[viejo];}
    if(g.grupo)g.grupo.mates.forEach(m=>{if(m.n===viejo)m.n=p.n;});});
  g.localesDe=g.acad;
};
const _firmar=JA.firmarAcademia;
JA.firmarAcademia=function(g,o){const v=_firmar(g,o);JA.locales(g);return v;};
const _filas=JA.filas;
/* Los demás juegan en la misma escala que tú: punto de partida según su zona, +1 cada 3 partidos y su propia variación.
   No depende de tu media; el puesto se gana con puntos, por eso no van en orden exacto. */
JA.mediaDe=function(g,k,r,total){
  const tope=k==='acad'?65:k==='cont'?68:70,avance=Math.min(14,Math.floor(g.partidos/3)),propio=JA.hash(g.seed+(k==='acad'?11:k==='cont'?23:37),r)%5-2;
  return Math.round(JA.clamp(tope-13*Math.pow(r/total,.45)+avance+propio,45,94));
};
const _rankPos=JA.rankPos;
JA.rankPos=g=>g.acad?Math.min(JA.POS[g.pos].cupo,_filas(g,'acad').puesto):_rankPos(g);
/* el ticker usa los mismos nombres que el ranking de tu academia */
JA.nombreEnRanking=(g,r)=>JA.persona(g.seed+r*17,g.acad).n;
JA.ticLocal=function(g){
  if(!g.acad)return;const l=[];
  for(let i=0;i<4;i++){const r=g.vivos-i*3;if(r<1||r===g.rank)continue;l.push(`Eliminado: ${JA.nombreEnRanking(g,r)} (${JA.POS[JA.juvenil(g,r).pos].n})`);}
  const r=5+(g.seed+g.vivos)%26;if(r!==g.rank)l.unshift(`Sube: ${JA.nombreEnRanking(g,r)} entra al top ${r}`);
  g.ticker=l.concat(g.ticker.filter(x=>!/^(Sube|Eliminado):/.test(x))).slice(0,12);g.tickerLocal=true;
};
const _eliminados=JA.eliminados;
JA.eliminados=function(g,n){_eliminados(g,n);JA.ticLocal(g);};
JA.filas=function(g,k,filtro){
  const R=_filas(g,k,filtro);
  R.filas.forEach(x=>{
    if(x.yo){x.pais=g.pais;x.media=JA.media(g);return;}
    const riv=x.riv&&g.rivales.find(y=>y.n===x.n);
    if(riv){x.media=riv.media;x.pais=riv.pais||JA.SEDE[g.acad][0];x.apodo=riv.apodo;return;}
    const p=JA.persona(g.seed+x.r*17+(k==='acad'?0:k==='cont'?500000:900000),x.acad);x.n=p.n;x.pais=p.pais;
    x.media=JA.mediaDe(g,k,x.r,R.total);
  });
  return R;
};

/* ---------- progreso ---------- */
JA.foto=function(g,etq,extra){
  if(!g.atr0)g.atr0=Object.assign({},g.atr);
  if(!g.log)g.log=[];
  g.log.push(Object.assign({e:etq,m:JA.media(g),r:g.acad?g.rank:null,f:g.fama},extra||{}));
  if(g.log.length>60)g.log.splice(1,g.log.length-60);
};
const _fin=JA.fin;
JA.fin=function(g,m){
  const antes=Object.assign({},g.atr),media=JA.media(g),fama=g.fama,ego=g.ego,animo=JA.animo(g);
  const r=_fin(g,m);
  g.gana=(g.gana||0)+(r.gana?1:0);
  g.animo=Math.round(JA.clamp(animo+(r.gana?4:r.empate?0:-4)+(r.nota>=7.5?4:r.nota<6?-4:0),0,100));
  r.cambios=[['Media',JA.media(g)-media],['Fama',g.fama-fama],['Ego',g.ego-ego],['Ánimo',g.animo-animo],...JA.ATR.map(a=>[JA.ATRN[a],+(g.atr[a]-antes[a]).toFixed(1)])].filter(x=>x[1]);
  JA.foto(g,r.titulo,{n:r.nota,g:r.goles,a:r.asis,w:r.gana?1:r.empate?0:-1});
  JA.cobrar(g);
  return r;
};
/* metas a la vista: lo siguiente que puedes lograr */
JA.metasCerca=function(g){
  const l=[],m=JA.media(g);
  if(m<68)l.push({t:'Carta de plata y habilidades plata',v:m,max:68,d:`Te falta${68-m>1?'n':''} ${68-m} de media`});
  else if(m<80)l.push({t:'Carta de oro y habilidades oro',v:m,max:80,d:`Te falta${80-m>1?'n':''} ${80-m} de media`});
  if(g.acad&&!g.pro&&g.fase<=4){const c=JA.corte(g);if(g.rank>c)l.push({t:`Entrar al corte de Los Cinco (#${c})`,v:300-g.rank,max:300-c,d:`Sube ${g.rank-c} puestos`});else l.push({t:'Estás dentro del corte de Los Cinco',v:1,max:1,d:`Margen de ${c-g.rank} puestos`});}
  const sig=JA.paraMi(g).filter(h=>!JA.tiene(g,h.id)&&JA.puede(g,h)).sort((a,b)=>(g.prog[b.id]||0)-(g.prog[a.id]||0))[0];
  if(sig)l.push({t:`Aprender «${sig.n}»`,v:Math.round(g.prog[sig.id]||0),max:100,d:`${Math.round(g.prog[sig.id]||0)}% aprendido`});
  if(!g.pro){const n=Math.max(g.partidos+1,Math.ceil((g.partidos+1)/5)*5);l.push({t:`${n} partidos en La Jaula`,v:g.partidos,max:n,d:`Llevas ${g.partidos}`});}
  return l;
};

/* ---------- vida personal ---------- */
JA.GENTE=[['mama','Mamá','Familia',70],['papa','Papá','Familia',60],['hermano','Tu hermano menor','Familia',65],['amigo','Tu mejor amigo','Tu barrio',60],['pareja','Alguien especial','Vida personal',35],['agente','Tu representante','Carrera',40],['mentor','Director de la academia','Carrera',45]];
JA.vida=function(g){
  if(g.vida2)return g.vida2;
  const n=(semilla,pais)=>JA.conSemilla(g.seed+semilla,()=>JA.nombreAzar(pais).split(' ')[0]);
  const rel={};JA.GENTE.forEach(([k,,,v])=>rel[k]=v);
  const usados=[String(g.nombre).split(' ')[0]],nom={};
  [['amigo',5],['pareja',11],['agente',23],['hermano',31]].forEach(([k,s])=>{let x,i=0;do x=n(s+i*97,g.pais);while(usados.includes(x)&&++i<20);usados.push(x);nom[k]=x;});
  g.vida2={dinero:300,seg:120,libres:2,rel,nom,pend:null,hecho:[],flags:{},cola:[],log:[],sem:0};
  return g.vida2;
};
JA.animo=g=>g.animo==null?(g.animo=65):g.animo;
JA.nombreRel=(g,k)=>{const v=JA.vida(g),a=JA.acad(g.acad);if(k==='mentor')return a?a.director:'El director';return v.nom[k]||JA.GENTE.find(x=>x[0]===k)[1];};
/* actividades de tiempo libre: [id, titulo, coste, objeto, efectos, texto] */
JA.PLANES=[
 ['casa','Videollamada a casa',0,'telefono',{mama:6,papa:4,hermano:5,animo:7},'Tu mamá pregunta si comes bien. Tu hermano enseña un dibujo tuyo.'],
 ['dinero','Mandar dinero a casa',150,'avion',{mama:8,papa:12,animo:5},'Tu papá no dice mucho, pero se le quiebra la voz.'],
 ['amigo','Jugar en línea con tu amigo',0,'telefono',{amigo:10,animo:6,fat:3},'Dos horas riéndose de partidos viejos.'],
 ['cita','Salir con alguien',80,'comida',{pareja:14,animo:9,fat:5},'Hablan de todo menos de fútbol.'],
 ['cena','Invitar a cenar a tus compañeros',120,'comida',{quim:6,animo:5},'La mesa se alarga. Alguien cuenta lo que nunca contó.'],
 ['redes','Publicar en redes',0,'camara',{seg:1,fama:2},'Subes un video de tu entrenamiento.'],
 ['estudio','Estudiar para terminar la escuela',0,'pizarra',{mama:7,papa:6,vision:1,fat:4},'Una materia menos. En casa lo celebran.'],
 ['botines','Comprar botines nuevos',250,'botines',{botas:1,animo:8},'Los estrenas mañana mismo.'],
 ['mentor','Pedir consejo al director',0,'silbato',{mentor:10,temple:1},'Te escucha más de lo que habla.'],
 ['dormir','Desconectar y dormir',0,'hielo',{fat:-14,animo:3},'Sin teléfono. Diez horas seguidas.']];
JA.EFN={mama:'Mamá',papa:'Papá',hermano:'Hermano',amigo:'Amigo',pareja:'Pareja',agente:'Representante',mentor:'Director',animo:'Ánimo',fat:'Fatiga',quim:'Química del grupo',seg:'Seguidores',fama:'Fama',ego:'Ego',dt:'Técnico',dinero:'Dinero',botas:'Botines',temple:'Temple',vision:'Visión',pase:'Pase',tiro:'Tiro',defensa:'Defensa',control:'Control',velocidad:'Velocidad',resistencia:'Resistencia',regate:'Regate',temp:'Próximo partido',rank:'Ranking'};
JA.efTxt=e=>Object.entries(e).map(([k,n])=>k==='botas'?'botines nuevos':k==='seg'?'más seguidores':k==='dinero'?`Dinero ${n>0?'+':'−'}$${Math.abs(n).toLocaleString('es-MX')}`:k==='temp'?`próximo partido ${n>0?'+':'−'}${Math.abs(n)}%`:k==='rank'?`ranking ${n>0?'sube':'baja'} ${Math.abs(n)}`:`${JA.EFN[k]} ${n>0?'+':'−'}${Math.abs(n)}`);
JA.aplicar=function(g,e){
  const v=JA.vida(g);
  for(const [k,n] of Object.entries(e)){
    if(k in v.rel)v.rel[k]=JA.clamp(v.rel[k]+n,0,100);
    else if(k==='animo')g.animo=JA.clamp(JA.animo(g)+n,0,100);
    else if(k==='fat')g.fat=JA.clamp(g.fat+n,0,100);
    else if(k==='quim')g.rivales.forEach(x=>JA.quim(g,x,n));
    else if(k==='seg')v.seg+=Math.round(n*(60+g.fama*14+JA.int(0,80)));
    else if(k==='fama')g.fama=JA.clamp(g.fama+n,0,100);
    else if(k==='ego')JA.ego(g,n);
    else if(k==='dt')g.dt=JA.clamp(g.dt+n,0,100);
    else if(k==='dinero')v.dinero=Math.max(0,v.dinero+n);
    else if(k==='botas'){v.flags.botas=1;g.temp+=2;}
    else if(k==='temp')g.temp+=n;
    else if(k==='rank'){if(g.acad&&!g.pro){g.pts+=n;JA.rank(g);}}
    else if(g.atr[k]!=null)g.atr[k]=JA.clamp(g.atr[k]+n,25,99);
  }
};
JA.plan=function(g,id){
  const v=JA.vida(g),p=JA.PLANES.find(x=>x[0]===id);if(!p||v.libres<1)return 'Ya no te queda tiempo libre esta semana.';
  if(v.dinero<p[2])return 'No te alcanza el dinero.';
  v.dinero-=p[2];v.libres--;JA.aplicar(g,p[4]);v.log.unshift(p[1]);v.log.length=Math.min(8,v.log.length);
  return p[5]+' '+JA.efTxt(p[4]).join(' · ')+'.';
};
/* beca semanal según tu puesto; lo descuidado se enfría */
JA.cobrar=function(g){
  const v=JA.vida(g);v.sem++;v.libres=2;
  v.dinero+=g.pro?0:g.rank<=35?400:g.rank<=100?250:g.rank<=200?180:120;
  if(v.sem%2===0)for(const k of ['mama','papa','hermano','amigo','pareja'])v.rel[k]=Math.max(0,v.rel[k]-3);
  if(v.rel.mama<35||v.rel.amigo<25)g.animo=Math.max(0,JA.animo(g)-3);
  if(v.rel.pareja>=75)g.animo=Math.min(100,JA.animo(g)+2);
};
const _prob=JA.prob;
JA.prob=function(g,m,op,c){
  let p=_prob(g,m,op,c)+Math.round((JA.animo(g)-60)/10);
  if(m.plan==='seguro')p+=op==='s'?6:op==='e'?-6:0;
  if(m.plan==='riesgo')p+=op==='e'?8:op==='s'?-6:0;
  if(m.plan==='equipo'&&JA.PASE.includes(JA.sit(g,m)[5]))p+=7;
  return JA.clamp(Math.round(p),10,90);
};
/* decisión antes de cada partido */
JA.PLAN_PARTIDO=[['seguro','Jugar con cabeza','Lo seguro +6% · el ego −6%'],['riesgo','Salir a lucirte','El ego +8% · lo seguro −6%'],['equipo','Jugar para el equipo','Pases y centros +7% · química +3']];
/* ---------- decisiones: cada una tiene costo a la vista y a veces vuelve más tarde ---------- */
/* [id, quién, objeto, texto, [[opción, efectos, respuesta, después?]]] ; después = [partidos, texto, efectos] */
JA.DECIS=[
 ['agente','agente','contrato','{agente} quiere representarte en exclusiva. Ofrece dinero ya.',[
  ['Firmar hoy',{dinero:600,agente:20,papa:-6},'Firmas en una servilleta con logo.',[4,'La letra chica: {agente} te obliga a un evento la noche antes de jugar.',{fat:14,temp:-4,fama:6}]],
  ['Pedir que lo lea tu papá',{papa:12,agente:-4},'Tu papá tacha dos cláusulas.',[5,'{agente} acepta los cambios y consigue tu primer patrocinio limpio.',{dinero:500,fama:4,agente:10}]],
  ['Seguir sin representante',{agente:-15,temple:1},'Por ahora, tu nombre es solo tuyo.']]],
 ['molestia','mentor','venda','Sientes un pinchazo en el muslo y el partido está cerca.',[
  ['Avisar y bajar cargas',{mentor:8,fat:-12,dt:4},'El médico lo frena a tiempo.'],
  ['Callar y jugar',{ego:6,temp:-3},'Aprietas los dientes.',[2,'El muslo no aguanta: te tiran del entrenamiento tres días.',{fat:30,velocidad:-2,animo:-8}]],
  ['Callar pero vendarte y dosificar',{fat:6},'Nadie lo nota todavía.',[3,'Pasó. Aprendiste a escuchar tu cuerpo.',{resistencia:2,temple:1}]]]],
 ['cumple','mama','telefono','Es el cumpleaños de tu mamá y a la misma hora hay entrenamiento opcional con ojeadores.',[
  ['Llamarla y faltar',{mama:18,animo:10,rank:-6,dt:-3},'Le cantas desafinado. Llora y ríe.'],
  ['Ir a entrenar y llamar tarde',{rank:8,mama:-14,animo:-5},'Cuando marcas, ya está dormida.'],
  ['Juntar al cuarto para cantarle en video',{mama:14,quim:5,rank:-2},'Seis voces horribles. Guarda el video para siempre.']]],
 ['video','amigo','camara','Tu amigo subió un video viejo tuyo haciendo el ridículo. Se está volviendo viral.',[
  ['Reírte y compartirlo',{seg:3,fama:4,amigo:8,ego:-4},'La gente te quiere más por eso.'],
  ['Pedirle que lo borre',{amigo:-10,temple:1},'Lo borra, dolido.'],
  ['Responder con una jugada de verdad',{seg:2,fama:3,fat:8,ego:6},'El segundo video tapa al primero.']]],
 ['pareja','pareja','telefono','{pareja} dice que casi no contestas y pregunta si esto va en serio.',[
  ['«Sí, y voy a hacerle tiempo»',{pareja:22,animo:8,fat:4},'Quedan en hablar cada noche.',[5,'{pareja} viaja para verte jugar desde la grada.',{animo:14,temp:5,pareja:8}]],
  ['«Ahora solo existe el fútbol»',{pareja:-30,ego:8,animo:-6},'Deja en visto. Luego escribe: «ojalá lo logres».'],
  ['Ser honesto: «no sé cómo hacerlo»',{pareja:8,temple:1},'Deciden ir despacio.']]],
 ['apuesta','amigo','firma','Un compañero propone apostar la beca de la semana a una tanda de penales nocturna.',[
  ['Entrar con todo',{dinero:-200,ego:10,quim:4,fat:8},'La tanda se va a muerte súbita.',[1,'Se corrió la voz de la apuesta. El director no está contento.',{mentor:-10,dt:-6}]],
  ['Jugar sin apostar',{quim:3,tiro:1},'Sin dinero, pero con orgullo.'],
  ['Avisar que está prohibido',{mentor:8,quim:-8},'Te miran raro en el comedor.']]],
 ['marca','agente','botines','Una marca pequeña te ofrece botines gratis si hablas de ella en cada entrevista.',[
  ['Aceptar',{dinero:250,fama:5,seg:2},'Ya eres «el de los botines naranjas».',[4,'Los botines se abren en pleno entrenamiento. Hay video.',{fama:-3,animo:-5,seg:2}]],
  ['Rechazar y esperar algo mejor',{ego:4},'Apuestas por tu nombre.',[7,'Una marca grande preguntó por ti.',{dinero:900,fama:8,seg:4}]],
  ['Aceptar solo seis meses',{dinero:150,fama:3,agente:5},'Negocias como adulto.']]],
 ['hermano','hermano','balon','Tu hermano dejó de ir a la escuela: quiere ser como tú.',[
  ['Pedirle que vuelva y prometerle una camiseta',{hermano:12,mama:10},'Vuelve a clase con condición: que metas gol.',[2,'Tu hermano manda foto de su boleta. Todo aprobado.',{animo:12,temp:3}]],
  ['Decirle que persiga su sueño',{hermano:8,mama:-12,papa:-10},'En casa no les hizo gracia.'],
  ['Pagarle una escuelita con fútbol',{dinero:-200,hermano:18,papa:8},'Ahora tiene las dos cosas.']]],
 ['capitan','mentor','silbato','El director te ofrece ser capitán de la celda una semana. Un amigo tuyo quería el puesto.',[
  ['Aceptar',{mentor:10,dt:8,quim:-4,temple:2},'Te toca hablar primero cuando todo sale mal.'],
  ['Cederle el puesto',{quim:9,mentor:-4},'No lo olvidará.',[3,'El compañero al que cediste te pone un pase de gol en los entrenamientos a diario.',{pase:1,quim:5,temp:3}]],
  ['Proponer compartirlo',{quim:4,mentor:4},'Dos cabezas, un brazalete.']]],
 ['prensa','mentor','microfono','Un periodista te pide que critiques el método de tu academia.',[
  ['Decir lo que piensas',{fama:8,seg:3,mentor:-15,dt:-8},'El titular es más fuerte que tus palabras.'],
  ['Defender a la academia',{mentor:12,dt:5,fama:-1},'El director lo vio. Asintió.'],
  ['Cambiar de tema con gracia',{fama:3,temple:1},'Sales ileso y con buena foto.']]],
 ['soledad','mama','avion','Llevas semanas sin salir. Todo te pesa y te cuesta levantarte.',[
  ['Contárselo al psicólogo del club',{animo:18,temple:2,fat:-6},'Ponerle nombre ayuda.'],
  ['Llamar a casa y quedarte hablando',{animo:12,mama:10,papa:6},'No resuelven nada, y aun así ayuda.'],
  ['Tapar el cansancio entrenando',{fat:18,animo:-10,resistencia:1},'El cuerpo cobra la factura.']]],
 ['rival','mentor','radar','Tu rival directo te pide entrenar juntos. Aprenderás, y él también.',[
  ['Aceptar',{quim:6,control:1,regate:1,ego:-4},'Se corrigen sin piedad.'],
  ['Negarte: tus secretos son tuyos',{ego:8,quim:-6},'Entrenan de espaldas.'],
  ['Aceptar y guardarte tu mejor recurso',{control:1,quim:-1,temple:1},'Un juego de dos caras.']]],
 ['noche','amigo','maleta','Hay una fiesta fuera de la residencia la noche antes del partido.',[
  ['Escaparte',{animo:12,fat:22,amigo:6,temp:-5},'Vuelves con el sol.',[1,'Apareció una foto de la fiesta.',{mentor:-14,dt:-10,seg:2}]],
  ['Quedarte a dormir',{fat:-10,temp:2},'Te levantas entero.'],
  ['Ir una hora y volver',{animo:6,fat:6,amigo:2},'Justo lo suficiente.']]],
 ['pueblo','papa','camiseta','En tu ciudad quieren que vayas a inaugurar una cancha de barrio.',[
  ['Ir aunque pierdas entrenamientos',{fama:7,papa:12,animo:10,rank:-5},'Los niños gritan tu apodo.'],
  ['Mandar camisetas firmadas',{dinero:-100,fama:4,papa:5},'La cancha llevará tu dorsal.'],
  ['Decir que no',{papa:-10,rank:3,animo:-4},'«Ya se le olvidó de dónde salió».']]],
 ['soborno','agente','llave','Un desconocido ofrece dinero por cometer un penalti «sin querer».',[
  ['Reportarlo de inmediato',{mentor:15,dt:10,temple:2,fama:3},'La academia lo investiga. Hiciste lo correcto.'],
  ['Ignorarlo y bloquear',{temple:1},'No vuelve a escribir.']]]];
JA.textoD=(g,s)=>s.replace(/\{(agente|pareja|amigo|hermano)\}/g,(_,k)=>JA.nombreRel(g,k));
/* consecuencias atrasadas primero; después, una decisión nueva cada semana sin repetir */
JA.pendiente=function(g){
  if(!g.acad&&!g.pro)return null;const v=JA.vida(g);
  if(v.pend)return v.pend;
  const i=v.cola.findIndex(c=>c.en<=g.partidos);
  if(i>=0){const c=v.cola.splice(i,1)[0];return v.pend={tipo:'eco',id:c.id,op:c.op};}
  if(v.ultima!=null&&v.ultima===v.sem)return null;
  const vale=d=>d[0]!=='soledad'||(v.sem>=3&&JA.animo(g)<55);
  let libres=JA.DECIS.filter(d=>vale(d)&&!v.hecho.includes(d[0]));if(!libres.length){v.hecho=[];libres=JA.DECIS.filter(vale);}
  const d=libres[JA.hash(g.seed,v.sem*13+v.hecho.length)%libres.length];v.ultima=v.sem;
  return v.pend={tipo:'nueva',id:d[0]};
};
JA.decidir=function(g,op){
  const v=JA.vida(g),p=v.pend,d=JA.DECIS.find(x=>x[0]===p.id);
  if(p.tipo==='eco'){const e=d[4][p.op][3];JA.aplicar(g,e[2]);v.pend=null;return '';}
  const o=d[4][op];JA.aplicar(g,o[1]);v.hecho.push(d[0]);v.pend=null;
  if(o[3])v.cola.push({id:d[0],op,en:g.partidos+o[3][0]});
  g.decisiones=(g.decisiones||[]);g.decisiones.unshift(`${JA.textoD(g,d[3])} → ${JA.textoD(g,o[0])}`);g.decisiones.length=Math.min(12,g.decisiones.length);
  return JA.textoD(g,o[2]);
};
